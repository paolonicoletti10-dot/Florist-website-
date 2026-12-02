/* A bounded scroll-following motion controller. No scroll interception.
 * The camera uses one value for translation and log scale. Its handoff
 * uses a second, coordinated value for both outgoing/incoming opacity.
 * Acceleration and velocity limits absorb wheel steps without a jump.
 */
(function (root, factory) {
  "use strict";
  var api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.RiccardoZoomMotion = api;
})(typeof window !== "undefined" ? window : globalThis, function () {
  "use strict";
  function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }
  function create(options) {
    var o = options || {}, speed = o.maxSpeed || .9, acceleration = o.maxAcceleration || 1.8;
    var frequency = o.frequency || 6.5, epsilon = .00001;
    var state = { value: clamp(o.initial || 0, 0, 1), velocity: 0, moving: false };
    state.reset = function (target) {
      state.value = clamp(target, 0, 1); state.velocity = 0; state.moving = false;
      return state.value;
    };
    // boost (optional, default 1) runs the motion that many times faster:
    // the knot's camera and dissolve catch up faster on the way back up.
    state.step = function (target, elapsed, immediate, boost) {
      target = clamp(target, 0, 1);
      if (immediate) return state.reset(target);
      var k = boost > 0 ? boost : 1, sp = speed * k, ac = acceleration * k * k, fq = frequency * k;
      // A background-tab pause is not permission to skip the camera move.
      // Fixed small integration steps also align 30/60/120 Hz behavior.
      var dt = clamp(Number.isFinite(elapsed) ? elapsed : 0, 0, .05);
      var count = Math.max(1, Math.ceil(dt * 240 - 1e-9)), h = dt / count;
      for (var i = 0; i < count; i++) {
        var gap = target - state.value;
        var force = fq * fq * gap - 2 * fq * state.velocity;
        var v = clamp(state.velocity + clamp(force, -ac, ac) * h, -sp, sp);
        var next = state.value + v * h;
        // Stop exactly at the requested pose, never through it. When a
        // target reverses, retained velocity brakes before reversing, so
        // there is no abrupt camera-velocity flip at the wheel event.
        if (gap !== 0 && (target - next) * gap <= 0) { next = target; v = 0; }
        var bounded = clamp(next, 0, 1);
        if (bounded !== next) v = 0;
        state.value = bounded; state.velocity = v;
      }
      if (Math.abs(target - state.value) < epsilon && Math.abs(state.velocity) < epsilon * 12) state.reset(target);
      state.moving = state.value !== target || state.velocity !== 0;
      return state.value;
    };
    return state;
  }
  // A camera approaching a fixed inner fold. Framing settles before most
  // enlargement; the wider scene then passes out of view around that point.
  function inwardPose(p, maximum, reduced) {
    p=clamp(p,0,1);
    function smooth(a,b){var t=clamp((p-a)/(b-a),0,1);return t*t*(3-2*t);}
    var depth=smooth(.12,1);
    return {align:reduced?0:smooth(0,.22),depth:reduced?0:depth,
      scale:reduced?1:Math.pow(Math.max(1,maximum),depth),
      shade:reduced?0:smooth(.28,.78),context:1-smooth(.08,.38)};
  }
  return { create: create, inwardPose: inwardPose };
});
