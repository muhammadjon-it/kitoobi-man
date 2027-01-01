#!/usr/bin/env bash
# Brings the newest version from GitHub: sudo kitobi-update [branch or commit]
# The old version works until the new one is built. If the new one does not answer, the old one comes back.
set -euo pipefail

WANTED=${1:-main}
REPO=${REPO:-https://github.com/muhammadjon-it/kitoobi-man.git}
BASE=/opt/kitobi
[ "$(id -u)" = 0 ] || { echo "Start it with sudo"; exit 1; }
site_user() { runuser -u kitobi -- env HOME=$BASE "$@"; }

[ -d $BASE/repo ] || site_user git clone --quiet --mirror "$REPO" $BASE/repo
site_user git -C $BASE/repo fetch --quiet --prune
COMMIT=$(site_user git -C $BASE/repo rev-parse --short=12 "$WANTED^{commit}")
NEW=$BASE/releases/$COMMIT
OLD=
if [ -e $BASE/current ]; then OLD=$(readlink -f $BASE/current); fi
echo "Version $COMMIT"

if [ ! -e "$NEW/.built" ]; then
  rm -rf "$NEW"
  site_user git clone --quiet --no-checkout $BASE/repo "$NEW"
  site_user git -C "$NEW" checkout --quiet "$COMMIT"
  cd "$NEW"
  site_user npm ci --no-audit --no-fund
  site_user npm run build
  site_user touch .built
fi

[ -z "$OLD" ] || /usr/local/sbin/kitobi-backup
# systemd gives the settings to the program, so nobody else has to read the passwords.
systemd-run --quiet --pipe --wait --collect --uid=kitobi --working-directory="$NEW" \
  --property=EnvironmentFile=/etc/kitobi.env npm run --silent db:migrate

start() {
  ln -sfn "$1" $BASE/current
  systemctl restart kitobi-api kitobi-worker kitobi-site
  for _ in $(seq 60); do
    if curl -fs -o /dev/null http://127.0.0.1:3000/ && curl -fs -o /dev/null http://127.0.0.1:3000/api/books; then
      systemctl is-active --quiet kitobi-worker && return 0
    fi
    sleep 1
  done
  return 1
}
if ! start "$NEW"; then
  journalctl -u kitobi-api -u kitobi-worker -u kitobi-site -n 40 --no-pager
  if [ -n "$OLD" ] && [ "$OLD" != "$NEW" ]; then start "$OLD" || true; fi
  echo "The new version does not work; its messages are above."
  exit 1
fi

# This version and the one before it stay.
for release in $BASE/releases/*; do
  [ "$release" = "$NEW" ] || [ "$release" = "$OLD" ] || rm -rf "$release"
done
echo "Version $COMMIT works"
