#!/usr/bin/env bash
# A copy of the database and the books in /var/backups/kitobi. Every night, and before every new version.
set -euo pipefail

TO=/var/backups/kitobi
DATABASE=$(sed -n 's/^DATABASE_URL=//p' /etc/kitobi.env)
umask 077
FILE=$TO/kitobi-$(date +%F-%H%M%S).dump
# A full disk must not fill up with halves of copies.
trap 'rm -f "$FILE.part"' EXIT
# The address with the password must not be seen in the list of running programs.
PGPASSWORD=$(sed 's#.*kitobi:\([^@]*\)@.*#\1#' <<< "$DATABASE") pg_dump --format=custom --file="$FILE.part" -h 127.0.0.1 -U kitobi kitobi
pg_restore --list "$FILE.part" > /dev/null
mv "$FILE.part" "$FILE"
# Before the books: they may fail on a full disk, and then old copies must still go.
find $TO -maxdepth 1 -name "kitobi-*.dump" -mtime +14 -delete
# A book that was deleted on the site stays in the copy.
rsync -a /var/lib/kitobi/files/ $TO/files/
echo "Copy: $FILE"
