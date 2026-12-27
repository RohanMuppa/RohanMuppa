# Changelog

## 2026-12-26 · fix/large-annual-totals · c052d71 · Not deployed

`scripts/strip-pie.js` fits totals of a million or more into the space beside the graph. The graph workflow tests milestones up to ten million and checks for the large total before it publishes each update.

## 2026-12-26 · fix/annual-contribution-count · f28e10d · Live via 18b927c

The profile graph keeps its large annual total when the generator adds spaces above 9,999. `scripts/strip-pie.js` now preserves formatted counts, including abbreviated stars and forks. The updated graph is in `profile-3d-contrib/profile-night-green.svg`. Run `node --test` to check the layout.
