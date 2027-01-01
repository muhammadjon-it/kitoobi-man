# ADR-0016: Production is one Ubuntu server with systemd and nginx

- **Status:** proposed
- **Date:** 2027-01-01

## Context
The first version must run for real readers on 4 January 2027. The plan that the owner agreed to names one VPS with Ubuntu, 4 GB of memory and 40 GB of disk, a domain, HTTPS and a daily copy of the database. One person looks after it.

## Decision
`deploy/setup.sh` prepares the server once and `deploy/update.sh` brings a new version. Each version is built in its own folder; a link points to the one that runs, so a version that does not answer is replaced by the one before it. Backend, worker and site are three systemd services of a user without rights. nginx stands in front with HTTPS and allows only 60 requests a minute from one address to sign-in, registration and recovery. Settings with passwords are in `/etc/kitobi.env`, readable by root only. Letters go through any mail company by SMTP.

## Alternatives considered
- **Docker** — one more system to learn and keep up to date, no gain for one server.
- **A cloud such as Vercel** — cannot run the backend and the worker beside the site, and books need a disk.

## Consequences
A new version stops the site for a few seconds. If the server is lost, the copies on it are lost too, so the owner also turns on the copies of the server company. Many readers behind one address (a school) share the limit for sign-in: 60 at once, then 60 a minute. Five wrong passwords for one account are stopped by the site itself.
