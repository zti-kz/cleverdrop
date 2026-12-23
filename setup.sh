#!/usr/bin/env bash
set -Eeuo pipefail
fail(){ echo "$*" >&2; exit 1; }
cfg=/etc/cleverdrop
case ${1:-install} in
  version) cat /opt/cleverdrop/VERSION; exit ;;
  update) [[ -s $cfg/server ]] || fail 'CleverDrop configuration not found';;
  install) ;;
  *) fail 'Usage: cleverdrop [install|update|version]' ;;
esac
[[ $EUID == 0 && -s /etc/hestiacp/hestia.conf ]] || fail 'Run as root on HestiaCP'
command -v git >/dev/null || fail 'Install git first'
exec 9>/run/cleverdrop-install.lock
flock -n 9 || fail 'Installation already running'
tmp=$(mktemp -d)
trap 'rm -rf -- "$tmp"' EXIT
repo=https://github.com/zti-kz/cleverdrop.git
# Track published version tags, including beta releases.
tag=$(git ls-remote --tags --refs "$repo" 'v*' | sed 's|.*refs/tags/||' |
  grep -E '^v[0-9]+\.[0-9]+\.[0-9]+(-beta\.[0-9]+)?$' | sort -V | tail -1)
[[ -n $tag ]] || fail 'No CleverDrop release found'
echo "CleverDrop $tag"
git clone --quiet --depth 1 --branch "$tag" "$repo" "$tmp/src"
cd "$tmp/src"
[[ $(cat VERSION) == "$tag" ]] || fail 'Release version mismatch'
export GOMEMLIMIT=230MiB GOMAXPROCS=1 GOGC=40
if [[ -e $cfg/server ]]; then
  host=$(sed -n 's/^CD_HOST=//p' "$cfg/server")
  [[ $host =~ ^[a-z0-9][a-z0-9.-]+\.[a-z0-9-]+$ ]] || fail 'Invalid installed domain'
  if [[ -s $cfg/admin ]]; then export CD_ADMIN="$(cat "$cfg/admin")"; fi
  echo "Updating $host"
  CD_UPDATE_ONLY=1 bash install.sh <<< "$host"$'\n'"$host"
else
  [[ ${1:-install} == install ]] || fail 'Missing installation'
  bash install.sh </dev/tty
fi
