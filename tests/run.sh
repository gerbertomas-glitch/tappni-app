#!/bin/sh
# Sestaví aplikaci a spustí regresní testy. Nahrávat jen když vše projde.
cd "$(dirname "$0")/.." && python3 build.py >/dev/null && node tests/regrese.mjs
