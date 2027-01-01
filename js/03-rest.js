/* Where the pinned scenes come to rest (2027-01-01).
 *
 * «Ti riconosci?», the before/after rings and «La soluzione» are drawn from the
 * scroll, so whoever stops half way would be left with half a drawing. Here a
 * scene finishes its own movement: once the page has been still for a moment,
 * what it shows drifts to the nearest picture that is whole. The page itself is
 * never moved. When the scroll goes on, the scene waits for it to catch up (or,
 * the other way, meets it half way), so nothing jumps and nothing runs back.
 *
 *   var rest = window.rlRest();
 *   rest.gaps = [[from, to], …]   the stretches between two whole pictures
 *                                 ([from, to, 1]: always on to the second one)
 *   shown = rest(y, time)         y: where the scroll is; time: the frame's
 *   rest.busy                     true while it still needs frames
 *   rest.hold = true              leave it alone (a hand is on it)
 */
(function () {
  "use strict";
  var WAIT = 130, GLIDE = 170;
  window.rlRest = function () {
    var at = null, off = 0, still = 0, then = 0, way = 1;
    function rest(y, time) {
      var dt = then ? Math.min(64, Math.max(0, time - then)) : 16.7, d = at === null ? 0 : y - at, goal = 0, i, g, t;
      if (at === null) off = 0;
      at = y;
      if (Math.abs(d) > 1e-5) {
        way = d > 0 ? 1 : -1; still = 0;
        // What it had run ahead is given back by the scroll itself.
        off = off > 0 ? Math.max(0, off - Math.abs(d)) : Math.min(0, off + Math.abs(d));
      } else still += dt;
      for (i = 0; i < rest.gaps.length; i++) {
        g = rest.gaps[i];
        if (y <= g[0] || y >= g[1]) continue;
        // (On in the way it was going, unless it had only just set off.)
        t = (y - g[0]) / (g[1] - g[0]);
        goal = (g[2] || t > (way > 0 ? .28 : .72) ? g[1] : g[0]) - y;
      }
      if (rest.hold) still = 0;
      else if (still > WAIT) off += (goal - off) * (1 - Math.exp(-dt / GLIDE)) * Math.min(1, (still - WAIT) / 240);
      if (Math.abs(goal - off) < .0006) off = goal;
      rest.busy = !rest.hold && off !== goal;
      then = rest.busy ? time : 0;
      return y + off;
    }
    rest.gaps = []; rest.busy = false; rest.hold = false;
    rest.clear = function () { at = null; off = still = then = 0; };
    return rest;
  };
})();
