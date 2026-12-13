#!/usr/bin/env bash
#
# Prepares a new Ubuntu 24.04 server for the website. Run once, as root; running it
# again is safe. See docs/SERVER.md.
#
#   bash setup-server.sh <address of the site, e.g. new.ethosrecovery.com>
#
set -euo pipefail

SITE_HOST=${1:-}
REPO=${REPO:-https://github.com/team-avo/ethos-website.git}
BRANCH=${BRANCH:-main}
HOME_DIR=/opt/ethos
SITE_DIR=$HOME_DIR/site

say() { printf '\n==> %s\n' "$*"; }
die() { printf '\nERROR: %s\n' "$*" >&2; exit 1; }

[ "$(id -u)" = 0 ] || die "Run this as root."
[ -n "$SITE_HOST" ] || die "Usage: bash setup-server.sh <address of the site>"
. /etc/os-release # sets ID and VERSION_CODENAME, among others
[ "$ID" = ubuntu ] || die "This script is for Ubuntu."

export DEBIAN_FRONTEND=noninteractive

say "Installing updates and tools"
apt-get update -q
apt-get upgrade -yq
apt-get install -yq ca-certificates cron curl git openssl ufw unattended-upgrades
# Security updates install themselves every day.
printf 'APT::Periodic::Update-Package-Lists "1";\nAPT::Periodic::Unattended-Upgrade "1";\n' \
  >/etc/apt/apt.conf.d/20auto-upgrades

if ! command -v docker >/dev/null; then
  say "Installing Docker"
  install -m 0755 -d /etc/apt/keyrings
  curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
  echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu $VERSION_CODENAME stable" \
    >/etc/apt/sources.list.d/docker.list
  # Keep logs from filling the disk.
  mkdir -p /etc/docker
  [ -f /etc/docker/daemon.json ] ||
    echo '{ "log-driver": "json-file", "log-opts": { "max-size": "10m", "max-file": "5" } }' >/etc/docker/daemon.json
  apt-get update -q
  apt-get install -yq docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
fi

if [ -z "$(swapon --show --noheadings)" ] && [ ! -f /swapfile ]; then
  say "Adding 4 GB of swap (building the site needs a lot of memory for a minute)"
  fallocate -l 4G /swapfile && chmod 600 /swapfile && mkswap /swapfile >/dev/null
  if swapon /swapfile; then echo '/swapfile none swap sw 0 0' >>/etc/fstab; else rm -f /swapfile; fi
fi

say "Firewall: only SSH and the website"
# The port SSH really uses, so this can't lock anyone out.
ssh_port=$( (sshd -T 2>/dev/null || true) | awk '$1 == "port" {print $2}' | head -n 1)
ufw allow "${ssh_port:-22}/tcp" >/dev/null
ufw allow 80/tcp >/dev/null
ufw allow 443 >/dev/null
ufw --force enable

say "User 'deploy', which runs the site"
id deploy >/dev/null 2>&1 || adduser --disabled-password --gecos '' deploy >/dev/null
usermod -aG docker deploy
if [ -f /root/.ssh/authorized_keys ] && [ ! -f /home/deploy/.ssh/authorized_keys ]; then
  install -d -m 700 -o deploy -g deploy /home/deploy/.ssh
  install -m 600 -o deploy -g deploy /root/.ssh/authorized_keys /home/deploy/.ssh/authorized_keys
fi

say "Website code in $SITE_DIR"
install -d -m 750 -o deploy -g deploy "$HOME_DIR" "$HOME_DIR/backups"
if [ ! -d "$SITE_DIR/.git" ]; then
  runuser -u deploy -- git clone -q --branch "$BRANCH" "$REPO" "$SITE_DIR"
fi

if [ ! -f "$SITE_DIR/.env.production" ]; then
  say "Settings file with new secrets"
  sed -e "s|^SITE_HOST=.*|SITE_HOST=$SITE_HOST|" \
    -e "s|^DB_PASSWORD=.*|DB_PASSWORD=$(openssl rand -hex 24)|" \
    -e "s|^PAYLOAD_SECRET=.*|PAYLOAD_SECRET=$(openssl rand -hex 32)|" \
    "$SITE_DIR/deploy/env.example" |
    install -m 600 -o deploy -g deploy /dev/stdin "$SITE_DIR/.env.production"
fi

say "Backups: daily, and a weekly test that they restore"
cat >/etc/cron.d/ethos-website <<CRON
# Server time is UTC; this is the night in Los Angeles.
15 9 * * * deploy $SITE_DIR/deploy/site backup >>$HOME_DIR/backups/backup.log 2>&1
45 9 * * 0 deploy $SITE_DIR/deploy/site check-backup >>$HOME_DIR/backups/backup.log 2>&1
CRON
chmod 644 /etc/cron.d/ethos-website

cat <<DONE

The server is ready. Next, as the user 'deploy' (su - deploy):
  1. cd $SITE_DIR and fill in the remaining settings in .env.production
  2. deploy/site deploy $BRANCH
  3. open https://$SITE_HOST/admin/ straight away and create the first admin account
DONE
