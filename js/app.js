"use strict";
const S = {
  alpha: 0, alphaT: 0, asm: 0, asmT: 0, exp: 0, expT: 0,
  pull: 0, pullT: 0, pullP: -1, hi: -1,
  yaw: .3, pitch: -.1, tyaw: .3, tpitch: -.1,
  appeared: false, formed: false, pending: null, sel: 0, drag: false, shot: 0
};
let lastHand = 0, asp = 1;
let hoverP = -1, hoverT = 0, spokenP = -1, curG = 'none', cand = 'none', cc = 0;
const Q = { count: N, auto: true, voice: true, telemetry: false };
const TELEM = { pinchD: 0, snapD: 0, cnt: 0, handSize: 0, handsCount: 0, handSpan: 0 };

function selectModel(i) {
  if (i < 0 || i >= MODELS.length) return;
  S.pending = i;
  S.sel = i;
}
loadModel(0);

function doSnap() {
  S.appeared = true; S.alphaT = 1; S.asmT = 0; S.expT = 0; S.formed = false;
  $('hint').style.display = 'none';
}
function doFist() {
  if (!S.appeared) return;
  S.formed = true; S.asmT = 1; S.expT = 0;
}
function doOpen(factor = 1) {
  if (!S.appeared || !S.formed) return;
  S.asmT = 1;
  S.expT = Math.max(0, Math.min(1.6, factor));
}

function pickPart(nx, ny) {
  if (!S.appeared || S.asm < .7) return -1;
  const P = MODELS[cur].parts;
  const rotMat = getRotMatrix(S.yaw, S.pitch);
  let best = -1, bd = .55;
  centers.forEach((c, p) => {
    const d0 = P[p].dir;
    const r = applyRotMat(rotMat, c[0] + d0[0] * S.exp, c[1] + d0[1] * S.exp, c[2] + d0[2] * S.exp);
    const d = Math.max(CAM - r[2], .3);
    const px = r[0] / (FOV * asp * d), py = r[1] / (FOV * d);
    const dd = Math.hypot(px - nx, py - ny);
    if (dd < bd) { bd = dd; best = p; }
  });
  return best;
}

function analyzeHand(lm) {
  const D = (a, b) => Math.hypot(lm[a].x - lm[b].x, lm[a].y - lm[b].y);
  const size = D(0, 9) + 1e-6;
  const ext = (t, pp) => D(t, 0) > D(pp, 0) * 1.08;
  const fi = [ext(8, 6), ext(12, 10), ext(16, 14), ext(20, 18)];
  const cnt = fi.filter(Boolean).length;
  const pinchD = D(4, 8) / size;
  const snapD = D(4, 12) / size;

  let g = 'none';
  if (pinchD < .3 && D(8, 0) > size * .95) g = 'pinch';
  else if (cnt === 0) g = 'fist';
  else if (cnt >= 4) g = 'open';
  else if (fi[0] && cnt === 1) g = 'point';

  const tip = g === 'pinch'
    ? { x: 1 - (lm[4].x + lm[8].x) / 2, y: (lm[4].y + lm[8].y) / 2 }
    : { x: 1 - lm[8].x, y: lm[8].y };

  return { g, cnt, pinchD, snapD, size, tip };
}

function applyGesture(g, tip) {
  if (g !== curG) {
    curG = g;
    if (g !== 'pinch' && g !== 'two_pinch') S.pullT = 0;
    if (g !== 'point' && g !== 'pinch' && g !== 'two_pinch') { S.hi = -1; hoverP = -1; }

    if (g === 'fist') doFist();
    else if (g === 'open') doOpen(1);
    else if (g === 'two_fist') {
      doFist();
      S.tyaw = .3;
      S.tpitch = -.1;
    } else if (g === 'two_open') {
      if (!S.appeared) { S.appeared = true; S.alphaT = 1; $('hint').style.display = 'none'; }
      S.formed = true;
      doOpen(1.35);
    }

    if (g === 'pinch' && tip) {
      const p = pickPart(tip.x * 2 - 1, 1 - tip.y * 2);
      if (p >= 0) { S.pullP = p; S.pullT = 1; S.hi = p; }
    }
  }

  if (g === 'point' && tip) {
    const p = pickPart(tip.x * 2 - 1, 1 - tip.y * 2), now = performance.now();
    S.hi = p;
    if (p !== hoverP) { hoverP = p; hoverT = now; }
    else if (p >= 0 && now - hoverT > 700 && spokenP !== p) {
      spokenP = p;
      showPart(cur, p, true);
    }
    if (p < 0) spokenP = -1;
  }
}

const vid = $('vid'), cctx = $('cam').getContext('2d'), curEl = $('cur');
let snapT = 0, lastSnap = 0;

function onResults(r) {
  const handsList = r.multiHandLandmarks || [];
  if (handsList.length > 0) lastHand = performance.now();

  cctx.save(); cctx.scale(-1, 1); cctx.drawImage(r.image, -200, 0, 200, 150); cctx.restore();
  if (!handsList.length) {
    TELEM.handsCount = 0; TELEM.handSpan = 0;
    curEl.style.display = 'none';
    applyGesture('none');
    return;
  }

  const palette = ['#7cf', '#c8f'];
  handsList.forEach((lm, idx) => {
    cctx.fillStyle = palette[idx % palette.length];
    lm.forEach(p => {
      cctx.beginPath();
      cctx.arc((1 - p.x) * 200, p.y * 150, 2.5, 0, TAU);
      cctx.fill();
    });
  });

  const h0 = analyzeHand(handsList[0]);
  const now = performance.now();
  TELEM.pinchD = h0.pinchD;
  TELEM.snapD = h0.snapD;
  TELEM.cnt = h0.cnt;
  TELEM.handSize = h0.size;
  TELEM.handsCount = handsList.length;

  // طرقعة بأي يد تستدعي المجسم
  handsList.forEach(lm => {
    const info = analyzeHand(lm);
    if (info.snapD < .3) { if (!snapT) snapT = now; }
    else if (snapT) {
      if (info.snapD > .5 && now - snapT < 450 && now - lastSnap > 900) { doSnap(); lastSnap = now; }
      if (info.snapD > .5) snapT = 0;
    }
  });

  let g = h0.g;
  let tip = h0.tip;

  if (handsList.length >= 2) {
    const h1 = analyzeHand(handsList[1]);
    const span = Math.hypot(handsList[0][9].x - handsList[1][9].x, handsList[0][9].y - handsList[1][9].y);
    TELEM.handSpan = span;

    // خط ربط بصري بين اليدين في معاينة الكاميرا
    cctx.save();
    cctx.strokeStyle = '#8fa0ff';
    cctx.lineWidth = 1.5;
    cctx.beginPath();
    cctx.moveTo((1 - handsList[0][9].x) * 200, handsList[0][9].y * 150);
    cctx.lineTo((1 - handsList[1][9].x) * 200, handsList[1][9].y * 150);
    cctx.stroke();
    cctx.restore();

    if (h0.g === 'fist' && h1.g === 'fist') {
      g = 'two_fist';
    } else if (h0.g === 'open' && h1.g === 'open') {
      g = 'two_open';
    } else if (h0.g === 'pinch' && h1.g === 'pinch') {
      g = 'two_pinch';
      tip = { x: (h0.tip.x + h1.tip.x) / 2, y: (h0.tip.y + h1.tip.y) / 2 };
      if (S.appeared && S.formed) {
        S.expT = Math.max(0, Math.min(1.5, (span - .15) * 3.2));
      }
    } else if (h0.g === 'point' || h1.g === 'point') {
      g = 'point';
      tip = h0.g === 'point' ? h0.tip : h1.tip;
    } else if (S.appeared) {
      const mx = 1 - (handsList[0][9].x + handsList[1][9].x) / 2;
      const my = (handsList[0][9].y + handsList[1][9].y) / 2;
      S.tyaw = (mx - .5) * 3.2 + (span - .35) * 2.0;
      S.tpitch = Math.max(-1.3, Math.min(1.3, (my - .5) * 1.8));
    }
  } else {
    TELEM.handSpan = 0;
  }

  if (g === cand) cc++; else { cand = g; cc = 1; }

  curEl.style.display = 'block';
  curEl.style.left = tip.x * innerWidth + 'px';
  curEl.style.top = tip.y * innerHeight + 'px';

  if (cc >= 3) applyGesture(cand, tip);

  if (handsList.length === 1 && S.appeared && (curG === 'open' || curG === 'fist' || curG === 'none')) {
    const lm = handsList[0];
    const roll = Math.atan2(-(lm[9].x - lm[0].x), -(lm[9].y - lm[0].y));
    const hx = 1 - lm[9].x, hy = lm[9].y;
    S.tyaw = -roll * 1.6 + (hx - .5) * 2.4;
    S.tpitch = (hy - .5) * 1.4;
  }
}

async function startCam() {
  try {
    const st = await navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480, facingMode: 'user' } });
    vid.srcObject = st; await vid.play();
    const hands = new Hands({ locateFile: f => 'https://cdn.jsdelivr.net/npm/@mediapipe/hands@0.4.1675469240/' + f });
    hands.setOptions({ maxNumHands: 2, modelComplexity: 1, minDetectionConfidence: .6, minTrackingConfidence: .5 });
    hands.onResults(onResults);
    document.body.classList.add('cam-on');
    let busy = false;
    const tick = async () => {
      if (!busy && vid.readyState >= 2) {
        busy = true;
        try { await hands.send({ image: vid }); } catch (e) {}
        busy = false;
      }
      requestAnimationFrame(tick);
    };
    tick();
    if (window.speechSynthesis) speechSynthesis.getVoices();
  } catch (err) {
    if (window.onCamError) onCamError(err);
  }
}

addEventListener('keydown', e => {
  const k = e.key.toLowerCase();
  if (k === ' ') { e.preventDefault(); doSnap(); }
  else if (k === 'f') doFist();
  else if (k === 'o') doOpen(1);
  else if (k === 'arrowleft') S.tyaw -= .3;
  else if (k === 'arrowright') S.tyaw += .3;
  else if (k === 'arrowup') S.tpitch -= .2;
  else if (k === 'arrowdown') S.tpitch += .2;
  else if (k === 'p' && S.appeared && S.formed) {
    const p = (S.pullP + 1) % MODELS[cur].parts.length;
    S.pullP = p; S.hi = p; S.pullT = S.pullT ? 0 : 1;
    showPart(cur, p, true);
  }
});

function resize() {
  const d = Math.min(devicePixelRatio || 1, 2);
  cv.width = innerWidth * d; cv.height = innerHeight * d;
  gl.viewport(0, 0, cv.width, cv.height);
  asp = innerWidth / innerHeight;
  gl.uniform1f(U.uAsp, asp);
  gl.uniform1f(U.uSize, 2.4 * d);
}
addEventListener('resize', resize); resize();

let last = performance.now(), fc = 0, ft = last;
function frame(t) {
  const dt = Math.min((t - last) / 1000, .05); last = t;
  const ex = r => 1 - Math.exp(-dt * r);

  if (S.pending !== null) {
    S.asmT = 0; S.expT = 0;
    if (S.asm < .04) {
      loadModel(S.pending); S.pending = null;
      S.asmT = S.formed ? 1 : 0; S.hi = -1; S.pullP = -1; S.pull = 0;
    }
  }

  S.alpha += (S.alphaT - S.alpha) * ex(3);
  S.asm += (S.asmT - S.asm) * ex(2.2);
  S.exp += (S.expT - S.exp) * ex(3);
  S.pull += (S.pullT - S.pull) * ex(6);
  if (S.pull < .01 && !S.pullT && curG !== 'pinch' && curG !== 'two_pinch') S.pullP = -1;

  if (curG === 'none' && S.appeared && !S.pending && !S.drag) S.tyaw += dt * .12;
  S.yaw += (S.tyaw - S.yaw) * ex(5);
  S.pitch += (S.tpitch - S.pitch) * ex(5);

  const T = t / 1000;
  const m = MODELS[cur];
  gl.uniformMatrix3fv(U.uRot, false, getRotMatrix(S.yaw, S.pitch));
  gl.uniform1f(U.uAsm, S.asm);
  gl.uniform1f(U.uExp, S.exp);
  gl.uniform1f(U.uTime, T);
  gl.uniform1f(U.uAlpha, S.alpha);
  gl.uniform1f(U.uPull, S.pull);
  gl.uniform1f(U.uPullP, S.pullP);
  gl.uniform1f(U.uHi, S.hi);
  gl.uniform1f(U.uSpinP, m.spinPart ?? -1);
  gl.uniform1f(U.uPulse, m.pulse ? .045 * Math.exp(-((T * 1.1) % 1) * 9) : 0);

  gl.clearColor(.02, .024, .05, 1);
  gl.clear(gl.COLOR_BUFFER_BIT);
  if (S.alpha > .01) gl.drawArrays(gl.POINTS, 0, Q.count | 0);

  if (S.shot) {
    S.shot = 0;
    cv.toBlob(b => {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(b); a.download = 'wondersnap_v2.png'; a.click();
    });
  }

  fc++;
  if (t - ft > 1000) {
    const f = fc;
    $('fps').textContent = f + ' FPS · ' + (Q.count | 0).toLocaleString() + ' pts';
    if (Q.auto && S.alpha > .9) {
      if (f < 45 && Q.count > 40000) Q.count = Math.max(40000, Q.count * .8);
      else if (f >= 58 && Q.count < N) Q.count = Math.min(N, Q.count * 1.1);
    }
    fc = 0; ft = t;
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
