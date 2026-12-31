/* La joya: cadena y dije en 3D (WebGL2) con física de eslabones. Si el equipo no puede, queda la versión en imagen. */
function Joya(lienzo, relieve, brillos, quieto) {
  const gl = lienzo.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true, failIfMajorPerformanceCaveat: true });
  if (!gl) return null;
  if (/swiftshader|llvmpipe|basic render|software/i.test(gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info') ? 37446 : gl.RENDERER))) return null; // sin tarjeta gráfica: mejor la imagen, que va fluida
  const AN = 320, AL = 430, dpr = Math.min(2.5, Math.max(1.5, devicePixelRatio || 1));
  lienzo.width = AN * dpr; lienzo.height = AL * dpr;
  const LUZ = `#version 300 es
  precision highp float;
  float g(float v,float c,float s){v=(v-c)/s;return exp(-v*v);}
  vec3 plata(vec3 n,float ao,float d){
    n=normalize(n);if(n.z<0.)n.z=-n.z;
    float v=-2.*n.z*n.y*.75-2.*n.z*n.x*.55+d;
    float l=.40+.62*g(v,.55,.34)+.34*g(v,-.62,.20)-.30*g(v,-.12,.20)-.16*g(v,1.05,.16);
    l*=.55+.45*clamp(n.z*1.25,0.,1.);l*=ao;
    vec3 c=l<.5?mix(vec3(.10,.13,.17),vec3(.57,.62,.67),l/.5):mix(vec3(.57,.62,.67),vec3(1.),clamp((l-.5)/.42,0.,1.));
    return c;}
  float foco(vec3 r,vec3 l,float p){return pow(max(dot(r,normalize(l)),0.),p);}
  float gema(vec3 n){
    n=normalize(n);vec3 r=2.*n.z*n-vec3(0,0,1);
    float a=.5+.5*sin(r.x*7.3+1.1)*sin(r.y*6.1-.6);
    float s=foco(r,vec3(-.5,-.8,.55),26.)+foco(r,vec3(.75,-.35,.6),34.)+foco(r,vec3(.15,.75,.6),40.)+foco(r,vec3(-.8,.3,.5),40.)+.8*foco(r,vec3(.35,-.75,.2),30.);
    return .30+.62*smoothstep(.34,.60,a)+1.3*s;}
  `;
  const prog = (v, f) => {
    const p = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) {
      const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h);
      if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(h));
      gl.attachShader(p, h);
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p));
    const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); }
    return { p, u };
  };
  const PROY = `vec4 proy(vec3 q){return vec4(q.x/${AN / 2}.,1.-q.y/${AL / 2}.,-q.z/900.,1.);}`;
  const eslabon = prog(`#version 300 es
  layout(location=0)in vec3 a;layout(location=1)in vec3 b;layout(location=2)in float c;
  uniform mat3 M;uniform vec3 T;uniform float E;uniform vec4 O;out vec3 n;out float o;${PROY}
  void main(){n=M*b;o=c;vec3 q=T+M*(a*E);if(O.w>0.){q.xy+=O.xy;q.z=O.z;}gl_Position=proy(q);}`, LUZ + `in vec3 n;in float o;uniform vec4 O;out vec4 s;void main(){s=O.w>0.?vec4(vec3(.07,.06,.09)*O.w,O.w):vec4(plata(n,o,.06),1.);}`);
  const VD = `#version 300 es
  layout(location=0)in vec2 a;uniform mat3 M;uniform vec3 T;uniform vec2 D;uniform float Z;uniform float B;out vec2 u;${PROY}
  void main(){u=mix(vec2(-B),vec2(1.+B),a);gl_Position=proy(T+M*vec3((u.x-.583)*D.x,(u.y+.0124)*D.y,Z));}`;
  const placa = prog(VD, LUZ + `in vec2 u;uniform sampler2D t;uniform mat3 M;uniform mat3 K;uniform float canto;out vec4 s;
  void main(){
    vec3 hon=vec3(.17,.19,.225)*(1.25-.5*u.y);vec4 k=vec4(0);vec2 dx=dFdx(u)*.25,dy=dFdy(u)*.25;
    for(int i=0;i<4;i++){
      vec2 q=u+(i<2?dx:-dx)*(i%2==0?1.:.5)+(i%2==0?dy:-dy)*(i<2?1.:.5);
      vec4 m=texture(t,q,-1.2);vec3 n;n.xy=m.rg*2.-1.;n.z=sqrt(max(.02,1.-dot(n.xy,n.xy)));
      vec3 c;
      if(canto>0.)c=vec3(.20,.23,.27)*(1.3-canto*.7);
      else if(m.b>.5){float ao=(m.b-.5)*2.;vec3 h=M*n;c=mix(hon+.10*h.x,mix(plata(h,1.,.40+.10*(u.y-.5)),vec3(.74,.77,.81),.34),smoothstep(.05,.75,ao));}
      else{float ao=(.5-m.b)*2.;
        vec3 f=vec3(gema(K*(M*vec3(n.xy*.97,n.z))),gema(K*(M*n)),gema(K*(M*vec3(n.xy*1.035,n.z))));
        c=mix(hon,f*vec3(.95,.985,1.03),smoothstep(.02,.8,ao));}
      k+=vec4(min(c,1.),1.)*m.a;}
    k/=4.;if(k.a<.02)discard;gl_FragDepth=k.a>.5?gl_FragCoord.z:1.;s=k;}`);
  const sombra = prog(VD, `#version 300 es
  precision highp float;in vec2 u;uniform sampler2D t;out vec4 s;
  void main(){vec2 e=smoothstep(vec2(-.2),vec2(.05),u)*smoothstep(vec2(1.2),vec2(.95),u);
  float a=0.;for(int i=0;i<49;i++){vec2 q=u+(vec2(i%7,i/7)-3.)*vec2(.021,.011);a+=(q.x<0.||q.x>1.||q.y<0.||q.y>1.)?0.:textureLod(t,q,3.5).a;}
  a*=e.x*e.y*.26/49.;s=vec4(vec3(.07,.06,.09)*a,a);}`);
  const chispa = prog(`#version 300 es
  layout(location=0)in vec4 a;uniform mat3 M;uniform vec3 T;uniform vec2 D;uniform vec3 G;uniform float P;uniform float W;out float f;${PROY}
  float azar(float p,float q){return fract(sin(mod(p*12.9898+q*78.233,6.2832))*43758.547);}
  void main(){float h=sin(G.x*9.+G.y*13.+G.z*11.+a.w*6.283);f=pow(max(h,0.),34.)*a.z;
    // destellos al azar: en cada turno la piedra decide si brilla, cuándo, cuánto dura y con qué fuerza. Sube rápido y se apaga despacio
    float x=W/(1.5+2.2*azar(a.w,7.))+azar(a.w,3.),n=floor(x),z=(fract(x)-.4*azar(n+.5,a.w))/(.22+.36*azar(n+.2,a.w));
    if(azar(n,a.w)<.3&&z>0.&&z<1.)f=max(f,pow(abs(sin(3.1416*pow(z,.55))),2.)*(.4+.6*azar(n+.8,a.w))*a.z);
    gl_Position=proy(T+M*vec3((a.x-.583)*D.x,(a.y+.0124)*D.y,3.));gl_PointSize=P*(.35+.65*f)*(f<.04?0.:1.);}`, `#version 300 es
  precision highp float;in float f;out vec4 s;
  void main(){vec2 p=abs(gl_PointCoord*2.-1.);float c=exp(-p.x*16.-p.y*3.2)+exp(-p.y*16.-p.x*3.2)+.9*exp(-dot(p,p)*34.);
  c*=f*smoothstep(1.,.55,max(p.x,p.y));c=min(c,1.);s=vec4(vec3(c),c);}`);

  // malla de un eslabón (R radio, L recta, r grosor) y del aro
  const r = .165, R = .40, L = .30, PASO = 2 * (L + R) - 2 * r - .02;
  const malla = (R, L, r, ab) => {
    const NU = 44, NV = 14, v = [], ix = [];
    for (let i = 0; i <= NU; i++) {
      const t = i / NU * 2 * Math.PI, px = Math.cos(t), py = Math.sin(t), rec = L * Math.tanh(py * 9);
      for (let j = 0; j <= NV; j++) {
        const f = j / NV * 2 * Math.PI, c = Math.cos(f), s = Math.sin(f);
        const punta = Math.max(0, Math.abs(py) - .35) / .65, dentro = Math.max(0, -c * .6 + .4);
        v.push(px * R + px * c * r, py * R + rec + py * c * r, s * r, px * c, py * c, s, 1 - ab * punta * dentro);
      }
    }
    for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) { const a = i * (NV + 1) + j, b = a + NV + 1; ix.push(a, b, a + 1, b, b + 1, a + 1); }
    const o = gl.createVertexArray(); gl.bindVertexArray(o);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
    [[3, 0], [3, 12], [1, 24]].forEach(([n, d], i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 28, d); });
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), gl.STATIC_DRAW);
    return { o, n: ix.length };
  };
  const datos = (a, n) => { const o = gl.createVertexArray(); gl.bindVertexArray(o); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(a), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, n, gl.FLOAT, false, 0, 0); return o; };
  const mE = malla(R, L, r, .85), mA = malla(.40, 0, .12, 0), mS = malla(.42, 0, .13, 0), mG = malla(.0001, 0, 1, 0), cua = datos([0, 0, 1, 0, 0, 1, 1, 1], 2);
  const elegidos = brillos, azarIni = Math.random() * 600, pun = datos(elegidos.flatMap((b, i) => [b[0], b[1], b[2], (i * .618) % 1]), 4);
  const tex = gl.createTexture(); let lista = false; const im = new Image();
  im.onload = () => {
    gl.bindTexture(gl.TEXTURE_2D, tex); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    lista = true; J.lista && J.lista();
  };

  // --- física: N eslabones unidos y el dije como peso al final
  const N = 14, p = [], a = []; for (let i = 0; i <= N + 1; i++) { p.push([0, 0, 0]); a.push([0, 0, 0]); }
  let hecho = false, resto = 0, t = 0, yaw = 0, vy = 0, u = 14, cAnt = null, largo = 190, fi = 0, te = 0;
  const G = 2800, H = 1 / 240;
  function pasoFis(c, h) {
    const P = PASO * u, y0 = c - N * P, D = h * .634 + u * .57; const L0 = largo; largo = Math.max(30, c + D); t += H;
    if (hecho && largo != L0) { const f = largo / L0; for (let i = 0; i <= N + 1; i++) for (const k of [0, 2]) { p[i][k] *= f; a[i][k] *= f; } } // al cambiar de largo conserva el ángulo
    const ax = quieto ? 0 : 38 * Math.sin(t * .62) + 9 * Math.sin(t * 1.05 + 1), az = quieto ? 0 : 30 * Math.sin(t * .47 + 2);
    const vel = cAnt == null ? 0 : Math.abs(c - cAnt) / H; cAnt = c; // al recogerse frena, para que no se dispare
    const am = Math.exp(-H * (1.9 + 70 * Math.max(0, Math.hypot(fi, te) - .09) + Math.min(14, vel * .05)));
    const w = [];
    for (let i = 0; i <= N + 1; i++) {
      const q = p[i], o = a[i], yr = y0 + i * P;
      if (i <= N && (yr < -2 || !hecho)) { q[0] = o[0] = 0; q[2] = o[2] = 0; q[1] = o[1] = yr; w.push(0); continue; }
      if (!hecho) { q[1] = o[1] = c + D; q[0] = o[0] = 0; w.push(.08); continue; }
      for (let k = 0; k < 3; k++) { const v = (q[k] - o[k]) * am; o[k] = q[k]; q[k] += v + [ax, G, az][k] * H * H; }
      w.push(i > N ? .08 : 1);
    }
    hecho = true;
    for (let it = 0; it < 10; it++) for (let i = 0; i <= N; i++) {
      const A = p[i], B = p[i + 1], W = w[i] + w[i + 1]; if (!W) continue;
      const l = i == N ? D : P, dx = B[0] - A[0], dy = B[1] - A[1], dz = B[2] - A[2], d = Math.hypot(dx, dy, dz) || 1e-6, f = (d - l) / d / W;
      A[0] += dx * f * w[i]; A[1] += dy * f * w[i]; A[2] += dz * f * w[i]; B[0] -= dx * f * w[i + 1]; B[1] -= dy * f * w[i + 1]; B[2] -= dz * f * w[i + 1];
    }
    // ningún eslabón puede quedar doblado hacia arriba: si pasa, se estira hacia abajo ahí mismo
    for (let i = 0; i <= N; i++) { const A = p[i], B = p[i + 1], l = (i == N ? D : P) * .97; if (w[i + 1] && B[1] - A[1] < l) B[1] = a[i + 1][1] = A[1] + l; }
    const B = p[N + 1], A = p[N]; fi = Math.atan2(B[0] - A[0], B[1] - A[1]); te = Math.atan2(B[2] - A[2], B[1] - A[1]);
    const an = Math.hypot(fi, te), TOPE = .10; // nunca pasa de 6 grados
    if (an > TOPE) { const f = TOPE / an; for (let i = 0; i <= N + 1; i++) for (const k of [0, 2]) { p[i][k] *= f; a[i][k] = p[i][k] - (p[i][k] - a[i][k] * f) * .5; } fi *= f; te *= f; }
    const y1 = quieto ? .1 : .15 * Math.sin(t * .5) + .04 * Math.sin(t * .9 + 1);
    vy += ((y1 - yaw) * 5 - vy * 3) * H; yaw += vy * H; if (quieto) { yaw = y1; vy = 0; }
  }
  const rot = (f, e, y) => { // Rz(-f)·Rx(e)·Ry(y), por columnas
    const cf = Math.cos(f), sf = -Math.sin(f), ce = Math.cos(e), se = Math.sin(e), cy = Math.cos(y), sy = Math.sin(y);
    const m = (x, Y, z) => { const x1 = cy * x + sy * z, z1 = -sy * x + cy * z, y2 = ce * Y - se * z1, z2 = se * Y + ce * z1; return [cf * x1 - sf * y2, sf * x1 + cf * y2, z2]; };
    return new Float32Array([...m(1, 0, 0), ...m(0, 1, 0), ...m(0, 0, 1)]);
  };
  function link(m, c, e, al, esc) {
    const n = Math.hypot(...e), T = e.map(v => v / n); let b = [1 - T[0] * T[0], -T[0] * T[1], -T[0] * T[2]]; const l = Math.hypot(...b); b = b.map(v => v / l);
    const d = [b[1] * T[2] - b[2] * T[1], b[2] * T[0] - b[0] * T[2], b[0] * T[1] - b[1] * T[0]], C = Math.cos(al), S = Math.sin(al);
    gl.uniformMatrix3fv(eslabon.u.M, false, new Float32Array([b[0] * C + d[0] * S, b[1] * C + d[1] * S, b[2] * C + d[2] * S, ...T, -b[0] * S + d[0] * C, -b[1] * S + d[1] * C, -b[2] * S + d[2] * C]));
    gl.uniform3f(eslabon.u.T, ...c); gl.uniform1f(eslabon.u.E, esc); gl.bindVertexArray(m.o); gl.drawElements(gl.TRIANGLES, m.n, gl.UNSIGNED_SHORT, 0);
  }
  function dibuja(h, solo) {
    gl.viewport(0, 0, lienzo.width, lienzo.height); gl.clearColor(0, 0, 0, 0); gl.depthMask(true); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); if (!lista) return;
    // eslabones sin estirones: se recolocan a su largo exacto
    const P = PASO * u, q = p.map(v => v.slice());
    for (let i = 1; i <= N; i++) { if (q[i][1] < -2) continue; const d = [0, 1, 2].map(k => q[i][k] - q[i - 1][k]), l = Math.hypot(...d) || 1; for (let k = 0; k < 3; k++) q[i][k] = q[i - 1][k] + d[k] / l * P; }
    const dir = [0, 1, 2].map(k => p[N + 1][k] - p[N][k]), dl = Math.hypot(...dir) || 1, E = dir.map(v => v / dl);
    // el aro cuelga del último eslabón y la argolla del dije cuelga del aro: cada uno apoyado en el otro
    const ue = h * .082, mas = (v, d) => v.map((c, k) => c + E[k] * d); if (solo) { E[0] = E[2] = 0; E[1] = 1; }
    const fin = solo ? [0, 6, 0] : q[N], ur = solo ? h * .082 : u, aro = mas(fin, .29 * ur), T = mas(fin, .57 * ur + .29 * ue);
    const M = solo ? rot(0, 0, .10) : rot(fi, te, yaw), D = [h * 788 / 1500, h];
    const comun = o => { gl.useProgram(o.p); gl.uniformMatrix3fv(o.u.M, false, M); gl.uniform3f(o.u.T, ...T); gl.uniform2f(o.u.D, ...D); };
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex); gl.disable(gl.DEPTH_TEST);
    if (!solo) { comun(sombra); gl.uniform3f(sombra.u.T, T[0] + h * .035, T[1] + h * .065, 0); gl.uniform1f(sombra.u.Z, 0); gl.uniform1f(sombra.u.B, .2); gl.bindVertexArray(cua); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
    const fijo = (m, x, y, z, e) => { gl.uniformMatrix3fv(eslabon.u.M, false, M); gl.uniform3f(eslabon.u.T, ...[0, 1, 2].map(k => T[k] + M[k] * x + M[3 + k] * y + M[6 + k] * z)); gl.uniform1f(eslabon.u.E, e); gl.bindVertexArray(m.o); gl.drawElements(gl.TRIANGLES, m.n, gl.UNSIGNED_SHORT, 0); };
    const herraje = () => {
      if (!solo) for (let i = 0; i < N; i++) { if (q[i + 1][1] < -u) continue; const A = q[i], B = q[i + 1]; link(mE, A.map((v, k) => (v + B[k]) / 2), B.map((v, k) => v - A[k]), (i % 2 ? -.75 : .75) - yaw * (i + 1) / N, u); }
      link(mA, aro, E, .95 - (solo ? .10 : yaw), ur);
      fijo(mS, 0, 0, -h * .016, ue);
    };
    gl.useProgram(eslabon.p);
    if (!solo) { // sombra suave de la cadena: varias pasadas tenues
      gl.depthFunc(gl.LESS);
      for (let k = 0; k < 7; k++) { const w = k * 1.05, g = k ? h * .011 : 0; gl.uniform4f(eslabon.u.O, h * .035 + Math.cos(w) * g, h * .065 + Math.sin(w) * g, -400 + k * 20, .034); herraje(); }
      gl.clear(gl.DEPTH_BUFFER_BIT); gl.depthFunc(gl.LEQUAL);
    }
    gl.uniform4f(eslabon.u.O, 0, 0, 0, 0); herraje();
    fijo(mG, 0, .45 * ue, -h * .014, .185 * ue); // soldadura entre argolla y punta
    comun(placa); gl.uniformMatrix3fv(placa.u.K, false, solo || quieto ? rot(0, 0, 0) : rot(.05 * Math.sin(t * .8), .07 * Math.sin(t * .63 + 1), .24 * Math.sin(t * .9))); // la luz se pasea por las piedras aunque el dije esté quieto
    gl.uniform1f(placa.u.B, 0); gl.bindVertexArray(cua);
    for (let i = 5; i >= 0; i--) { gl.uniform1f(placa.u.canto, i ? i / 5 : 0); gl.uniform1f(placa.u.Z, -i * h * .0065); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
    if (!solo) { gl.disable(gl.DEPTH_TEST); comun(chispa); gl.uniform3f(chispa.u.G, yaw, te, fi); gl.uniform1f(chispa.u.P, h * .25 * lienzo.width / AN); gl.uniform1f(chispa.u.W, quieto ? 0 : t + azarIni); gl.bindVertexArray(pun); gl.drawArrays(gl.POINTS, 0, elegidos.length); }
  }
  let alto = 184;
  const J = {
    baja() { if (lienzo.width <= AN * 1.25) return false; lienzo.width = AN * 1.25; lienzo.height = AL * 1.25; dibuja(alto); return true; }, // cambiar el tamaño borra el lienzo: se pinta otra vez ahí mismo
    paso(dt, c, h, ancho) { u = ancho / .94 * (.52 + .48 * Math.max(0, Math.min(1, (h - 46) / 138))); resto = Math.min(resto + dt, .12); while (resto >= H) { pasoFis(c, h); resto -= H; } dibuja(alto = h); },
    golpe(x, z, g) { const e = largo / 195 * H * Math.max(0, 1 - Math.hypot(fi, te) / .12); for (let i = 0; i <= N + 1; i++) if (p[i][1] > 0) { a[i][0] -= x * e * Math.min(1, p[i][1] / largo + .15); a[i][2] -= z * e; } vy += g; },
    ang: () => Math.hypot(fi, te) * 57.3, lado: () => fi * 57.3, estira() { let m = 0; for (let i = 0; i < N; i++) if (p[i + 1][1] > 0) m = Math.max(m, Math.hypot(...p[i].map((v, k) => v - p[i + 1][k])) / (PASO * u)); return m; },
    // recién pintado: ¿hay cadena arriba y dije abajo?
    vacio(c, h) { const k = lienzo.height / AL, pinta = (y, a) => { const n = Math.max(1, Math.round(a * k)), b = new Uint8Array(lienzo.width * n * 4); gl.readPixels(0, Math.max(0, lienzo.height - Math.round(y * k) - n), lienzo.width, n, gl.RGBA, gl.UNSIGNED_BYTE, b); for (let i = 3; i < b.length; i += 4) if (b[i] > 200) return true; return false; }; return gl.isContextLost() || !pinta(0, Math.max(4, c)) || !pinta(c + h * .3, h * .5); },
    foto(h) { dibuja(h, true); return lienzo.toDataURL('image/png'); }, lista: null
  };
  im.src = relieve;
  return J;
}
