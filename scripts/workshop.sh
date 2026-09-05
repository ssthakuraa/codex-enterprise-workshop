#!/usr/bin/env sh
set -eu

SCRIPT_DIR=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
WORKSHOP_ROOT=$(CDPATH= cd -- "$SCRIPT_DIR/.." && pwd)

if [ -x "$WORKSHOP_ROOT/tools/node/bin/node" ]; then
  exec "$WORKSHOP_ROOT/tools/node/bin/node" "$SCRIPT_DIR/workshop.mjs" "$@"
fi

exec node "$SCRIPT_DIR/workshop.mjs" "$@"
