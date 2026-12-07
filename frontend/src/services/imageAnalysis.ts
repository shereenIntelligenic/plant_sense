import type { ImageArea, ScanImage } from '../types'

const supported = ['image/jpeg', 'image/png', 'image/webp'] as const
export async function prepareImage(file: File, area: ImageArea): Promise<ScanImage> {
  if (!supported.includes(file.type as typeof supported[number])) throw new Error('Use a JPEG, PNG, or WebP image.')
  if (file.size > 5_000_000) throw new Error('This image is larger than 5 MB. Resize it and try again.')
  const dataUrl = await readFile(file)
  const image = await loadImage(dataUrl)
  const width = Math.min(image.naturalWidth, 640), height = Math.max(1, Math.round(image.naturalHeight * width / image.naturalWidth))
  const canvas = document.createElement('canvas'); canvas.width = width; canvas.height = height
  const context = canvas.getContext('2d', { willReadFrequently: true }); if (!context) throw new Error('Image analysis is unavailable in this browser.')
  context.drawImage(image, 0, 0, width, height)
  const pixels = context.getImageData(0, 0, width, height).data
  let luminance = 0, luminanceSquared = 0, green = 0, yellow = 0, brown = 0, dark = 0, edge = 0, sampled = 0, previous = 0
  for (let index = 0; index < pixels.length; index += 16) {
    const r = pixels[index], g = pixels[index + 1], b = pixels[index + 2], value = .2126 * r + .7152 * g + .0722 * b
    luminance += value; luminanceSquared += value * value; sampled += 1
    if (g > r * 1.08 && g > b * 1.12 && g > 45) green += 1
    if (r > 95 && g > 80 && b < g * .78 && Math.abs(r - g) < 85) yellow += 1
    if (r > g * 1.08 && g > b * 1.15 && r > 55 && r < 190) brown += 1
    if (value < 45) dark += 1
    if (sampled > 1) edge += Math.abs(value - previous)
    previous = value
  }
  const brightness = luminance / sampled, contrast = Math.sqrt(Math.max(0, luminanceSquared / sampled - brightness * brightness)), sharpness = edge / Math.max(1, sampled - 1)
  const warnings: string[] = []
  if (brightness < 45) warnings.push('The photo is dark. Add indirect light and avoid flash glare.')
  if (brightness > 225) warnings.push('The photo is overexposed. Move away from harsh direct light.')
  if (contrast < 12 || sharpness < 8) warnings.push('The photo may be blurry. Hold still, tap to focus, and move closer.')
  if (image.naturalWidth < 600 || image.naturalHeight < 600) warnings.push('The plant may be too far away or the image too small. Fill more of the frame.')
  if (green / sampled < .08) warnings.push('Leaves may be obstructed or outside the frame. Keep the plant visible and centered.')
  return { id: crypto.randomUUID(), area, dataUrl, mimeType: file.type as ScanImage['mimeType'], size: file.size, metrics: { brightness, contrast, sharpness, greenRatio: green / sampled, yellowRatio: yellow / sampled, brownRatio: brown / sampled, darkSpotRatio: dark / sampled, width: image.naturalWidth, height: image.naturalHeight }, warnings, warningOverride: false }
}
function readFile(file: File) { return new Promise<string>((resolve, reject) => { const reader = new FileReader(); reader.onload = () => resolve(String(reader.result)); reader.onerror = () => reject(new Error('The image could not be read.')); reader.readAsDataURL(file) }) }
function loadImage(source: string) { return new Promise<HTMLImageElement>((resolve, reject) => { const image = new Image(); image.onload = () => resolve(image); image.onerror = () => reject(new Error('The image format could not be decoded.')); image.src = source }) }

export function localSpeciesSuggestions(images: ScanImage[]) {
  const green = images.length ? images.reduce((sum, image) => sum + image.metrics.greenRatio, 0) / images.length : 0
  return [{ species: 'Monstera deliciosa', label: 'Monstera', confidence: Math.round(55 + green * 38), info: 'Broad leaves; mature growth often has natural splits.' }, { species: 'Epipremnum aureum', label: 'Pothos', confidence: Math.round(48 + green * 30), info: 'Heart-shaped trailing leaves, sometimes variegated.' }, { species: 'Spathiphyllum wallisii', label: 'Peace lily', confidence: Math.round(42 + green * 26), info: 'Glossy pointed leaves in a dense clump.' }]
}
