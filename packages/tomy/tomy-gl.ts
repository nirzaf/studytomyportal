/** Tomy's small WebGL renderer. The logo wraps a sculpted, animated crown. */
import type { Pose } from './pose';
import { crownPaint } from './tomy-art';

const VERTEX = `
attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`;

const FRAGMENT = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 uRes;
uniform float uYaw, uLean, uBob, uSquash, uArmL, uArmR, uBlink, uWink, uMouth, uGlow, uTape;
uniform vec2 uLook, uFeet;

uniform sampler2D uPaint;

mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }
float smin(float a, float b, float k) {
  float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
  return mix(b, a, h) - k * h * (1.0 - h);
}
float sphere(vec3 p, float r) { return length(p) - r; }
float capsule(vec3 p, vec3 a, vec3 b, float ra, float rb) {
  vec3 pa = p - a, ba = b - a;
  float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  return length(pa - ba * h) - mix(ra, rb, h);
}

// Moves a point from the world into Tomy's own space.
vec3 local(vec3 p) {
  p.xy = rot(uLean * .62) * p.xy;
  p.y -= uBob * .55;
  p.y += 0.86;
  p.y /= uSquash;
  p.xz *= sqrt(uSquash);
  p.y += .015;
  p.y -= 0.86;
  p.xz = rot(-uYaw) * p.xz;
  return p;
}

// The crown is modelled in the artwork's 100-unit space. A wide dome gives
// the face one continuous surface, with smaller lobes around its outline.
float crown(vec3 p) {
  vec3 q = vec3(50. + p.x * 50., 50. - p.y * 50., p.z * 58.);
  float d = length((q - vec3(50.,36.,0.)) * vec3(.80,1.,1.)) - 27.5;
  d = smin(d, length(q - vec3(42.,21.,0.)) - 16., 2.8);
  d = smin(d, length(q - vec3(65.,22.,0.)) - 15.6, 2.6);
  d = smin(d, length(q - vec3(29.,26.,0.)) - 13.8, 3.);
  d = smin(d, length(q - vec3(77.,27.,0.)) - 12.8, 3.);
  d = smin(d, length(q - vec3(18.,36.,0.)) - 11.5, 3.);
  d = smin(d, length(q - vec3(83.,39.,0.)) - 11.8, 4.);
  d = smin(d, length(q - vec3(18.,50.,0.)) - 11., 1.8);
  d = smin(d, length(q - vec3(30.,50.,0.)) - 13.3, 2.5);
  d = smin(d, length(q - vec3(74.,51.,0.)) - 12.5, 1.9);
  return d / 58.;
}

vec3 hand(float side, float angle) {
  return vec3(side * (.14 + .45 * sin(angle)), -.36 - .27 * cos(angle), .12 + .14 * sin(angle));
}

float arm(vec3 p, float side, float angle) {
  vec3 h = hand(side,angle);
  vec3 shoulder = vec3(side * .085,-.36,0.);
  vec3 elbow = mix(shoulder,h,.51) + vec3(.05*side,.01,.02);
  float d = capsule(p,shoulder,elbow,.05,.043);
  d = smin(d,capsule(p,elbow,h,.043,.035),.05);
  return min(d,smin(sphere(p-h,.078),sphere(p-h-vec3(-side*.059,.032,.031),.038),.02));
}

// A step lifts a shoe forward; a negative step swings it back. At rest
// both shoes sit exactly where the logo puts them.
vec3 shoeAt(vec3 p, float side, float step) {
  return vec3(p.x+.035-side*.118,p.y+.785-.072*max(step,0.),p.z-.018-.07*step);
}
float shoe(vec3 p, float side, float step) {
  return (length(shoeAt(p,side,step) * vec3(.78,1.24,1.))-.093)/1.24;
}

// Distance and material: 1 crown, 2 stalk and arms, 3 shoes.
vec2 map(vec3 w) {
  vec3 p = local(w);
  float head = crown(p);
  float stalk = capsule(p, vec3(.17,-.18,0.), vec3(-.04,-.73,0.), .083,.069);
  stalk = smin(stalk,capsule(p,vec3(-.11,-.28,0.),vec3(-.06,-.72,0.),.066,.053),.035);
  float arms = min(arm(p,-1.,uArmL),arm(p,1.,uArmR));
  float body = smin(stalk,arms,.03);
  float shoes = min(shoe(p,-1.,uFeet.x),shoe(p,1.,uFeet.y));
  vec2 res = vec2(min(head,body),head < body ? 1. : 2.);
  if (shoes < res.x) res = vec2(shoes,3.);
  return res;
}

vec3 normalAt(vec3 p) {
  const vec2 k = vec2(1.0, -1.0);
  const float h = 0.002;
  return normalize(
    k.xyy * map(p + k.xyy * h).x + k.yyx * map(p + k.yyx * h).x +
    k.yxy * map(p + k.yxy * h).x + k.xxx * map(p + k.xxx * h).x);
}

float ink(float d) {
  float aa = 45. / uRes.y;
  return 1. - smoothstep(-aa,aa,d);
}

// Glazed eyes with a dark limbal ring and two catches of light. Keeping
// the eyes inset lets the eyelids close cleanly even at phone size.
vec3 face(vec3 c, vec2 q) {
  vec2 eye = vec2(abs(q.x-50.)-10.6,q.y-39.);
  vec2 blush = vec2(abs(q.x-50.)-18.3,q.y-48.);
  c = mix(c,vec3(1.,.52,.46),ink(length(blush*vec2(.60,1.))-2.2));
  float open = uBlink * (q.x>50. ? (1.-uWink) : 1.);
  vec2 e = vec2(eye.x,eye.y/max(.08,open));
  float d = length(e*vec2(1.1,1.));
  c = mix(c,vec3(.018,.07,.14),ink(d-9.5));
  c = mix(c,mix(vec3(.76,.88,.96),vec3(1.),smoothstep(-8.,-1.,e.y)),ink(d-8.5));
  float side = sign(q.x-50.);
  vec2 iris = vec2(e.x*side+.8*side,e.y-.45) - vec2(uLook.x,-uLook.y)*1.8;
  iris.x *= 1.08;
  vec3 blue = mix(vec3(.015,.07,.16),vec3(.03,.62,.79),smoothstep(0.,6.,iris.y));
  c = mix(c,blue,ink(length(iris)-6.45));
  c = mix(c,vec3(.012,.055,.12),ink(length(iris)-5.05));
  float sparkle = min(length(iris+vec2(2.,2.4))-1.9,length(iris-vec2(2.3,1.5))-.84);
  c = mix(c,vec3(1.),ink(sparkle));
  if (open < .25) {
    float arc = abs(eye.y + 1.6 - .082*eye.x*eye.x);
    c = mix(c,vec3(1.),ink(max(arc-1.32,abs(eye.x)-5.8)));
  }
  vec2 m = q - vec2(50.,50.);
  float smile = .032 * m.x*m.x;
  float top = .55 - smile*.3;
  float bottom = 5.5 + 3.4*uMouth - .106*m.x*m.x;
  float lip = max(top-m.y,m.y-bottom);
  c = mix(c,vec3(.016,.032,.085),ink(lip-.8));
  c = mix(c,vec3(1.,.34,.4),ink(max(lip+.55,length(m-vec2(.65,6.8+uMouth*2.7))-4.3)));
  c = mix(c,vec3(1.,.985,.93),ink(max(lip-.2,m.y-2.25+smile)));
  // The strip is painted in the same local head space as the lips. It
  // follows every turn and squash without drifting over the eyes or body.
  if (uTape < 1.) {
    vec2 tape = rot(-.25*uTape) * (q - vec2(50.+9.5*uTape,53.5-4.*uTape));
    float halfWidth = 9.6 * (1.-.68*uTape);
    float torn = .48 * abs(sin(tape.y*1.4));
    float paper = max(abs(tape.x)-halfWidth+torn,abs(tape.y)-4.5);
    float opacity = 1.-smoothstep(.52,1.,uTape);
    // Light-grey paper, a subtle dark edge, and a lighter curled free end.
    c = mix(c,vec3(.38,.40,.43),ink(paper-.45)*opacity);
    vec3 cream = mix(vec3(.91,.92,.93),vec3(.72,.74,.76),smoothstep(-4.,4.5,tape.y));
    cream = mix(cream,vec3(.96,.97,.98),uTape*smoothstep(halfWidth*.4,halfWidth,tape.x));
    c = mix(c,cream,ink(paper)*opacity);
  }
  return c;
}

vec3 material(vec3 p, float id, vec3 n, vec3 rd) {
  vec3 key = normalize(vec3(-.42,.8,.84));
  float light = clamp(dot(n,key),0.,1.);
  float edge = pow(1.-clamp(dot(n,-rd),0.,1.),3.);
  float shine = pow(max(0.,dot(n,normalize(key-rd))),30.);
  vec3 c = vec3(.008,.20,.31);
  if (id < 1.5) {
    vec2 q = vec2(50.+50.*p.x,50.-50.*p.y);
    c = texture2D(uPaint,q*.01).rgb;
    if (p.z > .17) c = face(c,q);
  } else if (id > 2.5 && p.y - .072*max(p.x < -.035 ? uFeet.x : uFeet.y,0.) < -.816) {
    c = vec3(1.,.43,.12);
  }
  vec3 shaded = c * (.79 + .27*light + .045*n.y);
  shaded += vec3(.06,.13,.18)*max(0.,n.y)*max(0.,n.z);
  shaded += shine*.17 + edge*vec3(.34,.35,.39);
  shaded += uGlow * vec3(.18,.08,.008) * (.3+edge);
  return shaded;
}

void main() {
  vec2 uv = (gl_FragCoord.xy * 2.0 - uRes) / uRes.y;
  vec3 ro = vec3(uv,1.25);
  vec3 rd = vec3(0.,0.,-1.);
  float t = 0., closest = 1., best = 0., id = 0.;
  for (int i = 0; i < 56; i++) {
    vec2 h = map(ro + rd*t);
    if (h.x < closest) { best = t; closest = h.x; id = h.y; }
    if (h.x < .0008 || t > 2.55) break;
    t += h.x * .88;
  }
  float alpha = 1. - smoothstep(.0008,2.0/uRes.y,closest);
  vec4 colour = vec4(0.);
  if (alpha > 0.) {
    vec3 world = ro + rd*best;
    vec3 lit = material(local(world),id,normalAt(world),rd);
    colour = vec4(lit*alpha,alpha);
  }
  gl_FragColor = colour;
}
`;

const UNIFORMS = [
  'uRes',
  'uYaw',
  'uLean',
  'uBob',
  'uSquash',
  'uArmL',
  'uArmR',
  'uBlink',
  'uWink',
  'uMouth',
  'uTape',
  'uGlow',
  'uLook',
  'uFeet',
] as const;

export interface TomyRenderer {
  draw(_pose: Pose, _tape?: number): void;
  /** True if resizing cleared the drawing buffer and it needs repainting. */
  resize(_box?: DOMRectReadOnly): boolean;
  destroy(): void;
}

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

/** Returns null when the browser can't draw Tomy in 3D. */
export function createTomyRenderer(
  canvas: HTMLCanvasElement,
): TomyRenderer | null {
  let gl: WebGLRenderingContext | null = null;
  try {
    gl = canvas.getContext('webgl', {
      alpha: true,
      premultipliedAlpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'low-power',
    });
  } catch {
    gl = null;
  }
  if (!gl) return null;
  const vertex = compile(gl, gl.VERTEX_SHADER, VERTEX);
  const fragment = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT);
  const program = gl.createProgram();
  let texture: WebGLTexture | null = null;
  let buffer: WebGLBuffer | null = null;
  let bound = false;
  const context = gl;
  const destroy = () => {
    if (bound) context.useProgram(null);
    if (texture) context.deleteTexture(texture);
    if (buffer) context.deleteBuffer(buffer);
    if (program) context.deleteProgram(program);
    if (vertex) context.deleteShader(vertex);
    if (fragment) context.deleteShader(fragment);
  };
  const fail = () => {
    destroy();
    return null;
  };
  if (!vertex || !fragment || !program) return fail();
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return fail();
  const paint = crownPaint();
  texture = gl.createTexture();
  buffer = gl.createBuffer();
  if (!paint || !texture || !buffer) return fail();
  gl.useProgram(program);
  bound = true;
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, paint);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(
    gl.TEXTURE_2D,
    gl.TEXTURE_MIN_FILTER,
    gl.LINEAR_MIPMAP_LINEAR,
  );
  gl.uniform1i(gl.getUniformLocation(program, 'uPaint'), 0);

  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 3, -1, -1, 3]),
    gl.STATIC_DRAW,
  );
  const position = gl.getAttribLocation(program, 'aPos');
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

  const at = Object.fromEntries(
    UNIFORMS.map((name) => [name, gl.getUniformLocation(program, name)]),
  ) as Record<(typeof UNIFORMS)[number], WebGLUniformLocation | null>;

  let sized = false;
  const resize = (box?: DOMRectReadOnly) => {
    const ratio = Math.min(2, Math.max(1.5, window.devicePixelRatio || 1));
    // Use the observer's measurement when available. Round CSS pixels the
    // same way as clientWidth and clientHeight on the first draw.
    const w = box ? Math.round(box.width) : canvas.clientWidth;
    const h = box ? Math.round(box.height) : canvas.clientHeight;
    const width = Math.max(1, Math.round(w * ratio));
    const height = Math.max(1, Math.round(h * ratio));
    if (sized && canvas.width === width && canvas.height === height)
      return false;
    if (canvas.width !== width) canvas.width = width;
    if (canvas.height !== height) canvas.height = height;
    context.viewport(0, 0, width, height);
    context.uniform2f(at.uRes, width, height);
    sized = true;
    return true;
  };
  context.clearColor(0, 0, 0, 0);

  return {
    resize,
    destroy,
    draw(pose, tape = 1) {
      if (context.isContextLost()) return;
      if (!sized) resize();
      context.uniform1f(at.uYaw, pose.yaw);
      context.uniform1f(at.uLean, pose.lean);
      context.uniform1f(at.uBob, pose.bob);
      context.uniform1f(at.uSquash, pose.squash);
      context.uniform1f(at.uArmL, pose.armL);
      context.uniform1f(at.uArmR, pose.armR);
      context.uniform1f(at.uBlink, pose.blink);
      context.uniform1f(at.uWink, pose.wink);
      context.uniform1f(at.uMouth, pose.mouth);
      context.uniform1f(at.uTape, tape);
      context.uniform1f(at.uGlow, pose.glow);
      context.uniform2f(at.uLook, pose.lookX, pose.lookY);
      context.uniform2f(at.uFeet, pose.footL, pose.footR);
      context.clear(context.COLOR_BUFFER_BIT);
      context.drawArrays(context.TRIANGLES, 0, 3);
    },
  };
}
