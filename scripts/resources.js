'use strict'
// Web hosts serve the native assets. Local file pages cannot fetch binary
// siblings in most browsers, so they use the generated offline data copies.
const directFile = location.protocol === 'file:'
const cast = []
const recordings = Object.create(null)
const scoreData = Object.create(null)
let scriptMap, cueInfo, speechCurves, envelopes
const pendingModels = new Map()

function offlineBlock(name) {
  return new Promise((resolve, reject) => {
    const tag = document.createElement('script')
    tag.src = 'resources/offline/' + name + '.js'
    tag.onload = () => {
      tag.remove()
      const data = window.meadowFiles[name]
      delete window.meadowFiles[name]
      resolve(data)
    }
    tag.onerror = () => {
      tag.remove()
      reject(new Error('Please extract the entire folder. Missing ' + tag.src))
    }
    document.head.appendChild(tag)
  })
}
async function nativeFile(path, json = false) {
  const response = await fetch('resources/' + path)
  if (!response.ok) throw new Error('Could not load ' + path + ' (' + response.status + ')')
  return json ? response.json() : response.arrayBuffer()
}
function unpack(value) {
  const data = atob(value)
  const result = new Uint8Array(data.length)
  for (let i = 0; i < data.length; i++) result[i] = data.charCodeAt(i)
  return result
}
async function readModel(key) {
  if (!directFile) return new Uint8Array(await nativeFile('models/' + key + '.glb'))
  const zipped = unpack(await offlineBlock(key))
  const stream = new Blob([zipped]).stream().pipeThrough(new DecompressionStream('gzip'))
  return new Uint8Array(await new Response(stream).arrayBuffer())
}
async function modelBytes(key) {
  const cached = pendingModels.get(key)
  pendingModels.delete(key)
  return cached || readModel(key)
}
async function prepareResources() {
  if (directFile) window.meadowFiles = Object.create(null)
  const packed = directFile ? await offlineBlock('audio-data') : null
  const config = await Promise.all(['manifest','script','music','mouth','speech'].map(
    name => packed ? packed.data[name] : nativeFile('data/' + name + '.json', true)))
  const [manifest] = config
  ;[,scriptMap,cueInfo,speechCurves,envelopes] = config
  // Load the two opening characters only. Other friends load upon selection.
  const first = manifest.cast.slice(0,2).map(async key => {
    pendingModels.set(key, await readModel(key))
  })
  const audio = async path => packed ? unpack(packed.audio[path]).buffer : nativeFile('audio/' + path)
  const tasks = []
  for (const key of manifest.cast) {
    const member = {key, pic:'resources/portraits/' + key + '.jpg', audio:[]}
    cast.push(member)
    for (const [i,suffix] of ['', 'Win', 'Fly', 'Find'].entries()) {
      tasks.push(audio('characters/' + key + suffix + '.mp3').then(data => member.audio[i] = data))
    }
  }
  for (const [folder,names,target] of [['music',Object.keys(cueInfo),scoreData],['story',manifest.voices,recordings]]) {
    for (const name of names) tasks.push(audio(folder + '/' + name + '.mp3').then(data => target[name] = data))
  }
  for(const key of ['Grove','Brook','Night','Coast']){
    tasks.push(audio('ambience/'+key+'.mp3').then(b=>soundscape.raw[key]=b))
  }
  await Promise.all([...first,...tasks])
}
// Web Audio takes ownership of a buffer passed to decodeAudioData.
function audioCopy(buffer) { return buffer.slice(0) }
