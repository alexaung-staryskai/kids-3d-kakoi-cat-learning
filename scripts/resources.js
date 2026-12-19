'use strict'
// Web hosts serve the native assets. Local file pages cannot fetch binary
// siblings in most browsers, so they use the generated offline data copies.
const directFile = location.protocol === 'file:'
const cast = []
let scriptMap, cueInfo, speechCurves, envelopes


function offlineBlock(name) {
  return new Promise((resolve, reject) => {
    const tag = document.createElement('script')
    tag.src = 'resources/offline/' + name + '.js'
    const timer=setTimeout(()=>tag.onerror(),20000)
    tag.onload = () => {
      clearTimeout(timer)
      tag.remove()
      const data = window.meadowFiles?.[name]
      delete window.meadowFiles[name]
      if(data==null)reject(new Error('Missing offline data '+name));else resolve(data)
    }
    tag.onerror = () => {
      clearTimeout(timer)
      tag.remove()
      reject(new Error('Please extract the entire folder. Missing ' + tag.src))
    }
    document.head.appendChild(tag)
  })
}
async function nativeFile(path, json = false) {
  const abort=new AbortController(),timer=setTimeout(()=>abort.abort(),30000)
  try{
  const response = await fetch('resources/' + path,{signal:abort.signal})
  if (!response.ok) throw new Error('Could not load ' + path + ' (' + response.status + ')')
  return await (json ? response.json() : response.arrayBuffer())
  }finally{clearTimeout(timer)}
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
const modelBytes = readModel
async function prepareResources() {
  if (directFile) window.meadowFiles = Object.create(null)
  const packed = directFile ? await offlineBlock('settings') : null
  const config = await Promise.all(['manifest','script','music','mouth','speech'].map(
    name => packed ? packed[name] : nativeFile('data/' + name + '.json', true)))
  const [manifest] = config
  ;[,scriptMap,cueInfo,speechCurves,envelopes] = config
  for (const key of manifest.cast) {
    cast.push({key,pic:'resources/portraits/'+key+'.jpg',audio:['','Win','Fly','Find'].map(s=>key+s)})
  }
  screenAudio.bootStep('Opening Whisker Wonderland')
  await screenAudio.mapSounds()
}
