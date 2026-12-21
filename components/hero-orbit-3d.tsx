"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import * as T from "three";

const white = 0xffffff;
const names = ["Red Wine Goblet", "Rosé Coupe", "Champagne Flute", "Espresso Martini",
  "Craft Beer Mug", "Spritz Highball", "Classic Martini", "Old Fashioned Rocks", "Margarita"];
const tau = Math.PI * 2;
const charcoal = 0, wine = 1;
type Stroke = { points:T.Vector3[]; tone:number; weight:number; alpha:number; bubble:number };
type XYZ = [number,number,number];

// Each 3D centerline becomes a pair of offset edges. Expanding the edges
// after projection gives hairline accuracy without WebGL's 1px line limit.
function ribbons(paths: Stroke[], viewport:T.Vector2) {
  const geometry = new T.BufferGeometry();
  const pos:number[]=[], prev:number[]=[], next:number[]=[], pen:number[]=[], ids:number[]=[], index:number[]=[];
  for(const {points,tone,weight,alpha,bubble} of paths) {
    const last=points.length-1, loop=points[0].distanceToSquared(points[last])<1e-10;
    points.forEach((v,i) => {
      const j=pos.length/3;
      for(const edge of [-1,1]){
        pos.push(v.x,v.y,v.z);
        const a=points[i-1] ?? points[loop ? last-1 : 0];
        const b=points[i+1] ?? points[loop ? 1 : last];
        prev.push(a.x,a.y,a.z);
        next.push(b.x,b.y,b.z);
        pen.push(edge,weight,tone,alpha);
        ids.push(bubble);
      }
      if(i) index.push(j-2,j-1,j,j,j-1,j+1);
    });
  }
  for(const [name,values,size] of [
    ["position",pos,3],["prior",prev,3],["following",next,3],["pen",pen,4],["bubble",ids,1]
  ] as const) geometry.setAttribute(name,new T.Float32BufferAttribute(values,size));
  geometry.setIndex(index);
  const uniforms = {
    viewport:{value:viewport}, strength:{value:1}, thickness:{value:1}, feather:{value:.57}, seconds:{value:0}
  };
  const material = new T.ShaderMaterial({
    uniforms, transparent:true, depthWrite:false, side:T.DoubleSide,
    vertexShader:`
      uniform vec2 viewport;
      uniform float strength, thickness, feather, seconds;
      attribute vec3 prior,following;
      attribute vec4 pen;
      attribute float bubble;
      varying vec4 color;
      varying vec2 stroke;
      void main() {
        float visibility=1.;
        vec3 shift=vec3(0.);
        if (bubble>=0.) {
          float phase=fract(seconds*(.16+.012*mod(bubble,4.))+bubble*.618);
          shift.y=phase*.46;
          visibility=sin(phase*3.14159);
        }
        mat4 mvp=projectionMatrix*modelViewMatrix;
        vec4 a=mvp*vec4(prior+shift,1.);
        vec4 b=mvp*vec4(following+shift,1.);
        vec4 p=mvp*vec4(position+shift,1.);
        vec2 tangent=(b.xy/b.w-a.xy/a.w)*viewport;
        vec2 normal=vec2(-tangent.y,tangent.x)/max(length(tangent),.00001);
        float width=pen.y*thickness*(1.+.53*position.z);
        stroke=vec2(pen.x*(.5*width+feather),.5*width);
        p.xy+=normal*stroke.x*2.*p.w/viewport;
        gl_Position=p;
        vec3 pigment=mix(vec3(36.,36.,41.),vec3(185.,28.,58.),pen.z)/255.;
        vec3 muted=mix(vec3(.36,.245,.28),pigment,.43);
        color=vec4(mix(muted,pigment,strength),pen.w*(.34+.66*strength)*visibility*(1.+.67*min(0.,position.z)));
      }`,
    fragmentShader:`
      uniform float feather;
      varying vec4 color;
      varying vec2 stroke;
      void main() {
        float coverage=1.-smoothstep(stroke.y-feather,stroke.y+feather,abs(stroke.x));
        gl_FragColor=vec4(color.rgb,coverage*color.a);
      }`
  });
  material.forceSinglePass=true;
  return new T.Mesh(geometry,material);
}

function sculpture(i:number) {
  const paths: Stroke[]=[];
  const vec=(p:XYZ) => new T.Vector3(...p);
  const series=(n:number,f:(u:number)=>XYZ) =>
    Array.from({length:n+1},(_,k)=>vec(f(k/n)));
  function trace(points:T.Vector3[],tone=charcoal,weight=1,alpha=1,bubble=-1) {
    paths.push({points,tone,weight,alpha,bubble});
  }
  function curve(points:XYZ[],tone=charcoal,weight=1,alpha=1) {
    const pts = points.map(vec);
    trace(pts.length===2 ? pts : new T.CatmullRomCurve3(pts).getPoints(10*pts.length),
      tone,weight,alpha);
  }
  function ring(r:number,y:number,tone=charcoal,weight=1,alpha=1,from=0,to=tau) {
    trace(series(72,u=>{
      const a=from+u*(to-from);
      return [r*Math.cos(a),y,r*Math.sin(a)];
    }),tone,weight,alpha);
  }
  function lip(r:number,y:number) {
    ring(r,y,charcoal,1.02);
    ring(r*.985,y-.024,wine,.61,.85,.12,2.53);
  }
  function level(r:number,y:number) {
    // A translucent ribbon just below the meniscus keeps the center open.
    ring(r*.981,y-.017,wine,3.28,.092);
    ring(r,y,wine,.96);
    ring(r*.96,y-.032,wine,.57,.7,.19,2.99);
  }
  function oval(x:number,y:number,z:number,rx:number,ry:number,tilt:number,
                tone=wine,weight=1,bubble=-1) {
    trace(series(44,u=>{
      const a=rx*Math.cos(tau*u),b=ry*Math.sin(tau*u);
      return [x+a*Math.cos(tilt)-b*Math.sin(tilt),y+a*Math.sin(tilt)+b*Math.cos(tilt),z];
    }),tone,weight,1,bubble);
  }
  // The outer rails are silhouette strokes. The smaller interior arcs
  // suggest curvature without enclosing the form in a painted surface.
  function rails(profile:[number,number][],angle=0,tone=charcoal,weight=1,alpha=1) {
    for(const side of [-1,1])
      curve(profile.map(([r,y])=>[side*r*Math.cos(angle),y,r*Math.sin(angle)]),tone,weight,alpha);
  }
  function stem(y:number,r=.218,neck=.06) {
    rails([[r,-.59],[.085,-.575],[.025,-.538],[.011,-.459],[.009,y-.124],[.014,y-.054],[.033,y-.018],[neck,y]],0,charcoal,.86);
    ring(r,-.59,charcoal,.95);
    ring(r*.86,-.587,wine,.62,.94,.25,2.96);
    ring(.044,y-.022,wine,.82);
  }
  function citrus(x:number,y:number,r:number,lime=false) {
    const span=lime?Math.PI:tau, sectors=lime?5:9;
    function point(u:number,radius:number,z=0):XYZ {
      const a=span*u+(lime?-.39:.21), dx=radius*Math.cos(a);
      return [x+dx*.94,y+radius*Math.sin(a),.23+z-dx*.29];
    }
    trace(series(64,u=>point(u,r)),wine,1.12);
    trace(series(64,u=>point(u,r*.82)),wine,.65);
    trace(series(42,u=>point(.08+u*.71,r,-.036)),charcoal,.64,.86);
    if(lime)curve([point(0,r),point(1,r)],wine,.98);
    for(let j=lime?1:0;j<sectors;j++)
      curve([point(j/sectors,r*.11),point(j/sectors,r*.82)],wine,.65,.95);
  }
  switch(i) {
    case 0: {
      stem(-.097);
      const bowl:[number,number][]=[[.06,-.097],[.197,-.045],[.304,.084],[.319,.24],[.265,.562]];
      rails(bowl); lip(.265,.562);
      level(.305,.298);
      rails([[.06,-.071],[.19,-.008],[.27,.132],[.275,.293]],.41,wine,.82);
      ring(.208,-.001,wine,.65,.78,.41,2.91);
      curve([[-.184,.011,.15],[-.22,.128,.222],[-.206,.27,.211]],wine,.54,.76);
      break;
    }
    case 1: {
      stem(.081);
      rails([[.06,.081],[.256,.127],[.391,.245],[.446,.428]]);
      lip(.446,.428);level(.405,.329);
      rails([[.065,.103],[.258,.162],[.364,.321]],.43,wine,.78);
      ring(.279,.196,wine,.58,.8,.26,2.9);
      break;
    }
    case 2: {
      stem(-.175,.176,.048);
      rails([[.048,-.175],[.119,-.044],[.153,.203],[.142,.656]]);
      lip(.142,.656);level(.14,.49);
      rails([[.032,-.126],[.09,.037],[.108,.461]],.43,wine,.68,.88);
      for(let k=0;k<9;k++){
        const r=.011+.005*(k%3);
        oval(Math.sin(k*4.38)*.064,.005,.053,r,r,0,wine,.7,k);
      }
      break;
    }
    case 3: {
      stem(.13,.206,.055);
      rails([[.055,.13],[.214,.207],[.424,.511]]);
      lip(.424,.511);level(.372,.454);
      ring(.345,.41,wine,.74);
      rails([[.059,.151],[.204,.253],[.332,.408]],.5,wine,.73);
      for(const [x,y,z,rot] of [[-.139,.488,.043,.28],[.038,.49,.132,-.35],[.096,.49,-.139,.53]]){
        oval(x,y,z,.068,.04,rot,charcoal,.92);
        curve([[x-.055,y-.055*rot,z],[x,y+.008,z],[x+.055,y+.055*rot,z]],charcoal,.58);
      }
      break;
    }
    case 4: {
      rails([[.294,-.514],[.283,.395]]);
      ring(.294,-.514);ring(.286,-.453,wine,.74);lip(.283,.395);
      curve([[.28,.302,0],[.477,.274,0],[.518,.103,0],[.451,-.179,0],[.29,-.25,0]],charcoal,1.11);
      curve([[.289,.236,0],[.424,.212,0],[.445,.09,0],[.396,-.123,0],[.293,-.182,0]],charcoal,.74);
      curve([[-.283,.367,0],[-.225,.485,.01],[-.139,.48,.015],[-.035,.552,.02],
        [.098,.485,.015],[.207,.495,.01],[.283,.37,0]],charcoal,1.04);
      curve([[-.28,.309,.007],[-.17,.276,.22],[-.052,.3,.275],[.157,.276,.225],[.281,.312,0]],wine,.94);
      for (const x of [-.217,-.124,0,.124,.217]) {
        const z=Math.sqrt(.267**2-x**2);
        curve([[x,-.417,z],[x*.98,.229,z]],wine,.76);
      }
      break;
    }
    case 5: {
      rails([[.227,-.521],[.244,.494]]);
      ring(.227,-.521);ring(.223,-.456,wine,.76);lip(.244,.494);level(.226,.319);
      for (const x of [-.168,-.093,.093,.168]) {
        const z=Math.sqrt(.21**2-x**2);
        curve([[x,-.423,z],[x*1.03,.259,z]],wine,.62,.9);
      }
      curve([[.038,-.13,0],[.117,.535,-.047],[.146,.736,-.067],[.252,.799,-.065]],charcoal,.96);
      citrus(-.224,.52,.17);
      break;
    }
    case 6: {
      stem(.036,.218,.035);
      rails([[.035,.036],[.469,.53]]);
      lip(.469,.53);level(.381,.443);
      rails([[.038,.084],[.336,.426]],.49,wine,.68);
      curve([[-.14,.316,.032],[.325,.725,.064]],charcoal,.97);
      oval(.122,.554,.084,.103,.077,.64,wine,1.1);
      oval(.177,.589,.093,.029,.022,.6,wine,.72);
      break;
    }
    case 7: {
      rails([[.349,-.434],[.387,.368]]);
      lip(.387,.368);ring(.349,-.434);ring(.352,-.366,charcoal,.69);
      level(.364,.091);
      ring(.31,-.325,wine,.66,.84,.18,2.93);
      for (const x of [-.29,-.23,.23,.29]) {
        const z=Math.sqrt(.332**2-x**2);
        curve([[x,-.31,z],[x*1.05,.044,z]],wine,.63,.88);
      }
      const corners = Array.from({length:8}, (_,k)=>new T.Vector3(
        k&1 ? .131 : -.131, k&2 ? .1385 : -.1385, k&4 ? .1295 : -.1295
      ).applyEuler(new T.Euler(.21,.46,-.29,"ZYX")).add(new T.Vector3(-.121,.182,.019)));
      for(let k=0;k<8;k++) for(const axis of [1,2,4]) {
        if (!(k & axis)) trace([corners[k].clone(),corners[k|axis].clone()],charcoal,.74,.86);
      }

      for(const d of [-1,1]) trace(series(78,u=>{
        const a=6.87*u;
        return [.169+.107*Math.cos(a),.055+.429*u+.031*d,.103+.126*Math.sin(a)];
      }),wine,d===1?1.09:.69);
      curve([[.258,.453,.173],[.258,.515,.173]],wine,.73);
      curve([[.276,.024,.103],[.276,.086,.103]],wine,.72);
      break;
    }
    case 8: {
      stem(-.008,.224,.051);
      rails([[.051,-.008],[.127,.044],[.177,.189],[.312,.233],[.451,.456]]);
      lip(.451,.456);level(.392,.369);
      rails([[.06,.023],[.107,.07],[.166,.214],[.3,.268],[.355,.35]],.44,wine,.77);
      ring(.17,.217,wine,.56,.68,0,Math.PI);
      citrus(-.23,.558,.205,true);
      break;
    }
  }
  return paths;
}

function collection(scene: T.Scene) {
  const viewport = new T.Vector2();
  const shade = document.createElement("canvas");
  shade.width = shade.height = 128;
  const ctx = shade.getContext("2d")!;
  const gradient = ctx.createRadialGradient(64,64,0,64,64,64);
  gradient.addColorStop(0, "rgba(42,18,32,.34)");
  gradient.addColorStop(.32,"rgba(59,22,39,.15)");
  gradient.addColorStop(1, "rgba(59,22,39,0)");
  ctx.fillStyle = gradient;
  ctx.fillRect(0,0,128,128);
  const shadowMap = new T.CanvasTexture(shade);
  shadowMap.colorSpace = T.SRGBColorSpace;
  const hit = new T.SphereGeometry(1,20,14);
  const invisible = new T.MeshBasicMaterial({ visible:false });
  const drinks = names.map((name,i) => {
    const root = new T.Group(), body = new T.Group();
    const proxy = new T.Mesh(hit,invisible);
    const shadow = new T.Sprite(new T.SpriteMaterial({map:shadowMap,depthWrite:false}));
    const halo = new T.Sprite(new T.SpriteMaterial({map:shadowMap,depthWrite:false}));
    halo.renderOrder = -2;
    shadow.renderOrder = -1;
    root.add(body,shadow,halo,proxy);
    scene.add(root);
    const paths = sculpture(i);
    const outline = paths.flatMap(path => path.bubble<0 ? path.points : []);
    const bounds = new T.Box3().setFromPoints(outline);
    const center = bounds.getCenter(new T.Vector3());
    for (const path of paths) for (const point of path.points) point.sub(center);
    bounds.translate(center.negate());
    // Include both endpoints of the bubble rise in the fit, at all phases.
    for (const path of paths) if (path.bubble >= 0) {
      for (const v of path.points) outline.push(v, v.clone().setY(v.y+.46));
    }
    const drawing = ribbons(paths,viewport);
    body.add(drawing);
    const extent = {cx:0,cy:0,centerDepth:1,up:0,down:0,left:0,right:0,fit:1};
    return {name,root,body,proxy,shadow,halo,bounds,focus:1,paths,drawing,outline,extent,hover:0};
  });
  return {drinks,shadowMap,viewport};
}

// Screen anchors keep the center open. The third coordinate is signed
// camera depth, with positive values in front of the typography plane.
function orbit(points: number[][]) {
  return new T.CatmullRomCurve3(points.map(p => new T.Vector3(...p)),true,"catmullrom",.48);
}
const wide = orbit([
  [.111,.444,.12],[.205,.211,-.52],[.389,.138,-.99],
  [.615,.142,-.96],[.79,.206,-.54],[.889,.444,.12],
  [.751,.784,.74],[.5,.81,1],[.249,.784,.74]
]);
const narrow = orbit([
  [.162,.309,-.12],[.219,.144,-.74],[.5,.107,-1],
  [.787,.144,-.73],[.829,.309,-.12],[.836,.663,.32],
  [.661,.844,.93],[.339,.844,.94],[.164,.663,.33]
]);

function mount(host: HTMLElement, canvas: HTMLCanvasElement, label: HTMLElement) {
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: true, powerPreference: "low-power" });
  const renderer = gl ? new T.WebGLRenderer({ canvas, context: gl, alpha: true }) : null;
  const scene = new T.Scene();
  scene.background = new T.Color(white);
  // Identical paths and camera projection on devices without WebGL 2.
  const ctx = !renderer ? canvas.getContext("2d") : null;
  const camera = new T.PerspectiveCamera(11, 1, 1, 10000);
  const { drinks, shadowMap, viewport } = collection(scene);
  const proxies = drinks.map(d => d.proxy);
  const ray = new T.Raycaster(), mouse = new T.Vector2(), drift = new T.Vector2();
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  // Measure the actual typography, including any host font overrides.
  const protectedAreas: T.Box2[] = [];
  const anchor = new T.Vector3();
  const projected2D = new T.Vector2(), projected = new T.Vector3();
  let w = 0, h = 0, safeTop = 0, distance = 0, unit = 0, angle = 0, speed = 1, time = 0, active = -1;
  let inside = false, x = 0, y = 0, visible = true, frame = 0, last = 0, lost = false;
  const clamp = T.MathUtils.clamp;
  const damp = (k: number, dt: number) => 1 - Math.exp(-k * dt);

  function schedule() {
    if (!frame && visible && !lost && !document.hidden) frame = requestAnimationFrame(draw);
  }
  function resize() {
    w = host.clientWidth; h = host.clientHeight;
    if (!w || !h) return;
    safeTop = parseFloat(getComputedStyle(host).getPropertyValue("--pt-safe"));
    const hostRect = host.getBoundingClientRect();
    protectedAreas.length = 0;
    for (const node of Array.from(host.querySelectorAll(".pt-title > *"))) {
      const r = node.getBoundingClientRect();
      const halfWidth = node.clientWidth / 2;
      protectedAreas.push(new T.Box2(
        new T.Vector2(-halfWidth, r.top - hostRect.top - h/2),
        new T.Vector2(halfWidth, r.bottom - hostRect.top - h/2)
      ));
    }
    distance = h / (2 * Math.tan(camera.fov * Math.PI / 360));
    camera.position.z = distance;
    camera.far = distance * 4;
    camera.near = distance*.35;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    unit = .82 * Math.min(w < 700 ? w * .226 : w * .126, h * (w < 700 ? .105 : .2));
    viewport.set(w,h);
    const ratio = Math.min(Math.max(1.6, devicePixelRatio), 2, Math.sqrt(3200000 / (w * h)));
    if (renderer) {
      renderer.setPixelRatio(ratio);
      renderer.setSize(w, h, false);
    } else if (ctx) {
      canvas.width = Math.round(w * ratio);
      canvas.height = Math.round(h * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.imageSmoothingQuality = "high";
    }
    schedule();
  }
  function draw(now: number) {
    frame = 0;
    if (!w || !h || lost || !visible || document.hidden) return;
    const dt = last ? Math.min(.064, (now - last) / 1000) : 0;
    last = now;
    const still = reduced.matches;
    const rect = inside ? host.getBoundingClientRect() : null;
    if (rect) {
      mouse.set(2 * (x - rect.left) / w - 1, 1 - 2 * (y - rect.top) / h);
      inside = Math.abs(mouse.x) <= 1 && Math.abs(mouse.y) <= 1;
    }
    if (!inside) mouse.set(0, 0);
    if (still) drift.set(0, 0);
    else drift.lerp(mouse, damp(5, dt));
    if (!still) {
      speed += ((active < 0 ? 1 : 0) - speed) * damp(11, dt);
      angle = (angle + dt * .057 * T.MathUtils.smoothstep(time, .6, 3.6) * speed) % tau;
      time += dt;
    }
    const portrait = w < 700;
    drinks.forEach((drink, i) => {
      const {root,proxy,hover} = drink;
      const phase = i / drinks.length + angle / tau;
      // Ease through the distance and pick up speed on the near sweep.
      const t = (phase - .12 * Math.sin(tau*(phase-(portrait ? 2 : 2.5)/9)) / tau + 1) % 1;
      const p = (portrait ? narrow : wide).getPoint(t,anchor);
      const front = T.MathUtils.smoothstep(p.z,-1,.85);
      drink.focus = T.MathUtils.lerp(T.MathUtils.smoothstep(p.z,-.92,.22),1,hover);
      const z = distance*(p.z*.264 + hover*.027);
      const q = 1-z/distance;
      const side = portrait ? 1-T.MathUtils.smoothstep(Math.abs(p.y-.49),.065,.18) : 0;
      const x = T.MathUtils.lerp(p.x,p.x<.5 ? .078 : .922,side);
      const parallax = unit*.032*p.z*(.25+.75*front);
      const lift = unit*.055*front*Math.sin(tau*t*2);
      root.position.set(((x-.5)*w+drift.x*parallax)*q,
        (h/2-safeTop-p.y*(h-safeTop)+drift.y*parallax+lift)*q,z);
      root.scale.setScalar(unit*(1-.54*side)*(1-(portrait ? .052 : .13)*(1-front)));
      proxy.scale.set(.61,.8,.56);
    });
    scene.updateMatrixWorld();
    let selected = -1;
    if (inside && !protectedAreas.some(area => area.containsPoint(projected2D.set(mouse.x * w/2, -mouse.y * h/2)))) {
      ray.setFromCamera(mouse, camera);
      // Keep ownership inside a wider exit radius. The proxy is a sibling
      // of the lifted mesh, so hover can never move its own target.
      if (active >= 0) {
        const p = proxies[active];
        p.scale.set(.84,1.06,.74);
        p.updateMatrixWorld();
        if (ray.intersectObject(p, false).length) selected = active;
      }
      if (selected < 0) {
        const first = ray.intersectObjects(proxies, false)[0];
        if (first) selected = proxies.indexOf(first.object as typeof proxies[number]);
      }
    }
    if (active !== selected) {
      active = selected;
      label.hidden = active < 0;
      if (active >= 0) label.textContent = drinks[active].name;
    }
    ctx?.clearRect(0, 0, w, h);
    drinks.forEach((drink, i) => {
      const { root, body, shadow, halo, focus } = drink;
      drink.hover += ((active === i && !still ? 1 : 0) - drink.hover) * (still ? 1 : damp(9, dt));
      const t = drink.hover;
      body.position.set(0, .078 * t, 0);
      // Keep the rim visible even above the optical axis.
      const pitch = Math.atan2(root.position.y, distance - root.position.z);
      const lean = [.122,-.13,.12,-.1,.113,-.137,.12,-.095,-.138][i];
      body.rotation.set(.30 + pitch + drift.y*.038,
        Math.atan2(-root.position.x,distance-root.position.z)+.129*Math.sin(i*2.16+angle)+drift.x*.1,
        lean*(.75+.4*focus+.65*t)+(.018+.055*focus)*Math.sin(i+angle*2));
      body.scale.setScalar(1+.09*t);
      const haze = 1 - focus;
      shadow.scale.set(.82+haze*.34,.105+haze*.18,1);
      shadow.material.opacity = (.4+haze*.14)*(1-.5*t);
      halo.scale.set(1.42*haze,1.68*haze,1);
      halo.position.y = body.position.y;
      halo.material.opacity = .26*haze;
      halo.visible = haze > 0;
      const feather = .57 + haze*(portrait ? 1.42 : 2.35);
      drink.drawing.material.uniforms.feather.value = feather;
      // Fit using the actual support vertices instead of the corners of a
      // rotated box. This leaves room for wide rims and slanted garnishes.
      body.updateWorldMatrix(true,false);
      projected.setFromMatrixPosition(body.matrixWorld);
      const centerDepth = 1 - projected.z / distance;
      const cx = projected.x / centerDepth, cy = -projected.y / centerDepth;
      let left = 0, right = 0, up = 0, down = 0;
      const M = body.matrixWorld.elements;
      for (const v of drink.outline) {
        const x = v.x*M[0]+v.y*M[4]+v.z*M[8];
        const y = v.x*M[1]+v.y*M[5]+v.z*M[9];
        const z = v.x*M[2]+v.y*M[6]+v.z*M[10];
        const q = centerDepth - Math.max(0,z/distance);
        const dx = (x + cx*z/distance)/q, dy = (y - cy*z/distance)/q;
        left = Math.max(left,-dx); right = Math.max(right,dx);
        up = Math.max(up,dy); down = Math.max(down,-dy);
      }
      // Both sprites are camera-facing. Fit their entire quads along
      // with the centerlines, then reserve screen pixels for the pen.
      const size = root.scale.x / centerDepth;
      shadow.position.y = -(down / size + .024 + .083*t);
      const halfSpan = size*Math.max(shadow.scale.x,halo.scale.x)/2;
      left = Math.max(left,halfSpan); right = Math.max(right,halfSpan);
      up = Math.max(up,size*halo.scale.y/2);
      down = Math.max(size*(shadow.scale.y/2-shadow.position.y),size*halo.scale.y/2);
      const ink = feather + 2.1 * Math.min(2.55,.63+size*.006+.26*focus+.14*t) + 1;
      const pad = ink + (portrait ? 5 : 18);
      const edge = ink + (portrait ? 6 : 24);
      let fit = Math.min(1, (w/2+cx-edge)/left, (w/2-cx-edge)/right,
        (h/2+cy-safeTop-ink)/up, (h/2-cy-edge)/down);
      for(const area of protectedAreas) {
        const sx = Math.max((cx-area.max.x-pad)/left, (area.min.x-cx-pad)/right);
        const sy = Math.max((cy-area.max.y-pad)/up, (area.min.y-cy-pad)/down);
        fit = Math.min(fit,Math.max(sx,sy));
      }
      Object.assign(drink.extent,{cx,cy,centerDepth,left,right,up,down,fit:clamp(fit,.1,1)});
    });

    // Adjacent drinks share the available space at the two bends.
    const gap = portrait ? 7 : 16;
    for(let i=0;i<drinks.length;i++) {
      const a=drinks[i].extent, b=drinks[(i+1)%drinks.length].extent;
      const dx=b.cx-a.cx,dy=b.cy-a.cy;
      const sx=(Math.abs(dx)-gap)/(dx>0 ? a.right*a.fit+b.left*b.fit : a.left*a.fit+b.right*b.fit);
      const sy=(Math.abs(dy)-gap)/(dy>0 ? a.down*a.fit+b.up*b.fit : a.up*a.fit+b.down*b.fit);
      const k=clamp(Math.max(sx,sy),.1,1);
      a.fit*=k; b.fit*=k;
    }
    drinks.forEach((drink,i) => {
      const {root,body,shadow,halo,bounds,drawing,paths,hover:t}=drink;
      const {cx,cy,centerDepth,left,right,fit}=drink.extent;
      body.scale.multiplyScalar(fit);
      shadow.scale.multiplyScalar(fit);
      shadow.position.y = body.position.y + shadow.position.y*fit;
      halo.scale.multiplyScalar(fit);
      const px = w/2 + cx, py = h/2 + cy;
      const size = root.scale.x / centerDepth;
      const strength = drink.focus;
      const thickness = Math.min(2.55,.63+size*fit*.006+.26*strength+.14*t);
      const uniforms = drawing.material.uniforms;
      uniforms.strength.value=strength;
      uniforms.thickness.value=thickness;
      uniforms.seconds.value=time;
      if(ctx) {
        ctx.save();
        for (const sprite of [halo,shadow]) if (sprite.visible) {
          const sw=size*sprite.scale.x,sh=size*sprite.scale.y;
          ctx.globalAlpha=sprite.material.opacity;
          ctx.drawImage(shadowMap.image,px-sw/2,py+size*(body.position.y-sprite.position.y)-sh/2,sw,sh);
        }
        ctx.lineJoin="round";
        body.updateWorldMatrix(true,false);
        for(const line of paths) {
          const id=line.bubble;
          const phase=id<0 ? 0 : (time*(.16+.012*(id%4))+id*.618)%1;
          ctx.beginPath();
          for (const pt of line.points) {
            projected.copy(pt);
            projected.y+=phase*.46;
            projected.applyMatrix4(body.matrixWorld).project(camera);
            ctx.lineTo((1+projected.x)*w/2,(1-projected.y)*h/2);
          }
          ctx.strokeStyle=line.tone===wine ? "#b91c3a" : "#242429";
          ctx.lineWidth=line.weight*thickness+(1-strength)*.65;
          ctx.filter=strength===1 ? "none" : `blur(${(1-strength)*.95}px)`;
          ctx.globalAlpha=line.alpha*(.38+.62*strength)*(id<0 ? 1 : Math.sin(phase*Math.PI));
          ctx.stroke();
        }
        ctx.restore();
      }
      if (active === i && rect) {
        const lw = label.offsetWidth, lh = label.offsetHeight;
        const offset = size * body.scale.x;
        const beside = Math.max(left,right) * fit + 16;
        const positions = [
          [px + beside, py-lh/2], [px - beside - lw, py-lh/2],
          [px-lw/2, py + offset * (-bounds.min.y + .12) + 6],
          [px-lw/2, py - offset * (bounds.max.y + .10) - lh - 6]
        ];
        const lo = Math.max(8, 8 - rect.left), hi = Math.min(w,innerWidth-rect.left)-lw-8;
        const top = Math.max(safeTop, safeTop - rect.top), bottom = Math.min(h,innerHeight-rect.top)-lh-8;
        const [lx,ly] = positions.find(([x,y]) =>
          x >= lo && x <= hi && y >= top && y <= bottom &&
          drinks.every((other,j) => {
            if (i===j) return true;
            const b=other.extent;
            return x+lw+4 < w/2+b.cx-b.left*b.fit || x-4 > w/2+b.cx+b.right*b.fit ||
              y+lh+4 < h/2+b.cy-b.up*b.fit || y-4 > h/2+b.cy+b.down*b.fit;
          }) &&
          protectedAreas.every(r => x+lw < w/2+r.min.x || x > w/2+r.max.x ||
            y+lh < h/2+r.min.y || y > h/2+r.max.y)
        ) ?? [clamp(px-lw/2,lo,hi),clamp(cy < 0 ? top : bottom,top,bottom)];
        label.style.transform = `translate3d(${lx}px,${ly}px,0)`;
      }
    });
    renderer?.render(scene, camera);
    if (!still) schedule();
  }
  function move(e: PointerEvent) {
    if (e.pointerType === "touch") return;
    x = e.clientX; y = e.clientY; inside = true; schedule();
  }
  function leave() { inside = false; schedule(); }
  function pause() { last = 0; schedule(); }
  function contextLost(e: Event) { e.preventDefault(); lost = true; label.hidden = true; active = -1; leave(); }
  function restore() {
    lost = false;
    resize();
  }
  const observerSize = new ResizeObserver(resize);
  observerSize.observe(host);
  host.querySelectorAll(".pt-title > *").forEach(node => observerSize.observe(node));
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (!visible) leave();
    pause();
  });
  observer.observe(host);
  const events = new AbortController();
  const opts = { signal: events.signal, passive: true };
  host.addEventListener("pointermove", move, opts);
  host.addEventListener("pointerleave", leave, opts);
  host.addEventListener("pointercancel", leave, opts);
  window.addEventListener("blur", leave, opts);
  window.addEventListener("scroll", () => { if (inside) schedule(); }, opts);
  document.addEventListener("visibilitychange", pause, opts);
  reduced.addEventListener("change", pause, opts);
  canvas.addEventListener("webglcontextlost", contextLost, opts);
  canvas.addEventListener("webglcontextrestored", restore, opts);
  resize();
  return () => {
    cancelAnimationFrame(frame);
    events.abort(); observer.disconnect(); observerSize.disconnect();
    const geometries = new Set<T.BufferGeometry>(), materials = new Set<T.Material>();
    scene.traverse(obj => {
      if (obj instanceof T.Mesh || obj instanceof T.Sprite) {
        if (obj instanceof T.Mesh) geometries.add(obj.geometry);
        for (const m of [obj.material].flat()) materials.add(m);
      }
    });
    geometries.forEach(g => g.dispose());
    materials.forEach(m => m.dispose());

    shadowMap.dispose(); renderer?.dispose();
  };
}

export default function HeroOrbit3D({ className = "", planHref = "#book" }: {
  className?: string; planHref?: string;
}) {
  const host = useRef<HTMLElement>(null), canvas = useRef<HTMLCanvasElement>(null);
  const label = useRef<HTMLSpanElement>(null);
  useEffect(() => mount(host.current!, canvas.current!, label.current!), []);
  return <section ref={host} className={`pt-orbit lockup w-full ${className}`} aria-label="PartyTenders" data-world="night">
    <style>{heroCSS}</style>
    <canvas aria-hidden="true" ref={canvas} />
    <div className="pt-title">
      <p className="pt-location">New York · New Jersey · Florida</p>
      <h1 aria-label="PARTYTENDERS">
        <svg aria-hidden="true" viewBox="0 -83 952 92" fill="currentColor">
          {letters.map((d, i) => <path key={i} d={d} style={{ "--dx": (i - 5.5) * 4 + "px" } as CSSProperties} />)}
        </svg>
      </h1>
      <div className="pt-rule"><i /></div>
      <p className="pt-tagline">Your party. We tend.</p>
      <a href={planHref}>Plan your party
        <span><LineIcon icon="arrow" /></span>
      </a>
    </div>
    <span className="pt-caption" ref={label} hidden aria-hidden="true" />
  </section>;
}

const paths = {
  arrow: "M3 12h17m-7-7 7 7-7 7",
  shield: "M12 2 21 6v5c0 5-5 9-9 11-4-2-9-6-9-11V6z M8 11l3 3 5-5",
  coupe: "M2 5h20L12 15z M12 15v6m-5 0h10 M6 9h12 M15 9l5-7",
  cloche: "M1 17h22M4 20h16M3 17a9 9 0 0 1 18 0 M12 8V4 M10 4h4"
};
export function LineIcon({ icon }: { icon: keyof typeof paths }) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" width="24" height="24"
    fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="miter">
    <path d={paths[icon]} />
  </svg>;
}

function Pillars() {
  return <ul className="pt-pillars">
    <li><LineIcon icon="shield" />Fully insured</li>
    <li><LineIcon icon="coupe" />Bartenders</li>
    <li><LineIcon icon="cloche" />Wait staff</li>
  </ul>;
}

// Use directly after the hero. The arch is part of the section background,
// so children never move with the opening or become clipped by its mask.
export function ServiceThreshold({ children }: { children?: ReactNode }) {
  const node = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = node.current!;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let id = 0;
    function paint() {
      id = 0;
      const top = el.getBoundingClientRect().top;
      const u = reduced.matches ? 1 : T.MathUtils.clamp((innerHeight - top) / (.92 * innerHeight), 0, 1);
      const p = u * u * (3 - 2 * u);
      el.style.setProperty("--span", `${52 + p * 76}%`);
      el.style.setProperty("--arch", `${(1 - p) * 93}svh`);
      el.style.setProperty("--line", String(1 - T.MathUtils.smoothstep(u, .58, .98)));
      el.style.setProperty("--reveal", String(T.MathUtils.smoothstep(u, .2, .56)));
    }
    function request() { if (!id) id = requestAnimationFrame(paint); }
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", request);
    reduced.addEventListener("change", request);
    paint();
    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener("scroll", request);
      window.removeEventListener("resize", request);
      reduced.removeEventListener("change", request);
    };
  }, []);
  return <section id="offer" className="pt-service" ref={node} data-world="cream">
    <style>{serviceCSS}</style>
    <div className="pt-vault" aria-hidden="true"><b /></div>
    <h2><span>THE</span> <em>SERVICE</em></h2>
    {children ?? <Pillars />}
  </section>;
}

const heroCSS = `
.pt-orbit{position:relative;isolation:isolate;display:grid;place-items:center;
 width:100%;height:var(--pt-height,100svh);min-height:360px;background:#fff;
 color:#b91c3a;container-type:inline-size;--pt-safe:84px}
@media(max-width:699px){.pt-orbit{--pt-safe:76px}}
.pt-orbit canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.pt-title{position:relative;top:calc(var(--pt-safe) / 2);text-align:center;pointer-events:none;width:min(54cqw,88svh)}
.pt-location{margin:0 0 8px;color:rgba(185,28,58,.88);
 font:600 clamp(10px,.68cqw,11px)/1 Arial,sans-serif;letter-spacing:.28em;text-indent:.28em;
 text-transform:uppercase;white-space:nowrap}
.pt-title h1{margin:0;line-height:1;color:inherit;clip-path:inset(0 -5%)}
.pt-title h1 svg{display:block;width:100%;overflow:visible}
.pt-title i{display:block;background:#b91c3a;transform:rotate(45deg)}
.pt-rule{display:flex;align-items:center;justify-content:center;margin:min(1.35cqw,2.25svh) auto min(1.3cqw,2svh);width:32%}
.pt-rule i{width:min(.74cqw,11px);height:min(.74cqw,11px);margin:0 .84cqw}
.pt-rule:before,.pt-rule:after{content:"";height:1px;flex:1;background:currentColor}
.pt-tagline{width:fit-content;margin:0 auto min(1.85cqw,3svh);color:#242429;
 font:italic clamp(22px,2.1cqw,38px)/1.15 var(--pt-display,"Times New Roman",serif)}
.pt-title a{display:inline-flex;align-items:center;gap:23px;padding:0 16px 0 28px;min-height:54px;
 font:600 clamp(11px,.86cqw,15px)/1 Arial,sans-serif;letter-spacing:.17em;text-transform:uppercase;
 background:#b91c3a;color:white;text-decoration:none;pointer-events:auto;transition:background .3s}
.pt-title a span{display:grid;place-items:center;width:28px;height:28px;background:#fce8ec;color:#b91c3a}
.pt-title a:hover,.pt-title a:focus-visible{background:#242429}
.pt-caption{position:absolute;pointer-events:none;top:0;left:0;max-width:calc(100% - 16px);
 background:#fff;color:#b91c3a;padding:6px 14px;font:italic 19px Georgia,serif;
 border-bottom:1px solid currentColor;white-space:nowrap}
@container (max-width:699px){
 .pt-title{width:70cqw}
 .pt-location{margin-bottom:6px;font-size:10px;letter-spacing:.22em;text-indent:.22em}
 .pt-rule{width:40%;margin:4cqw auto 3.5cqw}
 .pt-tagline{margin-bottom:5cqw}
 .pt-rule i{width:1.5cqw;height:1.5cqw;margin:0 2cqw}
 .pt-title a{min-height:46px;font-size:10.5px;gap:16px;padding:0 12px 0 20px}
 .pt-title a span{width:24px;height:24px}
}
@media(prefers-reduced-motion:no-preference){
 .pt-title h1 path{animation:pt-set 1.25s cubic-bezier(.16,1,.3,1) backwards}
 .pt-rule{animation:pt-rule .85s .48s cubic-bezier(.2,.8,.2,1) both}
 @keyframes pt-set{from{transform:translate(var(--dx),92px)}}
 @keyframes pt-rule{from{transform:scaleX(0)}}
 .pt-title a svg{transition:transform .35s}
 .pt-title a:hover svg{transform:translateX(2px)}
}`;

const serviceCSS = `
.pt-service{min-height:100svh;box-sizing:border-box;position:relative;isolation:isolate;color:#242429;
 padding:clamp(96px,15svh,220px) 6% 10vh;display:flow-root;background:#fff;overflow:clip}
.pt-vault{position:absolute;inset:0;z-index:-1;overflow:hidden;pointer-events:none}
.pt-vault:before,.pt-vault:after,.pt-vault b{content:"";position:absolute;
 top:0;bottom:0;left:50%;transform:translateX(-50%);width:var(--span,154%);background:#fce8ec;
 border-radius:50% 50% 0 0 / var(--arch,0) var(--arch,0) 0 0}
.pt-vault:after,.pt-vault b{background:none;border:1px solid #b91c3a;border-bottom:none;
 opacity:calc(var(--line,0) * .54)}
.pt-vault b{top:10px;width:calc(var(--span,154%) - 20px);opacity:calc(var(--line,0) * .27)}
.pt-service h2{font-family:var(--pt-display,"Times New Roman",serif);margin:0 0 .56em;text-align:center;font-size:clamp(39px,7.5vw,142px);
 font-weight:400;line-height:1.1;letter-spacing:-.035em;overflow:hidden}
.pt-service h2 em{color:#b91c3a}
.pt-pillars{list-style:none;display:grid;grid-template-columns:repeat(3,1fr);margin:0 auto;
 max-width:1040px;padding:2.4rem 0;border-block:1px solid #b91c3a4d;text-align:center}
.pt-pillars li{display:flex;align-items:center;justify-content:center;flex-direction:column;
 gap:20px;padding:10px 0;font:600 clamp(12px,.96vw,16px)/1.4 Arial,sans-serif;
 text-transform:uppercase;letter-spacing:.19em}
.pt-pillars li+li{border-left:1px solid #b91c3a4d}
.pt-pillars svg{color:#b91c3a;width:20px;height:20px}
.pt-pillars path{vector-effect:non-scaling-stroke;stroke-width:1.25}
@media(max-width:699px){
 .pt-pillars{display:block;padding:0;max-width:310px}
 .pt-pillars li{flex-direction:row;justify-content:flex-start;padding:24px 12%;gap:28px}
 .pt-pillars li+li{border:0;border-top:1px solid #b91c3a4d}
 .pt-service h2{margin-bottom:36px}
}
@media(prefers-reduced-motion:no-preference){
 .pt-service h2 span,.pt-service h2 em{display:inline-block;
 transform:translateY(calc((1 - var(--reveal,1)) * 105%))}
 .pt-service h2 em{transform:translateY(calc((1 - var(--reveal,1)) * 145%))}
}`;

// Federo outlines from the official PartyTenders editorial wordmark.
const letters = ['M19.87 -19.09V0.0H9.18V-72.61H27.34Q35.01 -72.61 40.48 -71.31Q45.95 -70.02 49.66 -67.87Q53.37 -65.72 55.62 -62.92Q57.86 -60.11 59.03 -57.1Q60.21 -54.1 60.57 -51.1Q60.94 -48.1 60.94 -45.51Q60.94 -42.97 60.52 -40.01Q60.11 -37.06 58.86 -34.13Q57.62 -31.2 55.35 -28.49Q53.08 -25.78 49.34 -23.68Q45.61 -21.58 40.21 -20.34Q34.81 -19.09 27.34 -19.09ZM19.87 -67.82V-23.88H25.88Q31.3 -23.88 35.69 -25.1Q40.09 -26.32 43.19 -29.0Q46.29 -31.69 47.95 -35.86Q49.61 -40.04 49.61 -46.0Q49.61 -50.54 48.75 -53.93Q47.9 -57.32 46.34 -59.74Q44.78 -62.16 42.6 -63.72Q40.43 -65.28 37.82 -66.21Q35.21 -67.14 32.23 -67.48Q29.25 -67.82 26.07 -67.82Z', 'M145.59 0.0H134.31L130.3 -9.42H90.61L86.7 0.0H80.79L107.4 -63.28L103.5 -72.61H114.92ZM92.61 -14.21H128.3L110.28 -56.4Z', 'M197.57 -72.61Q203.77 -72.61 208.29 -71.51Q212.8 -70.41 215.95 -68.6Q219.1 -66.8 221.03 -64.45Q222.96 -62.11 224.01 -59.62Q225.06 -57.13 225.42 -54.66Q225.79 -52.2 225.79 -50.1Q225.79 -47.41 224.94 -44.09Q224.08 -40.77 221.86 -37.65Q219.64 -34.52 215.78 -32.01Q211.92 -29.49 205.97 -28.42L226.96 0.0H213.88L193.37 -27.69H185.46V0.0H174.77V-72.61ZM185.46 -67.82V-32.52H191.56Q196.79 -32.52 201.01 -33.47Q205.23 -34.42 208.24 -36.55Q211.24 -38.67 212.85 -42.07Q214.46 -45.46 214.46 -50.29Q214.46 -55.76 212.51 -59.2Q210.56 -62.65 207.36 -64.55Q204.16 -66.46 200.06 -67.14Q195.96 -67.82 191.66 -67.82Z', 'M297.89 -72.61V-67.82H280.31V0.0H269.62V-67.82H251.89V-72.61Z', 'M343.13 -33.01 320.04 -72.61H332.54L350.65 -39.89L367.65 -72.61H373.55L353.44 -33.59V0.0H343.13Z', 'M442.53 -72.61V-67.82H424.95V0.0H414.26V-67.82H396.53V-72.61Z', 'M518.44 -72.61V-67.82H484.7V-45.8H517.41V-41.02H484.7V-4.79H518.44V0.0H474.0V-72.61Z', 'M607.19 0.0H598.98L558.75 -56.4V0.0H553.77V-63.38L547.28 -72.61H560.36L602.16 -13.92V-72.61H607.19Z', 'M697.21 -36.18Q697.21 -42.82 695.69 -47.75Q694.18 -52.69 691.59 -56.2Q689.0 -59.72 685.54 -61.99Q682.07 -64.26 678.21 -65.55Q674.36 -66.85 670.28 -67.33Q666.2 -67.82 662.34 -67.82H656.24V-4.79H662.34Q666.2 -4.79 670.28 -5.27Q674.36 -5.76 678.21 -7.06Q682.07 -8.35 685.54 -10.6Q689.0 -12.84 691.59 -16.33Q694.18 -19.82 695.69 -24.71Q697.21 -29.59 697.21 -36.18ZM708.54 -36.38Q708.54 -28.76 705.83 -22.14Q703.12 -15.53 697.79 -10.6Q692.47 -5.66 684.58 -2.83Q676.7 0.0 666.35 0.0H645.55V-72.61H666.35Q676.7 -72.61 684.58 -69.78Q692.47 -66.94 697.79 -62.04Q703.12 -57.13 705.83 -50.51Q708.54 -43.9 708.54 -36.38Z', 'M786.64 -72.61V-67.82H752.9V-45.8H785.62V-41.02H752.9V-4.79H786.64V0.0H742.21V-72.61Z', 'M844.09 -72.61Q850.29 -72.61 854.81 -71.51Q859.33 -70.41 862.48 -68.6Q865.62 -66.8 867.55 -64.45Q869.48 -62.11 870.53 -59.62Q871.58 -57.13 871.95 -54.66Q872.31 -52.2 872.31 -50.1Q872.31 -47.41 871.46 -44.09Q870.61 -40.77 868.38 -37.65Q866.16 -34.52 862.3 -32.01Q858.45 -29.49 852.49 -28.42L873.49 0.0H860.4L839.89 -27.69H831.98V0.0H821.29V-72.61ZM831.98 -67.82V-32.52H838.09Q843.31 -32.52 847.53 -33.47Q851.76 -34.42 854.76 -36.55Q857.76 -38.67 859.38 -42.07Q860.99 -45.46 860.99 -50.29Q860.99 -55.76 859.03 -59.2Q857.08 -62.65 853.88 -64.55Q850.68 -66.46 846.58 -67.14Q842.48 -67.82 838.18 -67.82Z', 'M921.32 -74.12Q924.54 -74.12 926.96 -73.83Q929.38 -73.54 931.5 -73.02Q933.62 -72.51 935.72 -71.83Q937.82 -71.14 940.41 -70.31L940.21 -65.19Q938.36 -65.82 936.46 -66.41Q934.55 -66.99 932.48 -67.43Q930.4 -67.87 928.06 -68.14Q925.71 -68.41 923.03 -68.41Q921.81 -68.41 920.2 -68.02Q918.58 -67.63 917.12 -66.7Q915.65 -65.77 914.63 -64.26Q913.6 -62.74 913.6 -60.5Q913.6 -58.4 915.26 -55.59Q916.92 -52.78 920.83 -48.58L929.42 -39.31Q932.26 -36.38 934.87 -33.52Q937.48 -30.66 939.43 -27.91Q941.39 -25.15 942.56 -22.44Q943.73 -19.73 943.73 -17.09Q943.73 -11.96 941.85 -8.37Q939.97 -4.79 936.97 -2.56Q933.96 -0.34 930.16 0.68Q926.35 1.71 922.54 1.71Q919.22 1.71 916.34 1.34Q913.46 0.98 910.84 0.27Q908.23 -0.44 905.84 -1.49Q903.45 -2.54 901.1 -3.91L901.74 -9.18Q903.64 -8.3 905.64 -7.4Q907.65 -6.49 909.72 -5.79Q911.8 -5.08 913.95 -4.64Q916.09 -4.2 918.24 -4.2Q925.42 -4.2 929.08 -7.15Q932.74 -10.11 932.74 -15.72Q932.74 -17.43 931.99 -19.19Q931.23 -20.95 929.91 -22.83Q928.59 -24.71 926.81 -26.71Q925.03 -28.71 923.03 -30.91L914.34 -40.38Q911.02 -44.43 908.77 -47.31Q906.52 -50.2 905.18 -52.44Q903.84 -54.69 903.28 -56.57Q902.71 -58.45 902.71 -60.5Q902.71 -64.45 904.33 -67.07Q905.94 -69.68 908.57 -71.24Q911.21 -72.8 914.53 -73.46Q917.85 -74.12 921.32 -74.12Z'];
