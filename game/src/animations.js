// Feel: dealt hands fan in with weight, played cards snap and flip, lanes
// burst with suit-coloured clash particles under floating damage numbers,
// a win rains confetti and lantern sparks, a loss rains cold tide-water.

export function dealInAnimation(index) {
  return `animation: deal-in .45s ${index * 0.07}s cubic-bezier(.2,1.4,.4,1) both`;
}
export function snapInAnimation() {
  return "animation: snap-in .38s cubic-bezier(.2,1.6,.4,1) both";
}
export function flipInAnimation() {
  return "animation: flip-in .5s ease both";
}

export function damageFloater(text, kind) {
  return `<div class="floater floater-${kind}">${text}</div>`;
}

// Deterministic particle burst at the clash line: sparks fly out along fixed
// angles in the lane's suit colour mixed with gold and cream, plus one
// expanding shock ring. Negative delays start it mid-burst so the very first
// painted frame already shows the explosion.
export function clashBurst(colour) {
  const palette = [colour, "#ffd166", "#fff3d6", colour, "#ffb347"];
  let html = `<span class="burst-ring"></span>`;
  for (let i = 0; i < 22; i++) {
    const angle = (i / 22) * Math.PI * 2 + (i % 3) * 0.22;
    const dist = 64 + ((i * 29) % 84);
    const dx = Math.round(Math.cos(angle) * dist);
    const dy = Math.round(Math.sin(angle) * dist * 0.7);
    const size = 8 + ((i * 7) % 11);
    const delay = -(0.26 + (i % 5) * 0.04).toFixed(3);
    const shape = i % 3 === 0 ? "border-radius:2px;rotate:45deg" : "border-radius:50%";
    const c = palette[i % palette.length];
    html += `<span class="particle" style="--dx:${dx}px;--dy:${dy}px;width:${size}px;height:${size}px;color:${c};` +
      `background:radial-gradient(circle,#fff8e6 0%,${c} 62%);animation-delay:${delay}s;${shape}"></span>`;
  }
  return `<div class="burst" aria-hidden="true">${html}</div>`;
}

// Victory confetti: suit-coloured paper pieces tumbling down the whole
// screen. Negative delays scatter them mid-fall from the first frame.
export function confettiRain(count = 132) {
  const palette = ["#ffd166", "#1d7fd1", "#e2541e", "#1f9d63", "#d99a06", "#fff3d6", "#ff8fab"];
  let html = "";
  for (let i = 0; i < count; i++) {
    const left = (i * 53 + ((i * i) % 17)) % 100;
    const delay = -((i * 37) % 420) / 100;
    const dur = 3.1 + ((i * 13) % 19) / 10;
    const w = 8 + ((i * 7) % 10), h = i % 4 === 0 ? w : Math.round(w * 0.45);
    const round = i % 4 === 0 ? "border-radius:50%" : "border-radius:2px";
    html += `<span class="confetti" style="left:${left}%;width:${w}px;height:${h}px;${round};` +
      `background:${palette[i % palette.length]};animation-duration:${dur}s;animation-delay:${delay}s"></span>`;
  }
  return `<div class="confetti-layer" aria-hidden="true">${html}</div>`;
}

// Defeat rain: cold slanted streaks over a rising flood line.
export function rainFall(count = 80) {
  let html = "";
  for (let i = 0; i < count; i++) {
    const left = (i * 47 + ((i * i) % 13)) % 100;
    const delay = -((i * 29) % 130) / 100;
    const dur = 0.85 + ((i * 11) % 6) / 10;
    const len = 26 + ((i * 17) % 30);
    html += `<span class="rain-drop" style="left:${left}%;height:${len}px;` +
      `animation-duration:${dur}s;animation-delay:${delay}s"></span>`;
  }
  return `<div class="rain-layer" aria-hidden="true">${html}<div class="flood"></div></div>`;
}

export function lanternSparks(count = 26) {
  let html = "";
  for (let i = 0; i < count; i++) {
    const left = (i * 37) % 100, delay = -((i % 9) * 0.38), size = 8 + (i % 4) * 5;
    html += `<span class="spark" style="left:${left}%;animation-delay:${delay}s;width:${size}px;height:${size}px"></span>`;
  }
  return `<div class="sparks" aria-hidden="true">${html}</div>`;
}

export function shakeClass(active) { return active ? "shake" : ""; }
