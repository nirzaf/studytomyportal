// A small WebGL2 renderer for one thing: thousands of lit, bevelled blocks that
// cast soft shadows on a see-through floor, so the page colour shows behind them.

export type Vec3 = [number, number, number]

/** Floats per block: position 3, size 3, rotation 4, colour 3. */
export const STRIDE = 13

const LIGHT: Vec3 = normalize([-0.5, 1.1, 0.85])
const LIGHT_REACH = 11

export interface Camera {
  eye: Vec3
  right: Vec3
  up: Vec3
  forward: Vec3
  /** Projection scale and centre offset, in clip space. */
  scaleX: number
  scaleY: number
  offsetX: number
  offsetY: number
}

export function normalize([x, y, z]: Vec3): Vec3 {
  const length = Math.hypot(x, y, z) || 1
  return [x / length, y / length, z / length]
}
export function cross(a: Vec3, b: Vec3): Vec3 {
  return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
}
export const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]

const BLOCK_VERTEX = `#version 300 es
precision highp float;
layout(location=0) in vec3 aPosition;
layout(location=1) in vec3 aNormal;
layout(location=2) in vec3 iPosition;
layout(location=3) in vec3 iSize;
layout(location=4) in vec4 iTurn;
layout(location=5) in vec3 iColor;
uniform mat4 uCamera;
uniform mat4 uLight;
out vec3 vNormal;
out vec3 vColor;
out vec3 vWorld;
out vec3 vShadow;
vec3 turn(vec4 q, vec3 v) { return v + 2.0 * cross(q.xyz, cross(q.xyz, v) + q.w * v); }
void main() {
  vWorld = iPosition + turn(iTurn, aPosition * iSize);
  vNormal = turn(iTurn, aNormal);
  vColor = iColor;
  vShadow = (uLight * vec4(vWorld, 1.0)).xyz * 0.5 + 0.5;
  gl_Position = uCamera * vec4(vWorld, 1.0);
}`

const SHADE = `
precision highp float;
precision highp sampler2DShadow;
uniform sampler2DShadow uShadow;
uniform vec3 uLightDirection;
uniform float uTexel;
float lit(vec3 at, float radius, int taps) {
  if (at.x < 0.0 || at.x > 1.0 || at.y < 0.0 || at.y > 1.0 || at.z > 1.0) return 1.0;
  float spin = 6.2832 * fract(52.9829 * fract(dot(gl_FragCoord.xy, vec2(0.06711, 0.00584))));
  float sum = 0.0;
  for (int i = 0; i < taps; i++) {
    float r = sqrt((float(i) + 0.5) / float(taps)) * radius * uTexel;
    float a = float(i) * 2.39996 + spin;
    sum += texture(uShadow, vec3(at.xy + r * vec2(cos(a), sin(a)), at.z));
  }
  return sum / float(taps);
}`

const BLOCK_FRAGMENT = `#version 300 es
${SHADE}
in vec3 vNormal;
in vec3 vColor;
in vec3 vWorld;
in vec3 vShadow;
uniform vec3 uEye;
out vec4 color;
void main() {
  vec3 n = normalize(vNormal);
  float sun = max(dot(n, uLightDirection), 0.0);
  float direct = sun > 0.0 ? sun * lit(vShadow, 3.0, 6) : 0.0;
  float sky = 0.5 + 0.5 * n.y;
  float light = 0.46 + 0.2 * sky + 0.5 * direct;
  vec3 shade = vColor * mix(vec3(0.74, 0.8, 0.92), vec3(1.0), clamp(light, 0.0, 1.0)) * light;
  vec3 toEye = normalize(uEye - vWorld);
  float gleam = pow(max(dot(n, normalize(toEye + uLightDirection)), 0.0), 42.0) * direct;
  float edge = pow(1.0 - max(dot(n, toEye), 0.0), 3.0);
  color = vec4(shade + 0.2 * gleam + 0.07 * edge * sky, 1.0);
}`

const FLOOR_VERTEX = `#version 300 es
precision highp float;
layout(location=0) in vec2 aPosition;
uniform mat4 uCamera;
uniform mat4 uLight;
out vec3 vShadow;
out vec2 vFloor;
void main() {
  vec4 world = vec4(aPosition.x, 0.0, aPosition.y, 1.0);
  vFloor = aPosition;
  vShadow = (uLight * world).xyz * 0.5 + 0.5;
  gl_Position = uCamera * world;
}`

const FLOOR_FRAGMENT = `#version 300 es
${SHADE}
in vec3 vShadow;
in vec2 vFloor;
uniform vec3 uInk;
uniform float uStrength;
out vec4 color;
void main() {
  float near = 1.0 - lit(vShadow, 4.0, 8);
  float wide = 1.0 - lit(vShadow, 58.0, 18);
  float fade = 1.0 - smoothstep(6.5, 10.5, length(vFloor));
  float alpha = (0.55 * near + 0.45 * wide) * uStrength * fade;
  color = vec4(uInk * alpha, alpha);
}`

/** A unit cube with cut edges. Edge faces share corner normals, so they look rounded. */
function blockMesh() {
  const half = 0.5
  const inset = 0.5 - 0.09
  const vertices: number[] = []
  const triangles: number[] = []
  const at = new Map<string, number>()
  const signs = [-1, 1]
  for (let axis = 0; axis < 3; axis += 1) {
    for (const x of signs) for (const y of signs) for (const z of signs) {
      const corner = [x, y, z]
      const position = corner.map((sign, index) => sign * (index === axis ? half : inset))
      const normal = corner.map((sign, index) => (index === axis ? sign : 0))
      at.set(`${axis}${x}${y}${z}`, vertices.length / 6)
      vertices.push(...position, ...normal)
    }
  }
  const point = (index: number): Vec3 => [vertices[index * 6], vertices[index * 6 + 1], vertices[index * 6 + 2]]
  const add = (a: number, b: number, c: number) => {
    const [pa, pb, pc] = [point(a), point(b), point(c)]
    const face = cross([pb[0] - pa[0], pb[1] - pa[1], pb[2] - pa[2]], [pc[0] - pa[0], pc[1] - pa[1], pc[2] - pa[2]])
    // Wind every triangle so it faces away from the middle.
    if (dot(face, pa) + dot(face, pb) + dot(face, pc) > 0) triangles.push(a, b, c)
    else triangles.push(a, c, b)
  }
  const quad = (a: number, b: number, c: number, d: number) => {
    add(a, b, c)
    add(b, d, c)
  }
  const key = (axis: number, corner: number[]) => at.get(`${axis}${corner[0]}${corner[1]}${corner[2]}`)!
  for (let axis = 0; axis < 3; axis += 1) {
    const [u, v] = [(axis + 1) % 3, (axis + 2) % 3]
    const corner = (a: number, b: number, c: number) => {
      const out = [0, 0, 0]
      out[axis] = a
      out[u] = b
      out[v] = c
      return out
    }
    for (const side of signs) {
      quad(key(axis, corner(side, -1, -1)), key(axis, corner(side, 1, -1)), key(axis, corner(side, -1, 1)), key(axis, corner(side, 1, 1)))
      // The cut edge between this face and the next one round.
      for (const other of signs) {
        quad(key(axis, corner(side, other, -1)), key(axis, corner(side, other, 1)), key(u, corner(side, other, -1)), key(u, corner(side, other, 1)))
      }
    }
  }
  for (const x of signs) for (const y of signs) for (const z of signs) {
    add(key(0, [x, y, z]), key(1, [x, y, z]), key(2, [x, y, z]))
  }
  return { vertices: new Float32Array(vertices), triangles: new Uint16Array(triangles) }
}

function lightMatrix(): Float32Array {
  const forward: Vec3 = [-LIGHT[0], -LIGHT[1], -LIGHT[2]]
  const right = normalize(cross(forward, [0, 0, -1]))
  const up = cross(right, forward)
  const k = 1 / LIGHT_REACH
  const depth = 1 / 24
  // Columns; depth runs from -1 (near the light) to 1.
  return new Float32Array([
    right[0] * k, up[0] * k, forward[0] * depth, 0,
    right[1] * k, up[1] * k, forward[1] * depth, 0,
    right[2] * k, up[2] * k, forward[2] * depth, 0,
    0, 0, 0, 1,
  ])
}

function cameraMatrix({ eye, right, up, forward, scaleX, scaleY, offsetX, offsetY }: Camera): Float32Array {
  const near = 1
  const far = 90
  const a = (far + near) / (far - near)
  const b = (-2 * far * near) / (far - near)
  const row = (axis: Vec3, scale: number, offset: number) => [
    axis[0] * scale + forward[0] * offset,
    axis[1] * scale + forward[1] * offset,
    axis[2] * scale + forward[2] * offset,
    -(dot(axis, eye) * scale + dot(forward, eye) * offset),
  ]
  const x = row(right, scaleX, offsetX)
  const y = row(up, scaleY, offsetY)
  const w = row(forward, 1, 0)
  const z = [w[0] * a, w[1] * a, w[2] * a, w[3] * a + b]
  return new Float32Array([
    x[0], y[0], z[0], w[0],
    x[1], y[1], z[1], w[1],
    x[2], y[2], z[2], w[2],
    x[3], y[3], z[3], w[3],
  ])
}

export class Renderer {
  private gl: WebGL2RenderingContext
  private blocks: WebGLProgram
  private floor: WebGLProgram
  private blockArray: WebGLVertexArrayObject
  private floorArray: WebGLVertexArrayObject
  private instances: WebGLBuffer
  private shadowTarget: WebGLFramebuffer
  private shadowMap: WebGLTexture
  private indexCount: number
  private light = lightMatrix()
  private uniforms = new Map<string, WebGLUniformLocation | null>()

  constructor(private canvas: HTMLCanvasElement, private maxBlocks: number, private shadowSize: number) {
    const gl = canvas.getContext('webgl2', {
      alpha: true,
      antialias: true,
      premultipliedAlpha: true,
      powerPreference: 'high-performance',
      failIfMajorPerformanceCaveat: true,
    })
    if (!gl) throw new Error('WebGL2 is not available')
    this.gl = gl
    this.blocks = this.program(BLOCK_VERTEX, BLOCK_FRAGMENT)
    this.floor = this.program(FLOOR_VERTEX, FLOOR_FRAGMENT)

    const mesh = blockMesh()
    this.indexCount = mesh.triangles.length
    this.blockArray = this.made(gl.createVertexArray())
    gl.bindVertexArray(this.blockArray)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, mesh.vertices, gl.STATIC_DRAW)
    this.attribute(0, 3, 24, 0)
    this.attribute(1, 3, 24, 12)
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, mesh.triangles, gl.STATIC_DRAW)
    this.instances = this.made(gl.createBuffer())
    gl.bindBuffer(gl.ARRAY_BUFFER, this.instances)
    gl.bufferData(gl.ARRAY_BUFFER, maxBlocks * STRIDE * 4, gl.DYNAMIC_DRAW)
    let offset = 0
    ;[3, 3, 4, 3].forEach((size, index) => {
      this.attribute(index + 2, size, STRIDE * 4, offset)
      gl.vertexAttribDivisor(index + 2, 1)
      offset += size * 4
    })

    this.floorArray = this.made(gl.createVertexArray())
    gl.bindVertexArray(this.floorArray)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-11, -11, 11, -11, -11, 11, 11, 11]), gl.STATIC_DRAW)
    this.attribute(0, 2, 8, 0)
    gl.bindVertexArray(null)

    this.shadowMap = this.made(gl.createTexture())
    gl.bindTexture(gl.TEXTURE_2D, this.shadowMap)
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, shadowSize, shadowSize)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE)
    this.shadowTarget = this.made(gl.createFramebuffer())
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.shadowTarget)
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, this.shadowMap, 0)
    gl.drawBuffers([gl.NONE])
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw new Error('Shadow target is not supported')
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
  }

  private made<T>(value: T | null): T {
    if (!value) throw new Error('WebGL2 context was lost')
    return value
  }

  private attribute(location: number, size: number, stride: number, offset: number) {
    this.gl.enableVertexAttribArray(location)
    this.gl.vertexAttribPointer(location, size, this.gl.FLOAT, false, stride, offset)
  }

  private program(vertex: string, fragment: string): WebGLProgram {
    const { gl } = this
    const program = this.made(gl.createProgram())
    for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
      const shader = this.made(gl.createShader(type))
      gl.shaderSource(shader, source)
      gl.compileShader(shader)
      gl.attachShader(program, shader)
      gl.deleteShader(shader)
    }
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      throw new Error(`Shader failed: ${gl.getProgramInfoLog(program)}`)
    }
    return program
  }

  private at(program: WebGLProgram, name: string) {
    const key = (program === this.blocks ? 'b' : 'f') + name
    if (!this.uniforms.has(key)) this.uniforms.set(key, this.gl.getUniformLocation(program, name))
    return this.uniforms.get(key)!
  }

  resize(width: number, height: number) {
    if (this.canvas.width === width && this.canvas.height === height) return
    this.canvas.width = width
    this.canvas.height = height
  }

  draw(data: Float32Array, count: number, camera: Camera, ink: Vec3, shadow: number) {
    const { gl } = this
    const blocks = Math.min(count, this.maxBlocks)
    gl.bindBuffer(gl.ARRAY_BUFFER, this.instances)
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, data, 0, blocks * STRIDE)
    gl.enable(gl.DEPTH_TEST)
    gl.enable(gl.CULL_FACE)

    // 1. What the light can see.
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.shadowTarget)
    gl.viewport(0, 0, this.shadowSize, this.shadowSize)
    gl.clear(gl.DEPTH_BUFFER_BIT)
    gl.enable(gl.POLYGON_OFFSET_FILL)
    gl.polygonOffset(2, 6)
    gl.useProgram(this.blocks)
    gl.uniformMatrix4fv(this.at(this.blocks, 'uCamera'), false, this.light)
    gl.uniformMatrix4fv(this.at(this.blocks, 'uLight'), false, this.light)
    gl.bindVertexArray(this.blockArray)
    // The depth texture can't be read while it is being written.
    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D, null)
    gl.drawElementsInstanced(gl.TRIANGLES, this.indexCount, gl.UNSIGNED_SHORT, 0, blocks)
    gl.disable(gl.POLYGON_OFFSET_FILL)

    // 2. The floor's shadows, then the blocks.
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    gl.viewport(0, 0, this.canvas.width, this.canvas.height)
    gl.clearColor(0, 0, 0, 0)
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
    gl.bindTexture(gl.TEXTURE_2D, this.shadowMap)
    const view = cameraMatrix(camera)
    const texel = 1 / this.shadowSize

    gl.useProgram(this.floor)
    gl.uniformMatrix4fv(this.at(this.floor, 'uCamera'), false, view)
    gl.uniformMatrix4fv(this.at(this.floor, 'uLight'), false, this.light)
    gl.uniform1f(this.at(this.floor, 'uTexel'), texel)
    gl.uniform3fv(this.at(this.floor, 'uInk'), ink)
    gl.uniform1f(this.at(this.floor, 'uStrength'), shadow)
    gl.bindVertexArray(this.floorArray)
    gl.disable(gl.CULL_FACE)
    gl.depthMask(false)
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
    gl.depthMask(true)
    gl.enable(gl.CULL_FACE)

    gl.useProgram(this.blocks)
    gl.uniformMatrix4fv(this.at(this.blocks, 'uCamera'), false, view)
    gl.uniform1f(this.at(this.blocks, 'uTexel'), texel)
    gl.uniform3fv(this.at(this.blocks, 'uLightDirection'), LIGHT)
    gl.uniform3fv(this.at(this.blocks, 'uEye'), camera.eye)
    gl.bindVertexArray(this.blockArray)
    gl.drawElementsInstanced(gl.TRIANGLES, this.indexCount, gl.UNSIGNED_SHORT, 0, blocks)
    gl.bindVertexArray(null)
  }

  dispose() {
    this.gl.getExtension('WEBGL_lose_context')?.loseContext()
  }
}
