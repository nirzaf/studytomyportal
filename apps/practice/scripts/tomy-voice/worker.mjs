// Run only inside a module worker. All assets are fixed, versioned, same-origin files.
import * as ort from './tomy-ort-v1.mjs'
import { phonemize } from './tomy-phonemizer-v1.mjs'

const asset = name => new URL('./tomy-' + name, import.meta.url).href
ort.env.wasm.numThreads = 1
ort.env.wasm.wasmPaths = {
  wasm: asset('wasm-v1.wasm'),
  mjs: asset('wasm-v1.mjs'),
}
ort.env.logLevel = 'error'
let session, voice, vocab, backend

async function load(file, digest) {
  const url = asset(file)
  const cache = await self.caches?.open('tomy-voice-v1').catch(() => undefined)
  const stored = await cache?.match(url).catch(() => undefined)
  const response = stored ?? await fetch(url, { credentials: 'omit', redirect: 'error' })
  if (!response.ok) throw Error('Missing voice asset')
  const bytes = await response.arrayBuffer()
  const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))
  if (Array.from(hash, v => v.toString(16).padStart(2,'0')).join('') !== digest) {
    await cache?.delete(url)
    throw Error('Voice asset mismatch')
  }
  if (!stored) await cache?.put(url, new Response(bytes)).catch(() => undefined)
  return bytes
}

async function init() {
  const config = await fetch(asset('voice-v1.json'), { credentials:'omit', redirect:'error' }).then(r => r.json())
  const [model, styles] = await Promise.all([load('model-v1.onnx',config.model),load('style-v1.bin',config.style)])
  vocab = config.vocab
  voice = new Float32Array(styles)
  if (self.navigator.gpu && await self.navigator.gpu.requestAdapter().catch(()=>null)) {
    try {
      session = await ort.InferenceSession.create(model, {executionProviders:['webgpu','wasm']})
      backend = 'webgpu+wasm'
    } catch { /* Try the portable CPU backend. */ }
  }
  if (!session) {
    session = await ort.InferenceSession.create(model, {executionProviders:['wasm']})
    backend = 'wasm'
  }
}

self.onmessage = async ({data}) => {
  try {
    if (typeof data !== 'string' || data.length > 220) throw Error('Invalid sentence')
    if (!session) await init()
    const phones = (await phonemize(data,'en-gb')).join(' ')
    const ids = Array.from(phones, c=>vocab[c]).filter(Number.isInteger)
    if (!ids.length || ids.length > 508) throw Error('Bad phoneme count')
    const tokens = BigInt64Array.from([0,...ids,0], n=>BigInt(n))
    const row = Math.min(ids.length, voice.length / 256 - 1)*256
    const input = session.inputNames.includes('tokens')?'tokens':'input_ids'
    const output = await session.run({
      [input]:new ort.Tensor('int64',tokens,[1,tokens.length]),
      style:new ort.Tensor('float32',voice.slice(row,row+256),[1,256]),
      speed:new ort.Tensor('float32',Float32Array.of(.90),[1]),
    })
    const samples = output[session.outputNames[0]].data.slice()
    for (const tensor of Object.values(output)) tensor.dispose()
    if(!samples.length || !samples.every(Number.isFinite)) throw Error('Invalid waveform')
    self.postMessage({samples,backend}, [samples.buffer])
  } catch {
    self.postMessage({error:true})
  }
}
