#!/usr/bin/env bash
# Prepares a fresh Ubuntu 24.04 server, once: bash setup.sh <domain> <e-mail for the certificate>
# It may be started again after a failure: what is already there stays.
set -euo pipefail

DOMAIN=${1:?Use: bash setup.sh <domain> <e-mail>}
EMAIL=${2:?Use: bash setup.sh <domain> <e-mail>}
REPO=${REPO:-https://github.com/muhammadjon-it/kitoobi-man.git}
HERE=$(cd "$(dirname "$0")" && pwd)
ENV_FILE=/etc/kitobi.env
[ "$(id -u)" = 0 ] || { echo "Start it as root: sudo bash setup.sh …"; exit 1; }

echo "== Programs"
export DEBIAN_FRONTEND=noninteractive
apt-get update -q
apt-get install -yq ca-certificates curl git gnupg nginx postgresql certbot python3-certbot-nginx rsync ufw unattended-upgrades
if ! node --version 2>/dev/null | grep -q '^v24'; then
  curl -fsSL https://deb.nodesource.com/gpgkey/nodesource.gpg.key | gpg --dearmor --yes -o /usr/share/keyrings/nodesource.gpg
  echo "deb [signed-by=/usr/share/keyrings/nodesource.gpg] https://deb.nodesource.com/node_24.x nodistro main" > /etc/apt/sources.list.d/nodesource.list
  apt-get update -q
  apt-get install -yq nodejs
fi

echo "== Spare memory for the build"
if [ ! -e /swapfile ] && fallocate -l 2G /swapfile; then
  chmod 600 /swapfile
  mkswap /swapfile > /dev/null
  if swapon /swapfile; then echo "/swapfile none swap sw 0 0" >> /etc/fstab; fi
fi

echo "== The user and the folders"
id kitobi > /dev/null 2>&1 || useradd --system --create-home --home-dir /opt/kitobi --shell /usr/sbin/nologin kitobi
install -d -o kitobi -g kitobi -m 750 /var/lib/kitobi /var/lib/kitobi/files
# Root writes the copies, so the site itself can neither change nor delete them.
install -d -o root -g root -m 700 /var/backups/kitobi
install -d -o kitobi -g kitobi -m 755 /opt/kitobi /opt/kitobi/releases

echo "== Settings"
if [ ! -e "$ENV_FILE" ]; then
  echo "Letters with the link for a new password go through a mail company. Take these from its page."
  read -rp "SMTP host (for example smtp.example.com): " SMTP_HOST
  read -rp "SMTP port [587]: " SMTP_PORT
  read -rp "SMTP user: " SMTP_USER
  read -rsp "SMTP password (not shown): " SMTP_PASSWORD; echo
  read -rp "Letters come from [no-reply@$DOMAIN]: " FROM
  DB_PASSWORD=$(openssl rand -hex 24)
  # In systemd files a backslash and a quote inside quotes need a backslash.
  quoted() { printf '"%s"' "$(printf '%s' "$1" | sed 's/[\\"]/\\&/g')"; }
  (
    umask 077
    cat > "$ENV_FILE.new" <<SETTINGS
NODE_ENV=production
SITE_URL=https://$DOMAIN
DATABASE_URL=postgres://kitobi:$DB_PASSWORD@127.0.0.1:5432/kitobi
FILE_DIR=/var/lib/kitobi/files
SMS_PROVIDER=none
MAIL_PROVIDER=smtp
SMTP_HOST=$(quoted "$SMTP_HOST")
SMTP_PORT=${SMTP_PORT:-587}
SMTP_USER=$(quoted "$SMTP_USER")
SMTP_PASSWORD=$(quoted "$SMTP_PASSWORD")
MAIL_FROM=$(quoted "Китоби ман <${FROM:-no-reply@$DOMAIN}>")
# With a key Claude finds the chapters of a new book; without it they are typed by hand.
#ANTHROPIC_API_KEY=
SETTINGS
  )
  mv "$ENV_FILE.new" "$ENV_FILE"
fi
# Only root and systemd read the passwords.
chmod 600 "$ENV_FILE"

echo "== The database"
DB_PASSWORD=$(sed -n 's#^DATABASE_URL=postgres://kitobi:\([^@]*\)@.*#\1#p' "$ENV_FILE")
as_postgres() { (cd / && runuser -u postgres -- psql -v ON_ERROR_STOP=1 -qtA "$@"); }
[ "$(as_postgres -c "select 1 from pg_roles where rolname = 'kitobi'")" = 1 ] || as_postgres -c "create role kitobi login"
as_postgres <<< "alter role kitobi password '$DB_PASSWORD'"
# The Tajik alphabet: Ғ Ӣ Қ Ӯ Ҳ Ҷ stand where a reader looks for them.
[ "$(as_postgres -c "select 1 from pg_database where datname = 'kitobi'")" = 1 ] ||
  as_postgres -c "create database kitobi owner kitobi template template0 encoding 'UTF8' locale_provider icu icu_locale 'tg' locale 'C.UTF-8'"

echo "== The programs of the site"
install -m 755 "$HERE/update.sh" /usr/local/sbin/kitobi-update
install -m 755 "$HERE/backup.sh" /usr/local/sbin/kitobi-backup
install -m 755 "$HERE/restore.sh" /usr/local/sbin/kitobi-restore
install -m 755 "$HERE/owner.sh" /usr/local/sbin/kitobi-owner
install -m 644 "$HERE"/systemd/* /etc/systemd/system/
systemctl daemon-reload
systemctl enable kitobi-api kitobi-worker kitobi-site
REPO=$REPO /usr/local/sbin/kitobi-update
systemctl enable --now kitobi-backup.timer

echo "== The address and the certificate"
SITE=/etc/nginx/sites-available/kitobi
# Certbot writes the certificate into this file, so a second start must not overwrite it.
grep -qs "server_name $DOMAIN;" $SITE || sed "s/DOMAIN/$DOMAIN/g" "$HERE/nginx.conf" > $SITE
ln -sf $SITE /etc/nginx/sites-enabled/kitobi
rm -f /etc/nginx/sites-enabled/default
nginx -t
systemctl reload nginx
ufw allow OpenSSH
# Some companies use another port for SSH; closing it would lock the owner out.
mkdir -p /run/sshd
ssh_ports() {
  sshd -T 2> /dev/null | sed -n 's/^port //p'
  systemctl show ssh.socket --property=Listen 2> /dev/null | sed -nE 's/.*:([0-9]+) \(Stream\).*/\1/p'
  awk '{ print $4 }' <<< "${SSH_CONNECTION:-}"
}
for port in $(ssh_ports | sort -u); do ufw allow "$port/tcp"; done
ufw allow "Nginx Full"
ufw --force enable
if [ -z "${NO_CERTIFICATE:-}" ]; then certbot --nginx --non-interactive --agree-tos --redirect --hsts -m "$EMAIL" -d "$DOMAIN"; fi

echo
echo "Ready: https://$DOMAIN"
echo "Now make the owner of the site: sudo kitobi-owner"
