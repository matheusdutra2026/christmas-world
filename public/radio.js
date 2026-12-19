import { mediaControls } from "./media.js";
import { tracks } from "./data.js";
import { icon } from "./icons.js";
export function radio(s, save, show, notice) {
  const $ = (id) => document.getElementById(id);
  let closeMedia;
  let ctx,
    source,
    volume,
    offset = 0,
    start = 0;
  const position = () => (source ? ctx.currentTime - start : offset);
  const current = () => tracks[s.track];
  const beats = (n) => (n.endsWith("0") ? 2 : +n[1]);
  const duration = () =>
    current()[2]
      .split(" ")
      .reduce((a, n) => a + beats(n), 0) *
      current()[1] +
    1;
  // Render the melody and a soft broken chord accompaniment on demand.
  function arrange() {
    const [, beat, score, chords] = current(),
      rate = 22050;
    const buffer = ctx.createBuffer(1, Math.ceil(duration() * rate), rate),
      out = buffer.getChannelData(0);
    const pitches = {
      C: 60,
      D: 62,
      E: 64,
      F: 65,
      G: 67,
      A: 69,
      B: 71,
      c: 72,
      d: 74,
      e: 76,
      f: 77,
    };
    function bell(midi, time, length, gain) {
      const omega = 2 * Math.PI * 440 * 2 ** ((midi - 69) / 12);
      const base = Math.floor(rate * time);
      for (let i = 0; i < rate * length && base + i < out.length; i++) {
        const t = i / rate,
          p = omega * t;
        out[base + i] +=
          gain *
          Math.min(t * 80, 1, (length - t) * 12) *
          Math.exp(-3.3 * t) *
          (Math.sin(p) +
            0.32 * Math.sin(p * 2.003) +
            0.12 * Math.sin(p * 4.01));
      }
    }
    let time = 0;
    for (const n of score.split(" ")) {
      const len = beats(n) * beat;
      bell(pitches[n[0]] - (n[1] === "0" ? 12 : 0), time, len + 0.5, 0.32);
      time += len;
    }
    const bar = s.track === 1 ? 6 : 8;
    for (let i = 0; i * beat < time; i += 2) {
      const root = pitches[chords[Math.floor(i / bar) % chords.length]] - 24;
      bell(root + [0, 7, 16, 7][(i % bar) / 2], i * beat, 1.2, 0.13);
    }
    return buffer;
  }
  function sync() {
    $("title").textContent = current()[0];
    for (const el of [$("toggle"), $("play")].filter(Boolean)) {
      el.innerHTML = icon(source ? "pause" : "play");
      el.ariaLabel = source ? "Pausar" : "Reproduzir";
    }
    if ($("seek")) {
      $("seek").max = duration();
      $("seek").value = position();
      $("tracks").selectedIndex = s.track;
      $("shuffle").setAttribute("aria-pressed", !!s.shuffle);
    }
  }
  let request = 0;
  function pause(reset = false) {
    request++;
    offset = reset ? 0 : position();
    if (source) {
      source.onended = null;
      source.stop();
      source = null;
    }
    sync();
  }
  async function play() {
    closeMedia?.();
    const ticket = ++request;
    try {
      ctx ||= new AudioContext();
      await ctx.resume();
      if (request !== ticket) return;
      if (!volume) {
        volume = ctx.createGain();
        volume.connect(ctx.destination);
      }
      volume.gain.value = s.volume;
      source = ctx.createBufferSource();
      source.buffer = arrange();
      source.connect(volume);
      start = ctx.currentTime - offset;
      source.start(0, offset);
      source.onended = () => next(1);
      sync();
    } catch {
      source = null;
      sync();
      notice("Não foi possível tocar. Tente novamente.");
    }
  }
  function change(i) {
    const resume = !!source;
    pause(true);
    s.track = (i + 3) % 3;
    save();
    sync();
    if (resume) play();
  }
  function next(dir) {
    change(s.track + dir * (s.shuffle ? 1 + Math.floor(Math.random() * 2) : 1));
  }
  $("toggle").onclick = () => (source ? pause() : play());
  $("skip").onclick = () => next(1);
  sync();
  const fmt = (t) =>
    Math.floor(t / 60) + ":" + String(Math.floor(t % 60)).padStart(2, "0");
  setInterval(() => {
    if ($("seek")) {
      if (!$("seek").matches(":active")) $("seek").value = position();
      $("elapsed").textContent = fmt(position()) + " / " + fmt(duration());
    }
  }, 200);
  return () => {
    show(
      "Rádio de Natal",
      `<select id="tracks" aria-label="Faixa">${tracks.map((t) => "<option>" + t[0] + "</option>").join("")}</select>
 <input type="range" step=".1" min="0" id="seek" aria-label="Progresso"><output id="elapsed"></output>
 <div class="row controls"><button id="prev" aria-label="Anterior">${icon("prev")}</button><button id="play"></button><button id="stop" aria-label="Parar">${icon("stop")}</button><button id="next" aria-label="Próxima">${icon("next")}</button><button id="shuffle">Aleatório</button></div>
 <label>Volume da rádio<input type="range" min="0" max="1" step=".01" id="volume" value="${s.volume}"></label><section id="media"></section>`,
    );
    closeMedia = mediaControls($("media"), () => pause());
    $("tracks").onchange = (e) => change(e.target.selectedIndex);
    $("play").onclick = $("toggle").onclick;
    $("stop").onclick = () => pause(true);
    $("prev").onclick = () => next(-1);
    $("next").onclick = $("skip").onclick;
    $("shuffle").onclick = () => {
      s.shuffle = !s.shuffle;
      save();
      sync();
    };
    $("volume").oninput = (e) => {
      s.volume = +e.target.value;
      if (volume) volume.gain.value = s.volume;
      save();
    };
    $("seek").onchange = (e) => {
      const p = +e.target.value,
        resume = !!source;
      pause();
      offset = p;
      sync();
      if (resume) play();
    };
    sync();
  };
}
