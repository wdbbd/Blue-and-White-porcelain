/* All travel uses Blender plan coordinates in metres. Keep the optical centre at 1.80 m;
   the floor finishes in the source packages aren't all at the same elevation. */
(() => {
  'use strict';
  const floor = {shell:.479, hall:.4802, tsy:.481, ming:.481, qing:.5025, republic:.5, modern:.498, centenary:.5};
  const eye = 1.80;
  // The collision mask includes the building shell AND exhibits, even for unloaded rooms.
  // Occupied cells have already been expanded by a 40 cm camera clearance.
  const rows = [];
  for (const [count, ...edges] of window.MuseumWalkMap) {
    for (let i = 0; i < count; ++i) rows.push(edges);
  }
  function canWalk(x, y) {
    const edges = rows[Math.round(y * 10)];
    if (!edges) return false;
    const c = Math.round(x * 10);
    for (let i = 0; i < edges.length; i += 2) {
      if (c < edges[i]) return false;
      if (c < edges[i + 1]) return true;
    }
    return false;
  }
  function roomAt(x, y) {
    if (y >= 88) return 'centenary';
    if (x < 54.4) return y < 40 ? 'tsy' : 'ming';
    if (x > 105.6) return y < 51.2 ? 'qing' : y < 68.8 ? 'republic' : 'modern';
    return 'hall'; // including the north corridor
  }
  // Sweep in steps of at most half a cell. Check each axis separately so a diagonal
  // cannot skip a blocked corner, but motion parallel to a wall remains possible.
  function advance(x, y, dx, dy, loaded) {
    const steps = Math.ceil(Math.hypot(dx, dy) / .05);
    if (!steps || !Number.isFinite(steps)) return {x, y};
    const sx = dx / steps, sy = dy / steps;
    for (let i = 0; i < steps; i++) {
      const tx = x + sx, ty = y + sy;
      if (sx && canWalk(tx, y) && loaded(roomAt(tx, y))) x = tx;
      if (sy && canWalk(x, ty) && loaded(roomAt(x, ty))) y = ty;
    }
    return {x, y};
  }
  window.MuseumWalk = {eye, floor, roomAt, canWalk, advance};
})();
