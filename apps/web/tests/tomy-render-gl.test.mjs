import { expect, mock, test } from 'bun:test'
import { createTomyRenderer } from '../components/Studytomy/Tomy/runtime/tomy-gl'

test('a failed WebGL link releases the program and both shaders before SVG fallback', () => {
  const gl = {
    createShader: () => ({}), shaderSource() {}, compileShader() {},
    getShaderParameter: () => true, deleteShader: mock(),
    createProgram: () => ({}), attachShader() {}, linkProgram() {},
    getProgramParameter: () => false, deleteProgram: mock(),
  }
  expect(createTomyRenderer({ getContext: () => gl })).toBeNull()
  expect(gl.deleteProgram).toHaveBeenCalledTimes(1)
  expect(gl.deleteShader).toHaveBeenCalledTimes(2)
})
