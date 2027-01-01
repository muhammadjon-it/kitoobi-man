#!/usr/bin/env bash
# Puts a copy back: sudo kitobi-restore /var/backups/kitobi/kitobi-….dump
# The copy is first read into a new database. Only when that worked, it takes the place of the old one,
# and the old one stays beside it under the name kitobi_before.
set -euo pipefail

COPY=${1:?Use: sudo kitobi-restore <file of the copy>}
[ "$(id -u)" = 0 ] || { echo "Start it with sudo"; exit 1; }
[ -r "$COPY" ] || { echo "No such file: $COPY"; exit 1; }
as_postgres() { (cd / && runuser -u postgres -- "$@"); }
sql() { as_postgres psql -v ON_ERROR_STOP=1 -qtA -c "$1"; }

sql "drop database if exists kitobi_new with (force)"
# The same kind of database as in setup.sh.
sql "create database kitobi_new owner kitobi template template0 encoding 'UTF8' locale_provider icu icu_locale 'tg' locale 'C.UTF-8'"
as_postgres pg_restore --exit-on-error --no-owner --role=kitobi -d kitobi_new < "$COPY"

systemctl stop kitobi-site kitobi-worker kitobi-api
sql "drop database if exists kitobi_before with (force)"
sql "alter database kitobi rename to kitobi_before"
sql "alter database kitobi_new rename to kitobi"
# Only files that are missing come back; nothing newer is overwritten.
rsync -a --ignore-existing --chown=kitobi:kitobi /var/backups/kitobi/files/ /var/lib/kitobi/files/
# An older copy does not know the newest tables.
systemd-run --quiet --pipe --wait --collect --uid=kitobi --working-directory=/opt/kitobi/current \
  --property=EnvironmentFile=/etc/kitobi.env npm run --silent db:migrate
systemctl start kitobi-api kitobi-worker kitobi-site
echo "The copy is back. The database before it is kept as kitobi_before."
