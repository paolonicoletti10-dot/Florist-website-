/*
  Riccardo Lucioli: the video player's own controls.

  The dialog opens, loads and closes in 04-ribbon.js (initGallery); here are
  only the buttons under the picture: play, a ribbon to move along, the time,
  sound, subtitles (when a video has them) and full screen. Without this
  script the browser's own controls stay.
*/
(function () {
  "use strict";
  var box = document.getElementById("video-lightbox");
  var v = box && box.querySelector("video"), bar = box && box.querySelector(".player__bar");
  if (!v || !bar) return;
  function $(k) { return bar.querySelector("[data-" + k + "]"); }
  var play = $("play"), seek = $("seek"), time = $("time"), sound = $("sound"), cc = $("cc"), full = $("full");
  var held = false;

  function clock(s) { s = Math.max(0, Math.floor(s || 0)); return Math.floor(s / 60) + ":" + ("0" + s % 60).slice(-2); }
  function long() { return isFinite(v.duration) ? v.duration : 0; }
  function label(b, text) { b.setAttribute("aria-label", text); b.title = text; }
  function state() {
    bar.dataset.state = v.ended ? "ended" : v.paused ? "paused" : "playing";
    label(play, v.ended ? "Guarda di nuovo" : v.paused ? "Riproduci" : "Metti in pausa");
    bar.classList.toggle("is-muted", v.muted);
    label(sound, v.muted ? "Attiva l’audio" : "Togli l’audio");
  }
  function now() {
    var d = long(), t = v.currentTime || 0, p = d ? t / d : 0;
    if (!held) seek.value = Math.round(p * 1000);
    seek.style.setProperty("--p", (held ? seek.value / 1000 : p).toFixed(4));
    seek.setAttribute("aria-valuetext", clock(t) + " di " + clock(d));
    time.textContent = clock(t) + (d ? " / " + clock(d) : "");
  }
  function toggle() {
    if (v.paused || v.ended) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } else v.pause();
  }

  v.controls = false;
  bar.hidden = false;
  ["play", "pause", "ended", "volumechange", "emptied"].forEach(function (e) { v.addEventListener(e, state); });
  ["timeupdate", "durationchange", "seeked", "emptied"].forEach(function (e) { v.addEventListener(e, now); });
  play.addEventListener("click", toggle);
  v.addEventListener("click", toggle);
  sound.addEventListener("click", function () { v.muted = !v.muted; });
  seek.addEventListener("input", function () { held = true; if (long()) v.currentTime = seek.value / 1000 * long(); now(); });
  seek.addEventListener("change", function () { held = false; now(); });
  // The arrows move by five seconds (a thousandth of the way would be nothing).
  seek.addEventListener("keydown", function (e) {
    var by = { ArrowRight: 5, ArrowUp: 5, ArrowLeft: -5, ArrowDown: -5 }[e.key];
    if (!by || !long()) return;
    e.preventDefault();
    v.currentTime = Math.max(0, Math.min(long(), v.currentTime + by)); now();
  });

  // Subtitles: the button appears only when the video brings a track.
  function tracks() {
    var t = v.textTracks && v.textTracks[0];
    cc.hidden = !t;
    if (t) cc.setAttribute("aria-pressed", String(t.mode === "showing"));
  }
  if (v.textTracks && v.textTracks.addEventListener) ["addtrack", "removetrack", "change"].forEach(function (e) { v.textTracks.addEventListener(e, tracks); });
  cc.addEventListener("click", function () {
    var t = v.textTracks[0];
    if (t) { t.mode = t.mode === "showing" ? "hidden" : "showing"; tracks(); }
  });

  // (iPhone gives full screen to the video alone.)
  if (!v.requestFullscreen && !v.webkitEnterFullscreen) full.hidden = true;
  full.addEventListener("click", function () {
    if (v.requestFullscreen) { var p = v.requestFullscreen(); if (p && p.catch) p.catch(function () {}); } else v.webkitEnterFullscreen();
  });
  // In full screen the browser's controls come back: ours are not there.
  document.addEventListener("fullscreenchange", function () { v.controls = document.fullscreenElement === v; });
  state(); now(); tracks();
})();
