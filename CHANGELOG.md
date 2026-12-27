# Changelog

## 2026-12-26 · fix/annual-contribution-count · f28e10d · Pending merge

The profile graph keeps its large annual total when the generator adds spaces above 9,999. `scripts/strip-pie.js` now preserves formatted counts, including abbreviated stars and forks. The updated graph is in `profile-3d-contrib/profile-night-green.svg`. Run `node --test` to check the layout.
