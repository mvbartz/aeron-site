/* AERON: motor 360 proprio (WebGL2, sem biblioteca).
   Uma unica projecao com parametro d:
   d = 1  estereografica (olhando para baixo vira um planeta)
   d = 0  perspectiva comum (visao de quem esta no lugar) */
(function () {
  "use strict";
  var VS = "#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0.,1.);}";
  var FS = [
    "#version 300 es",
    "precision highp float;",
    "uniform vec2 uC;uniform float uS,uD,uW,uW2,uMix,uBias;uniform mat3 uR;",
    "uniform sampler2D uT,uT2;uniform vec2 uFade;uniform float uFadeAmt,uSky;uniform vec3 uBg;uniform float uOut;",
    "out vec4 o;",
    "const float PI=3.14159265359;",
    "vec3 tx(sampler2D t,vec2 uv,float f,float w,float b){return textureLod(t,uv,max(0.,log2(f*w/(2.*PI))+uBias)+b).rgb;}",
    "void main(){",
    "  vec2 p=(gl_FragCoord.xy-uC)/uS;float r=length(p);",
    "  float a=atan(r,uD+1.);float th=a+asin(clamp(uD*sin(a),-1.,1.));",
    "  vec2 q=r>1e-6?p/r:vec2(0.);float s=sin(th);",
    "  vec3 w=uR*vec3(q*s,-cos(th));",
    "  vec3 dx=dFdx(w),dy=dFdy(w);float f=max(sqrt(max(dot(dx,dx),dot(dy,dy))),1e-6);",
    "  float el=asin(clamp(w.y,-1.,1.));",
    "  vec2 uv=vec2(atan(w.x,-w.z)/(2.*PI)+.5,.5-el/PI);",
    "  float b=uSky*2.2*smoothstep(.12,.45,el);", /* ceu liso: tira o ruido do jpeg, sem mexer na cidade */
    "  vec3 c=tx(uT,uv,f,uW,b);",
    "  if(uMix>0.)c=mix(c,tx(uT2,uv,f,uW2,b),uMix);",
    "  float k=smoothstep(uFade.x,uFade.y,el)*uFadeAmt;",
    "  c=mix(c,uBg,clamp(k+uOut,0.,1.));",
    "  o=vec4(c+(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/190.,1.);", /* evita faixas no degrade */
    "}"
  ].join("\n");

  /* paginas internas: duas cameras ao mesmo tempo (andar entre ambientes), varredura e lente,
     e um letreiro preso no ceu, cortado pelo horizonte real. A home usa so o shader de cima. */
  function FSX(o) {
    return [
      "#version 300 es",
      "precision highp float;",
      "uniform vec2 uC,uC2;uniform float uS,uD,uW,uW2,uMix,uBias,uS2,uD2;uniform mat3 uR,uR2;",
      "uniform sampler2D uT,uT2;uniform vec2 uFade;uniform float uFadeAmt,uSky;uniform vec3 uBg;uniform float uOut;",
      "uniform int uModo;uniform vec4 uFoco;uniform float uBorda;uniform vec3 uLuz;",
      o.letreiro ? "uniform sampler2D uL,uH;uniform vec4 uLp;uniform vec4 uLc;" : "",
      "out vec4 o;",
      "const float PI=3.14159265359;",
      "vec3 olha(vec2 c,float s,float d,mat3 R){vec2 p=(gl_FragCoord.xy-c)/s;float r=length(p),a=atan(r,d+1.),t=a+asin(clamp(d*sin(a),-1.,1.));vec2 q=r>1e-6?p/r:vec2(0.);return R*vec3(q*sin(t),-cos(t));}",
      "vec3 cor(sampler2D t,float w,vec3 v,float el,float sky){",
      "  vec3 dx=dFdx(v),dy=dFdy(v);float f=max(sqrt(max(dot(dx,dx),dot(dy,dy))),1e-6);",
      "  return textureLod(t,vec2(atan(v.x,-v.z)/(2.*PI)+.5,.5-el/PI),max(0.,log2(f*w/(2.*PI))+uBias)+sky*2.2*smoothstep(.12,.45,el)).rgb;}",
      "void main(){",
      "  vec3 w=olha(uC,uS,uD,uR);float el=asin(clamp(w.y,-1.,1.));vec3 c=cor(uT,uW,w,el,uSky);",
      "  float k=smoothstep(uFade.x,uFade.y,el)*uFadeAmt;c=mix(c,uBg,k);",
      "  if(uMix>0.){",
      "    vec3 z=olha(uC2,uS2,uD2,uR2);float e2=asin(clamp(z.y,-1.,1.)),m=uMix,g=0.;vec3 c2=cor(uT2,uW2,z,e2,uSky);",
      "    if(uModo==1){float d=length(gl_FragCoord.xy-uFoco.xy)/uFoco.z,e=uMix*(1.+uBorda);m=1.-smoothstep(e-uBorda,e,d);}",       /* abre a partir de um ponto */
      "    else if(uModo==2){float t=fract((atan(w.x,-w.z)-uFoco.x)/(2.*PI));m=1.-smoothstep(uMix-uBorda,uMix+1e-5,t);g=exp(-abs(t-uMix)*uFoco.y)*step(uMix,.9999);}", /* varre os 360 graus */
      "    else if(uModo==3){float d=length(gl_FragCoord.xy-uFoco.xy);m=1.-smoothstep(uFoco.z-1.5,uFoco.z+1.5,d);g=(1.-smoothstep(0.,uFoco.w,abs(d-uFoco.z)))*step(1.,uFoco.z);}", /* lente */
      "    c=mix(c,c2,m)+uLuz*g;",
      "  }",
      o.letreiro ? "  float cx=cos(uLp.x),sx=sin(uLp.x),Z=w.x*sx-w.z*cx;vec2 q=vec2(w.x*cx+w.z*sx,w.y)/max(Z,.02);vec2 t=vec2(q.x/uLp.y+.5,1.-(q.y-uLp.z)/uLp.w);" : "",
      o.letreiro ? "  float hz=texture(uH,vec2(atan(w.x,-w.z)/(2.*PI)+.5,.5)).r,px=max(fwidth(el),1e-5);vec2 dl=step(vec2(0.),t)*step(t,vec2(1.));float al=texture(uL,t).r*dl.x*dl.y*step(.05,Z)*smoothstep(-px,px,el-hz)*uLc.a;c=mix(c,uLc.rgb,al);" : "",
      "  c=mix(c,uBg,clamp(uOut,0.,1.));",
      "  o=vec4(c+(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/190.,1.);",
      "}"
    ].join("\n");
  }

  /* folha 2:1 que se curva ate fechar em volta da camera (k = 0 plana, k = 1 esfera) */
  var VS2 = [
    "#version 300 es",
    "in vec2 g;uniform float uK,uSx,uSy;uniform mat3 uM,uV;uniform vec3 uCam;uniform vec2 uF;out vec2 t;",
    "const float PI=3.14159265359;",
    "void main(){",
    "  float k=max(uK,.002),R=1./k,lo=(g.x-.5)*2.*PI*k,la=(.5-g.y)*PI*k;",
    "  vec3 p=uM*vec3(R*cos(la)*sin(lo),R*sin(la),R-R*cos(la)*cos(lo));",
    "  vec3 e=uV*(p-uCam);t=g;",
    "  float n=.02,f=60.,w=-e.z;",
    "  gl_Position=vec4(e.x*uF.x+uSx*w,e.y*uF.y+uSy*w,(e.z*(f+n)+2.*f*n)/(n-f),w);",
    "}"
  ].join("\n");
  var FS2 = [
    "#version 300 es",
    "precision highp float;",
    "in vec2 t;uniform sampler2D uT;uniform float uEdge;out vec4 o;",
    "void main(){",
    "  vec3 c=texture(uT,t,-.5).rgb;vec2 d=min(t,1.-t)/max(fwidth(t),vec2(1e-6));",
    "  float a=mix(clamp(min(d.x,d.y),0.,1.),1.,uEdge);o=vec4(c*a,a);",
    "}"
  ].join("\n");

  function shader(gl, type, src) {
    var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  }

  function Pano(canvas, opt) {
    opt = opt || {};
    var gl = canvas.getContext("webgl2", { alpha: false, antialias: false, depth: true, stencil: false, powerPreference: "high-performance", preserveDrawingBuffer: !!opt.keep });
    if (!gl) throw new Error("sem webgl2");
    this.gl = gl; this.canvas = canvas; this.maxPx = opt.maxPx || 2600000;
    var pr = gl.createProgram();
    this.x = !!(opt.duas || opt.letreiro);
    gl.attachShader(pr, shader(gl, gl.VERTEX_SHADER, VS)); gl.attachShader(pr, shader(gl, gl.FRAGMENT_SHADER, this.x ? FSX(opt) : FS));
    gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr));
    gl.useProgram(pr); this.u = {};
    ["uC", "uS", "uD", "uW", "uW2", "uMix", "uBias", "uR", "uT", "uT2", "uFade", "uFadeAmt", "uSky", "uBg", "uOut", "uC2", "uS2", "uD2", "uR2", "uModo", "uFoco", "uBorda", "uLuz", "uL", "uH", "uLp", "uLc"].forEach(function (n) { this.u[n] = gl.getUniformLocation(pr, n); }, this);
    var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    var l = gl.getAttribLocation(pr, "a"); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
    gl.uniform1i(this.u.uT, 0); gl.uniform1i(this.u.uT2, 1); gl.uniform1f(this.u.uBias, opt.bias == null ? -0.4 : opt.bias);
    this.pr = pr; this.quad = b; this.la = l;
    this.maxTex = gl.getParameter(gl.MAX_TEXTURE_SIZE); this.af = gl.getExtension("EXT_texture_filter_anisotropic");
    this.tex = [null, null]; this.w = [1, 1]; this.dpr = 1; this.mix = 0;
  }
  Pano.prototype.resize = function () {
    var c = this.canvas, w = c.clientWidth, h = c.clientHeight, d = Math.min(window.devicePixelRatio || 1, 2);
    if (w * h * d * d > this.maxPx) d = Math.sqrt(this.maxPx / (w * h));
    var W = Math.max(1, Math.round(w * d)), H = Math.max(1, Math.round(h * d));
    this.cw = w; this.ch = h; this.dpr = W / w;
    if (c.width !== W || c.height !== H) { c.width = W; c.height = H; this.gl.viewport(0, 0, W, H); }
  };
  Pano.prototype.image = function (slot, img) {
    var gl = this.gl, t = this.tex[slot] || gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + slot); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    if (this.af) gl.texParameterf(gl.TEXTURE_2D, this.af.TEXTURE_MAX_ANISOTROPY_EXT, slot ? 8 : 2);
    this.tex[slot] = t; this.w[slot] = img.width || img.naturalWidth;
  };
  /* sobe a foto em faixas, uma por quadro, para a rolagem nao travar */
  Pano.prototype.suave = function (slot, im) {
    var self = this, gl = this.gl, w = im.width, h = im.height, n = Math.ceil(h / 9), t = gl.createTexture(), y = 0;
    if (!window.createImageBitmap || !im.close) { this.image(slot, im); return Promise.resolve(this); }
    gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, Math.floor(Math.log(Math.max(w, h)) / Math.LN2) + 1, gl.RGBA8, w, h);
    return new Promise(function (ok, no) {
      (function faixa() {
        createImageBitmap(im, 0, y, w, Math.min(n, h - y), { colorSpaceConversion: "none", premultiplyAlpha: "none" }).then(function (b) {
          requestAnimationFrame(function () {
            gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
            gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, y, gl.RGBA, gl.UNSIGNED_BYTE, b); b.close(); y += n;
            if (y < h) { faixa(); return; }
            gl.generateMipmap(gl.TEXTURE_2D);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
            gl.bindTexture(gl.TEXTURE_2D, null); if (self.tex[slot]) gl.deleteTexture(self.tex[slot]);
            gl.activeTexture(gl.TEXTURE0 + slot); gl.bindTexture(gl.TEXTURE_2D, t); self.tex[slot] = t; self.w[slot] = w; im.close(); ok(self);
          });
        }, no);
      })();
    });
  };
  /* letreiro no ceu: mascara do nome (unidade 2) e linha do horizonte por direcao (unidade 3) */
  Pano.prototype.nome = function (img, ceu) {
    var gl = this.gl, t = gl.createTexture(), h;
    gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img); gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    if (this.af) gl.texParameterf(gl.TEXTURE_2D, this.af.TEXTURE_MAX_ANISOTROPY_EXT, 4);
    h = gl.createTexture(); gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, h); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, ceu.length, 1, 0, gl.RED, gl.FLOAT, ceu);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    this.gl.useProgram(this.pr); gl.uniform1i(this.u.uL, 2); gl.uniform1i(this.u.uH, 3); this.prop = img.height / img.width; this.temNome = true;
  };
  /* baixa e decodifica fora da linha principal; quem chama decide quando subir para a placa */
  Pano.prototype.fetch = function (url) {
    return fetch(url).then(function (r) { if (!r.ok) throw new Error(url); return r.blob(); }).then(function (b) {
      if (window.createImageBitmap) return createImageBitmap(b, { colorSpaceConversion: "none", premultiplyAlpha: "none" });
      return new Promise(function (ok, no) { var im = new Image(); im.onload = function () { ok(im); }; im.onerror = no; im.src = URL.createObjectURL(b); });
    });
  };
  Pano.prototype.load = function (slot, url) { var self = this; return this.fetch(url).then(function (im) { self.image(slot, im); return self; }); };
  /* v: yaw, pitch, roll em graus; d; s = px por unidade; cx, cy em px a partir do canto superior esquerdo */
  Pano.prototype.draw = function (v) {
    if (!this.tex[0]) return;
    this.gl.useProgram(this.pr); this.gl.bindBuffer(this.gl.ARRAY_BUFFER, this.quad); this.gl.enableVertexAttribArray(this.la);
    this.gl.vertexAttribPointer(this.la, 2, this.gl.FLOAT, false, 0, 0); this.gl.disable(this.gl.DEPTH_TEST); this.gl.disable(this.gl.BLEND);
    var gl = this.gl, u = this.u;
    gl.uniformMatrix3fv(u.uR, false, Pano.matriz(v));
    gl.uniform2f(u.uC, v.cx * this.dpr, (this.ch - v.cy) * this.dpr); gl.uniform1f(u.uS, v.s * this.dpr); gl.uniform1f(u.uD, v.d);
    gl.uniform1f(u.uW, this.w[0]); gl.uniform1f(u.uW2, this.w[1]); gl.uniform1f(u.uMix, this.tex[1] ? (v.mix || 0) : 0);
    var f = v.fade || [0.2, 0.9]; gl.uniform2f(u.uFade, f[0], f[1]); gl.uniform1f(u.uFadeAmt, v.fadeAmt == null ? 0 : v.fadeAmt); gl.uniform1f(u.uSky, v.sky || 0);
    var b = v.bg || [6 / 255, 14 / 255, 34 / 255]; gl.uniform3f(u.uBg, b[0], b[1], b[2]); gl.uniform1f(u.uOut, v.out || 0);
    if (this.x) this.extra(v);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  /* v.b: segunda camera; v.ord: qual foto e a base; v.modo, v.foco, v.borda, v.luz: forma da passagem; v.letra: letreiro */
  Pano.prototype.extra = function (v) {
    var gl = this.gl, u = this.u, b = v.b || v, o = v.ord || [0, 1], f = v.foco || [0, 0, 1, 1], l = v.luz || [0, 0, 0], n = v.letra, k = this.dpr;
    gl.uniform1i(u.uT, o[0]); gl.uniform1i(u.uT2, o[1]); gl.uniform1f(u.uW, this.w[o[0]]); gl.uniform1f(u.uW2, this.w[o[1]]);
    if (!this.tex[o[1]]) gl.uniform1f(u.uMix, 0); else gl.uniform1f(u.uMix, v.mix || 0);
    gl.uniformMatrix3fv(u.uR2, false, Pano.matriz(b)); gl.uniform2f(u.uC2, b.cx * k, (this.ch - b.cy) * k); gl.uniform1f(u.uS2, b.s * k); gl.uniform1f(u.uD2, b.d);
    gl.uniform1i(u.uModo, v.modo || 0); gl.uniform1f(u.uBorda, v.borda || .5); gl.uniform3f(u.uLuz, l[0], l[1], l[2]);
    if (v.modo === 2) gl.uniform4f(u.uFoco, f[0], f[1], 0, 0); else gl.uniform4f(u.uFoco, f[0] * k, (this.ch - f[1]) * k, f[2] * k, (f[3] || 1) * k);
    if (u.uLp) { if (n && this.temNome) { gl.uniform4f(u.uLp, n.yaw * Math.PI / 180, n.larg, n.y, n.larg * this.prop); gl.uniform4f(u.uLc, n.cor[0], n.cor[1], n.cor[2], n.a == null ? 1 : n.a); } else gl.uniform4f(u.uLc, 0, 0, 0, 0); }
  };
  /* mundo = Ry * Rx * Rz * visao */
  Pano.matriz = function (v) {
    var D = Math.PI / 180, y = v.yaw * D, p = v.pitch * D, z = (v.roll || 0) * D;
    var cy = Math.cos(y), sy = Math.sin(y), cp = Math.cos(p), sp = Math.sin(p), cz = Math.cos(z), sz = Math.sin(z);
    return [cy * cz - sy * sp * sz, cp * sz, sy * cz + cy * sp * sz, -cy * sz - sy * sp * cz, cp * cz, -sy * sz + cy * sp * cz, -sy * cp, -sp, cy * cp];
  };
  /* direcao do mundo -> ponto da tela (a conta inversa do shader) */
  Pano.ponto = function (v, m, x, y, z) {
    var a = m[0] * x + m[1] * y + m[2] * z, b = m[3] * x + m[4] * y + m[5] * z, c = -(m[6] * x + m[7] * y + m[8] * z), n = Math.sqrt(a * a + b * b + c * c), k = v.d + c / n;
    if (k < .06) return null; k = (v.d + 1) / k / n * v.s; return [v.cx + a * k, v.cy - b * k, k];
  };
  Pano.prototype.malha = function () {
    var gl = this.gl, pr = gl.createProgram(), X = 160, Y = 80, v = [], x, y, i = [], a;
    gl.attachShader(pr, shader(gl, gl.VERTEX_SHADER, VS2)); gl.attachShader(pr, shader(gl, gl.FRAGMENT_SHADER, FS2));
    gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr));
    for (y = 0; y <= Y; y++) for (x = 0; x <= X; x++) v.push(x / X, y / Y);
    for (y = 0; y < Y; y++) for (x = 0; x < X; x++) { a = y * (X + 1) + x; i.push(a, a + 1, a + X + 1, a + 1, a + X + 2, a + X + 1); }
    var m = this.m = { pr: pr, vb: gl.createBuffer(), ib: gl.createBuffer(), n: i.length, u: {} };
    gl.bindBuffer(gl.ARRAY_BUFFER, m.vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(i), gl.STATIC_DRAW);
    m.g = gl.getAttribLocation(pr, "g");
    ["uK", "uSx", "uSy", "uM", "uV", "uCam", "uF", "uT", "uEdge"].forEach(function (n) { m.u[n] = gl.getUniformLocation(pr, n); });
  };
  function rot(yaw, pitch) { /* coluna a coluna, Ry * Rx */
    var D = Math.PI / 180, cy = Math.cos(yaw * D), sy = Math.sin(yaw * D), cp = Math.cos(pitch * D), sp = Math.sin(pitch * D);
    return [cy, 0, sy, -sy * sp, cp, cy * sp, -sy * cp, -sp, cy * cp];
  }
  function transp(m) { return [m[0], m[3], m[6], m[1], m[4], m[7], m[2], m[5], m[8]]; }
  /* f: k, z (distancia da camera), hfov, sobe (desvio vertical em telas), iy/ip (inclinacao da folha), yaw/pitch (olhar) */
  Pano.prototype.folha = function (f) {
    if (!this.tex[1]) return;
    if (!this.m) this.malha();
    var gl = this.gl, m = this.m, u = m.u, fx = 1 / Math.tan(f.hfov * Math.PI / 360);
    gl.useProgram(m.pr); gl.bindBuffer(gl.ARRAY_BUFFER, m.vb); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.ib);
    gl.enableVertexAttribArray(m.g); gl.vertexAttribPointer(m.g, 2, gl.FLOAT, false, 0, 0);
    gl.enable(gl.DEPTH_TEST); gl.clear(gl.DEPTH_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.uniform1i(u.uT, 1); gl.uniform1f(u.uK, f.k); gl.uniform1f(u.uSx, f.lado || 0); gl.uniform1f(u.uSy, f.sobe || 0); gl.uniform1f(u.uEdge, f.k > .995 ? 1 : 0);
    gl.uniformMatrix3fv(u.uM, false, rot(f.iy || 0, f.ip || 0)); gl.uniformMatrix3fv(u.uV, false, transp(rot(f.yaw || 0, f.pitch || 0)));
    gl.uniform3f(u.uCam, f.x || 0, f.y || 0, f.z); gl.uniform2f(u.uF, fx, fx * this.cw / this.ch);
    gl.drawElements(gl.TRIANGLES, m.n, gl.UNSIGNED_SHORT, 0);
  };
  window.Pano = Pano;
})();
