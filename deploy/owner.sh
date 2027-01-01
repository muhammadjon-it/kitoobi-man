#!/usr/bin/env bash
# Makes the one owner of the site; asks for the name and the password: sudo kitobi-owner
set -euo pipefail
exec systemd-run --quiet --pty --wait --collect --uid=kitobi --working-directory=/opt/kitobi/current \
  --property=EnvironmentFile=/etc/kitobi.env npm run --silent owner:create
