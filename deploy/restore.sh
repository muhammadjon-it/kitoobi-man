#!/usr/bin/env bash
# Puts a copy back: sudo kitobi-restore /var/backups/kitobi/kitobi-….dump
# The copy is first read into a new database. Only when that worked, it takes the place of the present one,
# and the present one is kept beside it under a name with the time. This program never deletes it.
set -euo pipefail

COPY=${1:?Use: sudo kitobi-restore <file of the copy>}
[ "$(id -u)" = 0 ] || { echo "Start it with sudo"; exit 1; }
[ -r "$COPY" ] || { echo "No such file: $COPY"; exit 1; }
BEFORE=kitobi_before_$(date +%Y%m%d_%H%M%S)
as_postgres() { (cd / && runuser -u postgres -- "$@"); }
sql() { as_postgres psql -v ON_ERROR_STOP=1 -qtA -c "$1"; }
there() { [ "$(sql "select 1 from pg_database where datname = '$1'")" = 1 ]; }

echo "== Reading the copy"
sql "drop database if exists kitobi_new with (force)"
# The same kind of database as in setup.sh.
sql "create database kitobi_new owner kitobi template template0 encoding 'UTF8' locale_provider icu icu_locale 'tg' locale 'C.UTF-8'"
as_postgres pg_restore --exit-on-error --no-owner --role=kitobi -d kitobi_new < "$COPY"
# Only files that are missing come back; nothing newer is overwritten.
rsync -a --ignore-existing --chown=kitobi:kitobi /var/backups/kitobi/files/ /var/lib/kitobi/files/

# If anything fails from here on, the database of before takes its place again and the site goes on with it.
back() {
  trap - EXIT
  set +e
  echo "It did not work; the reason is above. The database of before is put back."
  if there "$BEFORE"; then
    if there kitobi; then sql "drop database if exists kitobi_new with (force)"; sql "alter database kitobi rename to kitobi_new"; fi
    sql "alter database $BEFORE rename to kitobi"
  fi
  systemctl start kitobi-api kitobi-worker kitobi-site
  exit 1
}
trap back EXIT

echo "== Changing the databases"
systemctl stop kitobi-site kitobi-worker kitobi-api
sql "select pg_terminate_backend(pid) from pg_stat_activity where datname = 'kitobi'" > /dev/null
sql "alter database kitobi rename to $BEFORE"
sql "alter database kitobi_new rename to kitobi"
# An older copy does not know the newest tables.
systemd-run --quiet --pipe --wait --collect --uid=kitobi --working-directory=/opt/kitobi/current \
  --property=EnvironmentFile=/etc/kitobi.env npm run --silent db:migrate
systemctl start kitobi-api kitobi-worker kitobi-site
trap - EXIT
echo "The copy is back. The database of before is kept as $BEFORE."
