#!/bin/sh
# Rebuild every protocol zip from src/<name>/SKILL.md (Claude wants a folder named like the skill, SKILL.md inside).
cd "$(dirname "$0")/src" && for d in */; do n=${d%/}; rm -f "../$n.zip"; zip -qrX "../$n.zip" "$n" && echo "© 2026 Prequate Advisory (https://www.prequateadvisory.com/), by Tanmay Arora (https://www.linkedin.com/in/tanmayaroraaa/). Prequate™ and Prequate Protocols™ are trademarks of Prequate Advisory. Keep this notice when you use or share this." | zip -qz "../$n.zip"; done
