"use strict";
const cv = $('gl'), gl = cv.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
if (!gl) { document.body.innerHTML = '<h2 style="padding:30px">المتصفح مش بيدعم WebGL2</h2>'; throw new Error('No WebGL2'); }

const VS = `#version 300 es
precision highp float;
layout(location=0) in vec3 aT;
layout(location=1) in vec4 aR;
uniform mat3 uRot;
uniform float uAsm,uExp,uTime,uAlpha,uPull,uPullP,uHi,uSize,uAsp,uSpinP,uPulse;
uniform vec3 uDir[8];
uniform vec3 uCol[8];
out vec3 vC;
out float vA;
void main(){
  int p = int(aR.w + .5);
  vec3 s = normalize(aR.xyz * 2. - 1. + 1e-4) * (.6 + 2.6 * fract(aR.x * 91.7 + aR.y * 13.1));
  vec3 sc = s + .14 * vec3(sin(uTime * .7 + aR.x * 40.), cos(uTime * .6 + aR.y * 40.), sin(uTime * .5 + aR.z * 40.));
  float k = smoothstep(0., 1., clamp(uAsm * 1.35 - aR.x * .35, 0., 1.));
  vec3 q = aT;
  if(p == int(uSpinP)){
    float a = uTime * 5., c = cos(a), sn = sin(a);
    q.yz = vec2(c * q.y - sn * q.z, sn * q.y + c * q.z);
  }
  vec3 pos = mix(sc, q, k) + uDir[p] * uExp * k;
  pos *= 1. + uPulse;
  pos = uRot * pos;
  bool hi = float(p) == uHi;
  if(float(p) == uPullP){ pos.xy *= 1. + .3 * uPull; pos.z += 1.7 * uPull; }
  float d = max(${CAM.toFixed(2)} - pos.z, .3);
  gl_Position = vec4(pos.x / (${FOV.toFixed(5)} * uAsp), pos.y / ${FOV.toFixed(5)}, 0., d);
  gl_PointSize = uSize * (hi ? 1.7 : 1.) * (3.4 / d);
  vC = mix(uCol[p], vec3(1.), hi ? .55 : 0.) * clamp(1. - (d - 3.) / 3., .35, 1.4);
  vA = uAlpha * (hi ? .9 : .34);
}`;

const FS = `#version 300 es
precision mediump float;
in vec3 vC;
in float vA;
out vec4 o;
void main(){
  vec2 d = gl_PointCoord - .5;
  float r = dot(d, d);
  if(r > .25) discard;
  float a = smoothstep(.25, 0., r);
  o = vec4(vC * a * vA, a * vA);
}`;

function sh(t, s) {
  const o = gl.createShader(t);
  gl.shaderSource(o, s);
  gl.compileShader(o);
  if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw gl.getShaderInfoLog(o);
  return o;
}

const prog = gl.createProgram();
gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS));
gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS));
gl.linkProgram(prog);
if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw gl.getProgramInfoLog(prog);
gl.useProgram(prog);

const U = {};
['uRot','uAsm','uExp','uTime','uAlpha','uPull','uPullP','uHi','uSize','uAsp','uSpinP','uPulse','uDir','uCol']
  .forEach(n => U[n] = gl.getUniformLocation(prog, n));

const vao = gl.createVertexArray(), bT = gl.createBuffer(), bR = gl.createBuffer();
gl.bindVertexArray(vao);
gl.bindBuffer(gl.ARRAY_BUFFER, bT); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
gl.bindBuffer(gl.ARRAY_BUFFER, bR); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 0, 0);
gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);

let cur = 0, centers = [];

// نفس مصفوفة الدوران المستخدمة في uRot (column-major) لضمان تطابق pickPart مع الرسم
function getRotMatrix(yaw, pitch) {
  const c = Math.cos(yaw), s = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
  return [
    c, sp * s, -cp * s,
    0, cp, sp,
    s, -sp * c, cp * c
  ];
}

function applyRotMat(m, x, y, z) {
  return [
    m[0] * x + m[3] * y + m[6] * z,
    m[1] * x + m[4] * y + m[7] * z,
    m[2] * x + m[5] * y + m[8] * z
  ];
}

function loadModel(i) {
  const m = MODELS[i], pos = new Float32Array(N * 3), rr = new Float32Array(N * 4);
  const cs = new Float32Array(24), cn = new Float32Array(8);
  let n = 0;
  m.build(N, (x, y, z, p) => {
    if (n >= N) return;
    pos[n * 3] = x; pos[n * 3 + 1] = y; pos[n * 3 + 2] = z;
    const j = n * 4;
    rr[j] = rnd(); rr[j + 1] = rnd(); rr[j + 2] = rnd(); rr[j + 3] = p;
    cs[p * 3] += x; cs[p * 3 + 1] += y; cs[p * 3 + 2] += z; cn[p]++;
    n++;
  });
  centers = m.parts.map((_, p) => {
    const cnt = cn[p] || 1;
    return [cs[p * 3] / cnt, cs[p * 3 + 1] / cnt, cs[p * 3 + 2] / cnt];
  });
  gl.bindBuffer(gl.ARRAY_BUFFER, bT); gl.bufferData(gl.ARRAY_BUFFER, pos, gl.STATIC_DRAW);
  gl.bindBuffer(gl.ARRAY_BUFFER, bR); gl.bufferData(gl.ARRAY_BUFFER, rr, gl.STATIC_DRAW);
  const dir = new Float32Array(24), col = new Float32Array(24);
  m.parts.forEach((p, k) => { dir.set(p.dir, k * 3); col.set(p.c, k * 3); });
  gl.uniform3fv(U.uDir, dir); gl.uniform3fv(U.uCol, col);
  cur = i;
}
