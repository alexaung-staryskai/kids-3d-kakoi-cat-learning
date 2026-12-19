// Keep the artwork in destination order, independent of the responsive route.
const islandPacks = ['meadow', 'alphabet', 'candy', 'dinosaur', 'rainbow', 'starry', 'velvet']

function islandArt(i) {
  const file = islandPacks[i]
  // The surrounding button or dialog supplies the accessible destination name.
  return '<img class="isle" width="548" height="420" alt="" draggable="false" src="resources/islands/' + file + '.webp">'
}
