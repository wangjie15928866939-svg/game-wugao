"use strict";
function garden() {
  let skyMaterial = new T.ShaderMaterial({
    side: T.BackSide,
    depthWrite: false,
    uniforms: uni,
    vertexShader: `varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);}`,
    fragmentShader: `varying vec3 ray;uniform sampler2D atlas;
 float noise(vec2 t){return texture2D(atlas,vec2(.5,.25)+fract(t)*.25).r;}
 void main(){
 vec3 d=normalize(ray);float y=max(d.y,0.);
 vec2 u=d.xz/(y+.155)*.061;
 float c=noise(u)*.8+noise(u*3.)*.32+noise(u*.47)*.6;
 vec3 col=mix(vec3(.222,.358,.445),vec3(.009,.024,.069),smoothstep(-.1,.354,y));
 float m=length(d-normalize(vec3(-.62,.374,-1.)));
 col+=vec3(.23,.37,.5)*((c-.88)*.38+exp(-m*6.)*.6+exp(-m*28.)*.55);
 col+=vec3(.78,.92,.96)*(1.-smoothstep(.026,.027,m));
 gl_FragColor=vec4(max(col,vec3(.007,.022,.052)),1.);}`,
  });
  let sky = new T.Mesh(new T.SphereGeometry(230, 32, 24), skyMaterial);
  sky.renderOrder = 1;
  sky.frustumCulled = false;
  scene.add(sky);
  start("雨后路面", 0, 1, 0, "road");
  box(C("1b2932", 6), 0, -0.52, 0, 324, 0.14, 324);
  finish();
  start("校园", 0, 1, 0, "garden");
  box(skirt, 0, -0.323, 0, 97.74, 0.254, 17.73);
  for (let s of sides) {
    box(skirt, 0, -0.099, s * 8.671, 97.4, 0.198, 0.38);
    for (let x of [-36, -18, 0, 18, 36]) {
      let z = s * 14.89;
      if (x === 0) continue;
      rod(iron, x, 2.039, z, 0.061, 4.978);
      rod(skirt, x, 0.091, z, 0.146, 1.082);
      beam(iron, x, 4.218, z, x - 0.74, 4.755, z, 0.046);
      box(iron, x - 0.857, 4.773, z, 0.746, 0.174, 0.362);
      orb(warm, x - 0.882, 4.669, z, 0.267, 0.104, 0.156);
      halo(x - 0.875, 4.663, z, 6.136, 6.136, C("ffab53", -2, 1.16));
      halo(x - 0.875, 4.661, z, 1.82, 1.82, C("ffcf81", -2, 1.42));
      hit(x, z, 0.277, 0.277, "灯柱");
    }
    for (let x of sides) {
      box(con, 26.708 * x, -0.312, 12.62 * s, 44.887, 0.276, 2.123);
      box(C("263b31", 1), 26.708 * x, 0.017, 12.62 * s, 44.841, 0.382, 1.87);
      hit(26.708 * x, 12.62 * s, 44.887, 2.123, "花坛");
    }
    for (let x = -64; x < 64; x += 4.58) box(C("a0a495", 6), x, -0.442, s * 21.6, 2.408, 0.016, 0.119);
    for (let x of sides) box(C("b4b2a8", 6), x * 29, -0.442, s * 16.119, 49, 0.015, 0.121);
    for (let i = -5; i <= 5; i++) box(C("afb1a7", 6), i * 0.762, -0.441, s * 24, 0.399, 0.017, 3.5);
  }
  for (let i = -6; i <= 6; i++)
    for (let s of sides) {
      if (s === 1 && Math.abs(i) < 4) continue;
      let x = i * 13.11,
        z = s * RS(87, 108),
        h = RS(14, 32);
      box(C("162432"), x, h / 2 - 0.45, z, 12.9, h, 14);
      for (let j = 0; j < 15; j++)
        box(C("dcb576", -2, 0.6), x + RS(-5, 5), RS(2, h - 0.49), z - s * 7.011, 0.93, 0.89, 0.021);
    }
  finish();
  const trees = [];
  for (let j = 0; j < 2; j++)
    trees.push(
      art("tree" + j, 832, 1024, (g, w, h) => {
        function branch(x, y, a, l, t, k) {
          let X = x + l * Math.cos(a),
            Y = y + l * Math.sin(a);
          line(g, "#0b1417", t, x, y, X, Y);
          if (k < 4) {
            for (let n = 0; n < 16; n++) {
              let c = ["#172832", "#193236", "#28423d", "#34524a", "#0e2329"][Math.floor(R() * 5)],
                u = X + RS(-29, 29),
                v = Y + RS(-19, 19);
              for (let b = 0; b < 5; b++)
                ellipse(g, c, u + RS(-17, 17), v + RS(-12, 12), RS(2, 6), RS(2, 10), R() * pi);
            }
          }
          if (k > 0) {
            branch(X, Y, a + RS(0.18, 0.6), l * RS(0.62, 0.823), t * 0.686, k - 1);
            branch(X, Y, a - RS(0.18, 0.6), l * RS(0.61, 0.824), t * 0.699, k - 1);
            if (k > 3 && R() < 0.52) branch(X, Y, a + RS(-0.24, 0.24), l * 0.719, t * 0.66, k - 1);
          }
        }
        for (let i = -1; i <= 1; i++) branch(416, 1029, -pi / 2 + i * 0.047, 259, 31, 8);
      }),
    );
  start("香樟", 0, 1, 0, "trees");
  function tree(x, z, h, k) {
    for (let a of [0, 1.59])
      geo(
        plane,
        [k, k, k, -5],
        x,
        h * 0.5 - 0.455,
        z,
        0.813 * h,
        h,
        1,
        a,
        0,
        0,
        trees[R() > 0.5 ? 1 : 0],
        "leaf",
      );
  }
  for (let s of sides) {
    for (let i = -8; i <= 8; i++) if (Math.abs(i) >= 5) tree(i * 9.64, s * RS(40, 49), RS(12, 24), 0.52);
    for (let x of sides) {
      for (let i = 0; i < 5; i++) tree(x * RS(53, 59), i * 9 * s, RS(13, 21), 0.58);
      for (let i of [12, 27, 41]) tree(x * i, s * 12.683, RS(5, 9), 0.66);
      for (let i = 0; i < 42; i++) tree(x * (5.2 + i * 1.051), s * 12.713, RS(1.24, 2.05), 0.88);
      tree(x * 41.7, s * 32.238, 18.2, 0.32);
    }
  }
  finish();
}
mats.leaf = material(frag, { defines: { PRINT: 1 }, side: T.DoubleSide });
