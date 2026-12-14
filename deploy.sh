#!/usr/bin/env bash
set -euo pipefail
set -x

rsync --recursive --verbose --delete \
    --exclude ".git" \
    --exclude ".github" \
    --exclude "node_modules" \
    --exclude ".env" \
    . andy@leo.uberspace.de:/home/andy/code/kaleidoscope
ssh andy@leo.uberspace.de "cd ~/code/kaleidoscope && npm ci --omit=dev && supervisorctl restart kaleidoscope"
