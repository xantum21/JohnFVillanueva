// Dino-Kart Racer 2: a compact vertex-colour WebGL renderer (no textures, libraries or downloads),
// with a slower canvas 2D fallback that draws the same geometry when WebGL is unavailable.
(function (DK) {
  'use strict';
  const { PI, TAU, clamp, mix, hex, tint } = DK.util;

  // ---------- Matrices (column-major, like WebGL) ----------
  const sub = (a, b) => a.map((x, i) => x - b[i]);
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const norm = a => { const l = Math.hypot(...a) || 1; return a.map(x => x / l); };
  const dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);
  const M = {
    ident: () => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]),
    // Translate, then rotate (yaw about y, pitch about x, roll about z), then scale.
    compose(x = 0, y = 0, z = 0, yaw = 0, pitch = 0, roll = 0, sx = 1, sy = sx, sz = sx) {
      const cy = Math.cos(yaw), sY = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch), cr = Math.cos(roll), sr = Math.sin(roll);
      return new Float32Array([
        (cy * cr + sY * sp * sr) * sx, cp * sr * sx, (-sY * cr + cy * sp * sr) * sx, 0,
        (-cy * sr + sY * sp * cr) * sy, cp * cr * sy, (sY * sr + cy * sp * cr) * sy, 0,
        sY * cp * sz, -sp * sz, cy * cp * sz, 0,
        x, y, z, 1]);
    },
    mul(a, b) {
      const o = new Float32Array(16);
      for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++)
        o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
      return o;
    },
    perspective(f, a, n, fz) {
      const t = 1 / Math.tan(f / 2), d = 1 / (n - fz);
      return new Float32Array([t / a, 0, 0, 0, 0, t, 0, 0, 0, 0, (fz + n) * d, -1, 0, 0, 2 * fz * n * d, 0]);
    },
    view(eye, target) {
      const z = norm(sub(eye, target)), x = norm(cross([0, 1, 0], z)), y = cross(z, x);
      return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, eye), -dot(y, eye), -dot(z, eye), 1]);
    },
    point: (m, p) => [m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12], m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13], m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14]]
  };
  const mat = (x = 0, y = 0, z = 0, yaw = 0, sx = 1, sy = sx, sz = sx) => M.compose(x, y, z, yaw, 0, 0, sx, sy, sz);

  // ---------- Geometry ----------
  class Mesh {
    constructor() { this.v = []; }
    tri(a, b, c, col, n) {
      n = n || norm(cross(sub(b, a), sub(c, a))); col = hex(col);
      for (const p of [a, b, c]) this.v.push(p[0], p[1], p[2], n[0], n[1], n[2], col[0], col[1], col[2]);
    }
    quad(a, b, c, d, col, n) { this.tri(a, b, c, col, n); this.tri(a, c, d, col, n); }
    add(other, m) {
      const v = other.v;
      for (let i = 0; i < v.length; i += 9) {
        const x = v[i], y = v[i + 1], z = v[i + 2], nx = v[i + 3], ny = v[i + 4], nz = v[i + 5];
        const n = norm([m[0] * nx + m[4] * ny + m[8] * nz, m[1] * nx + m[5] * ny + m[9] * nz, m[2] * nx + m[6] * ny + m[10] * nz]);
        this.v.push(m[0] * x + m[4] * y + m[8] * z + m[12], m[1] * x + m[5] * y + m[9] * z + m[13], m[2] * x + m[6] * y + m[10] * z + m[14], n[0], n[1], n[2], v[i + 6], v[i + 7], v[i + 8]);
      }
    }
  }
  function box(m, x, y, z, w, h, d, col, yaw = 0) {
    const a = new Mesh(), p = [[-w / 2, -h / 2, -d / 2], [w / 2, -h / 2, -d / 2], [w / 2, h / 2, -d / 2], [-w / 2, h / 2, -d / 2], [-w / 2, -h / 2, d / 2], [w / 2, -h / 2, d / 2], [w / 2, h / 2, d / 2], [-w / 2, h / 2, d / 2]];
    for (const [q, n] of [[[0, 3, 2, 1], [0, 0, -1]], [[4, 5, 6, 7], [0, 0, 1]], [[0, 4, 7, 3], [-1, 0, 0]], [[1, 2, 6, 5], [1, 0, 0]], [[3, 7, 6, 2], [0, 1, 0]], [[0, 1, 5, 4], [0, -1, 0]]])
      a.quad(...q.map(i => p[i]), col, n);
    m.add(a, mat(x, y, z, yaw));
  }
  function ell(m, x, y, z, rx, ry, rz, col, seg = 10, rings = 6, yaw = 0, pitch = 0) {
    const a = new Mesh(), p = (t, u) => [rx * Math.sin(t) * Math.cos(u), ry * Math.cos(t), rz * Math.sin(t) * Math.sin(u)];
    for (let i = 0; i < rings; i++) for (let j = 0; j < seg; j++) {
      const a1 = p(i * PI / rings, j * TAU / seg), b = p((i + 1) * PI / rings, j * TAU / seg), c = p((i + 1) * PI / rings, (j + 1) * TAU / seg), d = p(i * PI / rings, (j + 1) * TAU / seg);
      const n = norm([(a1[0] + c[0]) / (rx * rx), (a1[1] + c[1]) / (ry * ry), (a1[2] + c[2]) / (rz * rz)]);
      a.quad(a1, b, c, d, col, n);
    }
    m.add(a, M.compose(x, y, z, yaw, pitch));
  }
  function cone(m, x, y, z, r0, r1, h, col, seg = 8, yaw = 0) {
    const a = new Mesh();
    for (let j = 0; j < seg; j++) {
      const t = j * TAU / seg, u = (j + 1) * TAU / seg, p = [r0 * Math.cos(t), 0, r0 * Math.sin(t)], q = [r0 * Math.cos(u), 0, r0 * Math.sin(u)], r = [r1 * Math.cos(u), h, r1 * Math.sin(u)], s = [r1 * Math.cos(t), h, r1 * Math.sin(t)];
      const n = norm([Math.cos((t + u) / 2), (r0 - r1) / h, Math.sin((t + u) / 2)]);
      a.quad(p, q, r, s, col, n);
      if (r1 > 0) a.tri([0, h, 0], s, r, tint(col, 1.05), [0, 1, 0]);
      a.tri([0, 0, 0], q, p, col, [0, -1, 0]);
    }
    m.add(a, mat(x, y, z, yaw));
  }
  // A tapered cylinder from point a to point b.
  function beam(m, a, b, r0, r1, col, seg = 7) {
    const d = sub(b, a), h = Math.hypot(...d), up = norm(d), side = norm(cross(Math.abs(up[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], up)), front = cross(side, up), local = new Mesh();
    cone(local, 0, 0, 0, r0, r1, h, col, seg);
    m.add(local, new Float32Array([...side, 0, ...up, 0, ...front, 0, ...a, 1]));
  }
  function disc(m, x, y, z, rx, rz, col, n = 18) {
    for (let i = 0; i < n; i++) {
      const a = i * TAU / n, b = (i + 1) * TAU / n;
      m.tri([x, y, z], [x + rx * Math.cos(a), y, z + rz * Math.sin(a)], [x + rx * Math.cos(b), y, z + rz * Math.sin(b)], col, [0, 1, 0]);
    }
  }
  // A flat two-sided plate (stegosaurus plates, sails, fins) from a base point, rising to a tip.
  function plate(m, base, tip, front, back, col) {
    m.tri(base, front, tip, col); m.tri(base, tip, back, col);
    m.tri(base, tip, front, col); m.tri(base, back, tip, col);
  }

  // ---------- Renderer ----------
  function createRenderer(canvas) {
    let gl = canvas.getContext('webgl', { antialias: true, alpha: false, powerPreference: 'high-performance' });
    const software = !gl;
    const ctx2 = software ? canvas.getContext('2d', { alpha: false }) : null;
    if (software && !ctx2) return null;
    let prog, loc = {};
    if (!software) {
      const shader = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s)); return s; };
      prog = gl.createProgram();
      gl.attachShader(prog, shader(gl.VERTEX_SHADER, `attribute vec3 aPos,aNormal,aColor;uniform mat4 uVP,uModel;uniform vec3 uEye;uniform vec2 uFogRange;varying vec3 vColor;varying float vFog;
void main(){vec4 w=uModel*vec4(aPos,1.);vec3 n=normalize(mat3(uModel)*aNormal);float diff=max(dot(n,normalize(vec3(-.45,.85,-.3))),0.);float rim=max(dot(n,normalize(vec3(.5,.35,.7))),0.);
vColor=aColor*(.63+.42*diff+.09*rim);vFog=clamp((distance(w.xyz,uEye)-uFogRange.x)/uFogRange.y,0.,1.);gl_Position=uVP*w;}`));
      gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, `precision mediump float;varying vec3 vColor;varying float vFog;uniform vec3 uFog;uniform vec4 uTint;uniform float uAlpha;
void main(){vec3 c=mix(vColor,uTint.rgb,uTint.a);gl_FragColor=vec4(mix(c,uFog,vFog*vFog),uAlpha);}`));
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(prog));
      gl.useProgram(prog);
      for (const n of ['aPos', 'aNormal', 'aColor']) loc[n] = gl.getAttribLocation(prog, n);
      for (const n of ['uVP', 'uModel', 'uEye', 'uFog', 'uTint', 'uAlpha', 'uFogRange']) loc[n] = gl.getUniformLocation(prog, n);
      gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.disable(gl.CULL_FACE);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    }
    const R = { software, M, mat, Mesh, box, ell, cone, beam, disc, plate, vw: 0, vh: 0, scale: 1, fog: [0.6, 0.8, 0.78], fogRange: [125, 460] };
    R.upload = mesh => {
      const data = new Float32Array(mesh.v);
      if (software) return { data, count: data.length / 9 };
      const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
      return { b, count: data.length / 9 };
    };
    R.free = mesh => { if (!software && mesh && mesh.b) gl.deleteBuffer(mesh.b); };
    // A mesh whose triangles change every frame (skid marks).
    R.dynamic = () => (software ? { data: new Float32Array(0), count: 0 } : { b: gl.createBuffer(), count: 0 });
    R.setDynamic = (mesh, arr) => {
      mesh.count = arr.length / 9;
      if (software) { mesh.data = arr; return; }
      gl.bindBuffer(gl.ARRAY_BUFFER, mesh.b); gl.bufferData(gl.ARRAY_BUFFER, arr, gl.DYNAMIC_DRAW);
    };
    R.resize = () => {
      // R.scale is lowered automatically on slow devices to keep the frame rate up.
      const dpr = Math.min(window.devicePixelRatio || 1, software ? 1 : 1.6) * R.scale, w = Math.round(canvas.clientWidth * dpr), h = Math.round(canvas.clientHeight * dpr);
      if (w !== R.vw || h !== R.vh) { R.vw = canvas.width = w; R.vh = canvas.height = h; if (!software) gl.viewport(0, 0, w, h); }
    };
    let queue = [], frameInfo = null;
    R.begin = (eye, target, fovDeg, fogHex, fogRange) => {
      R.resize();
      R.fog = hex(fogHex); R.fogRange = fogRange || [125, 460];
      const fov = fovDeg * PI / 180, vp = M.mul(M.perspective(fov, R.vw / Math.max(1, R.vh), 0.45, 1100), M.view(eye, target));
      frameInfo = { eye, target, fov };
      if (software) { queue = []; return; }
      gl.clearColor(...R.fog, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniformMatrix4fv(loc.uVP, false, vp); gl.uniform3fv(loc.uEye, eye); gl.uniform3fv(loc.uFog, R.fog);
      gl.uniform2f(loc.uFogRange, R.fogRange[0], R.fogRange[1]);
      gl.uniform4f(loc.uTint, 0, 0, 0, 0); gl.uniform1f(loc.uAlpha, 1);
    };
    R.draw = (mesh, model, opt) => {
      if (!mesh) return;
      if (software) { queue.push({ mesh, model }); return; }
      gl.bindBuffer(gl.ARRAY_BUFFER, mesh.b);
      for (const [name, offset] of [['aPos', 0], ['aNormal', 12], ['aColor', 24]]) { gl.enableVertexAttribArray(loc[name]); gl.vertexAttribPointer(loc[name], 3, gl.FLOAT, false, 36, offset); }
      gl.uniformMatrix4fv(loc.uModel, false, model);
      if (opt) {
        const t = opt.tint || [0, 0, 0, 0];
        gl.uniform4f(loc.uTint, t[0], t[1], t[2], t[3]);
        if (opt.alpha !== undefined && opt.alpha < 1) { gl.enable(gl.BLEND); gl.depthMask(false); gl.uniform1f(loc.uAlpha, opt.alpha); }
      }
      gl.drawArrays(gl.TRIANGLES, 0, mesh.count);
      if (opt) { gl.uniform4f(loc.uTint, 0, 0, 0, 0); if (opt.alpha !== undefined && opt.alpha < 1) { gl.disable(gl.BLEND); gl.depthMask(true); gl.uniform1f(loc.uAlpha, 1); } }
    };
    R.end = (world) => { if (software) renderSoftware(world); };

    // ---------- Canvas 2D fallback: painter's algorithm over the same triangles ----------
    let bins = null, binsFor = null;
    function makeBins(world) {
      bins = new Map(); binsFor = world.mesh;
      const v = world.mesh.data;
      for (let i = 0; i < v.length; i += 27) {
        if (Math.abs(v[i] - v[i + 9]) > 1000 || Math.abs(v[i + 2] - v[i + 11]) > 1000) continue;
        const x = (v[i] + v[i + 9] + v[i + 18]) / 3, z = (v[i + 2] + v[i + 11] + v[i + 20]) / 3, k = Math.floor(x / 45) + ',' + Math.floor(z / 45);
        let b = bins.get(k); if (!b) { b = { x: Math.floor(x / 45) * 45 + 22.5, z: Math.floor(z / 45) * 45 + 22.5, faces: [] }; bins.set(k, b); }
        b.faces.push(i);
      }
    }
    function renderSoftware(world) {
      if (!world) return;
      if (binsFor !== world.mesh) makeBins(world);
      const { eye, target, fov } = frameInfo, vw = R.vw, vh = R.vh, cx = vw / 2, cy = vh / 2, focal = cy / Math.tan(fov / 2), v = M.view(eye, target), ctx = ctx2;
      const lists = [[], [], [], [], []], fogRGB = R.fog, maxDist = 320;
      ctx.fillStyle = `rgb(${fogRGB.map(c => Math.round(c * 255)).join(',')})`; ctx.fillRect(0, 0, vw, vh);
      const project = (x, y, z) => [v[0] * x + v[4] * y + v[8] * z + v[12], v[1] * x + v[5] * y + v[9] * z + v[13], -(v[2] * x + v[6] * y + v[10] * z + v[14])];
      function face(data, i, m, layer) {
        let pts = [], wx = 0, wy = 0, wz = 0;
        for (let j = 0; j < 3; j++) {
          const k = i + j * 9; let x = data[k], y = data[k + 1], z = data[k + 2];
          if (m) { const a = x, b = y, c = z; x = m[0] * a + m[4] * b + m[8] * c + m[12]; y = m[1] * a + m[5] * b + m[9] * c + m[13]; z = m[2] * a + m[6] * b + m[10] * c + m[14]; }
          wx += x; wy += y; wz += z; pts.push(project(x, y, z));
        }
        const d = (pts[0][2] + pts[1][2] + pts[2][2]) / 3;
        if (d < -0.5 || d > maxDist || pts.every(p => p[2] < 0.45)) return;
        let nx = data[i + 3], ny = data[i + 4], nz = data[i + 5];
        if (m) { const a = nx, b = ny, c = nz; nx = m[0] * a + m[4] * b + m[8] * c; ny = m[1] * a + m[5] * b + m[9] * c; nz = m[2] * a + m[6] * b + m[10] * c; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l; }
        if (layer === 4 && nx * (eye[0] - wx / 3) + ny * (eye[1] - wy / 3) + nz * (eye[2] - wz / 3) < -2) return;
        if (pts.some(p => p[2] < 0.45)) {
          const q = [];
          for (let j = 0; j < pts.length; j++) { const a = pts[j], b = pts[(j + 1) % pts.length], ia = a[2] >= 0.45, ib = b[2] >= 0.45; if (ia) q.push(a); if (ia !== ib) { const t = (0.45 - a[2]) / (b[2] - a[2]); q.push([mix(a[0], b[0], t), mix(a[1], b[1], t), 0.45]); } }
          pts = q;
        }
        if (pts.length < 3) return;
        const xy = pts.map(p => [cx + focal * p[0] / p[2], cy - focal * p[1] / p[2]]);
        if (xy.every(p => p[0] < 0) || xy.every(p => p[0] > vw) || xy.every(p => p[1] < 0) || xy.every(p => p[1] > vh)) return;
        const light = 0.63 + 0.42 * Math.max(0, nx * -0.45 + ny * 0.85 + nz * -0.3) + 0.09 * Math.max(0, nx * 0.5 + ny * 0.35 + nz * 0.7), fog = clamp((d - R.fogRange[0]) / R.fogRange[1], 0, 1) ** 2;
        const col = [0, 1, 2].map(c => Math.round(mix(data[i + 6 + c] * light, fogRGB[c], fog) * 255));
        lists[layer].push({ d, xy, col: `rgb(${col[0]},${col[1]},${col[2]})` });
      }
      const data = world.mesh.data;
      for (const b of bins.values()) {
        const dx = b.x - eye[0], dz = b.z - eye[2];
        if (dx * dx + dz * dz > (maxDist + 45) ** 2) continue;
        const p = project(b.x, 0, b.z);
        if (p[2] < -38 || Math.abs(p[0]) > (Math.max(p[2], 0) * vw / (2 * focal) + 65)) continue;
        for (const i of b.faces) {
          const f = i / 9;
          face(data, i, null, f < world.baseEnd ? 0 : f < world.shoulderEnd ? 1 : f < world.asphaltEnd ? 2 : f < world.roadEnd ? 3 : 4);
        }
      }
      for (const { mesh, model } of queue) {
        if (mesh === world.mesh) continue;
        const p = project(model[12], model[13], model[14]);
        if (p[2] < -5 || p[2] > maxDist || Math.abs(p[0]) > Math.max(0, p[2]) * vw / (2 * focal) + 10) continue;
        const d = mesh.data;
        for (let i = 0; i < d.length; i += 27) face(d, i, model, 4);
      }
      for (const list of lists) {
        list.sort((a, b) => b.d - a.d);
        for (const { xy, col } of list) { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(...xy[0]); for (let i = 1; i < xy.length; i++) ctx.lineTo(...xy[i]); ctx.closePath(); ctx.fill(); }
      }
      queue = [];
    }
    return R;
  }

  DK.gl = { M, mat, Mesh, box, ell, cone, beam, disc, plate, createRenderer };
})(window.DK = window.DK || {});
