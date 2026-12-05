#!/usr/bin/env bash
set -euo pipefail

case "${2:?Expected staging or prod}" in
  staging) port=5251 ;;
  prod) port=5252 ;;
  *) echo "Unknown deployment environment" >&2; exit 1 ;;
esac
project="insurance-lab-$2"

: "${DEPLOY_HOST:?Missing deployment host}"
: "${DEPLOY_USER:?Missing deployment user}"
: "${DEPLOY_KEY:?Missing deployment key}"
: "${DEPLOY_KNOWN_HOSTS:?Missing verified SSH host key}"

ssh_dir=$(mktemp -d)
trap 'rm -rf -- "$ssh_dir"' EXIT
umask 077
printf '%s\n' "$DEPLOY_KEY" | tr -d '\r' > "$ssh_dir/key"
printf '%s\n' "$DEPLOY_KNOWN_HOSTS" | tr -d '\r' > "$ssh_dir/known_hosts"
unset DEPLOY_KEY

ssh_options=(
  -i "$ssh_dir/key" -o IdentitiesOnly=yes -o BatchMode=yes
  -o StrictHostKeyChecking=yes -o "UserKnownHostsFile=$ssh_dir/known_hosts"
  -o ConnectTimeout=15 -l "$DEPLOY_USER"
)

case "${1:?Expected deploy or tunnel}" in
  deploy)
    repository="ghcr.io/${GITHUB_REPOSITORY,,}"
    digest=${IMAGE_REF##*@sha256:}
    if [[ "$IMAGE_REF" != "$repository"@sha256:* || ! "$digest" =~ ^[a-f0-9]{64}$ ]]; then
      echo 'Expected an immutable GHCR image from this repository' >&2
      exit 1
    fi

    # Transfer the private image without storing registry credentials on either server.
    docker pull "$IMAGE_REF"
    local_image="playwright-insurance-lab:sha256-$digest"
    docker tag "$IMAGE_REF" "$local_image"
    docker save "$local_image" | ssh "${ssh_options[@]}" -- "$DEPLOY_HOST" 'docker load'
    ssh "${ssh_options[@]}" -- "$DEPLOY_HOST" \
      "docker compose -p $project -f - up -d --pull never --wait --wait-timeout 60" <<EOF
services:
  app:
    image: "$local_image"
    restart: unless-stopped
    ports:
      - "127.0.0.1:$port:3000"
    healthcheck:
      test: ["CMD", "node", "-e", "fetch('http://127.0.0.1:3000/').then(response => { if (!response.ok) process.exit(1) }).catch(() => process.exit(1))"]
      interval: 5s
      timeout: 3s
      retries: 6
EOF
    ;;
  tunnel)
    ssh "${ssh_options[@]}" -fNT -o ExitOnForwardFailure=yes \
      -L "127.0.0.1:$port:127.0.0.1:$port" -- "$DEPLOY_HOST"
    ;;
  *) echo "Unknown deployment mode" >&2; exit 1 ;;
esac
