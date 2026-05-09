const tryParseJsonArray = (value) => {
  if (typeof value !== 'string') {
    return null
  }

  const trimmed = value.trim()
  if (!trimmed.startsWith('[')) {
    return null
  }

  try {
    const parsed = JSON.parse(trimmed)
    return Array.isArray(parsed) ? parsed : null
  } catch {
    return null
  }
}

const reconstructDataUrls = (parts) => {
  const items = []

  for (let index = 0; index < parts.length; index += 1) {
    const current = String(parts[index] || '').trim()
    if (!current) {
      continue
    }

    if (current.startsWith('data:') && index + 1 < parts.length) {
      const payload = String(parts[index + 1] || '').trim()
      items.push(`${current},${payload}`)
      index += 1
      continue
    }

    items.push(current)
  }

  return items.filter(Boolean)
}

export const inferModelType = (model = {}) => {
  const source = [model.type, model.name, model.url]
    .map(item => String(item || '').toLowerCase())
    .find(Boolean) || ''

  if (source.includes('.glb') || source.includes('model/gltf-binary') || source === 'glb') {
    return 'glb'
  }

  if (source.includes('.gltf') || source.includes('model/gltf+json') || source === 'gltf') {
    return 'gltf'
  }

  if (source.includes('.obj') || source === 'obj') {
    return 'obj'
  }

  return ''
}

export const parseMediaList = (value) => {
  if (!value) return []
  if (Array.isArray(value)) return value.filter(Boolean)

  const parsedJson = tryParseJsonArray(value)
  if (parsedJson) {
    return parsedJson
      .map(item => {
        if (typeof item === 'string') {
          return item
        }

        if (item && typeof item === 'object' && typeof item.url === 'string') {
          return item.url
        }

        return ''
      })
      .filter(Boolean)
  }

  return reconstructDataUrls(String(value).split(','))
}

export const parseModelList = (value) => {
  if (!value) return []
  if (Array.isArray(value)) {
    return value
      .map((item, index) => {
        if (typeof item === 'string') {
          return {
            name: `Model ${index + 1}`,
            url: item,
            type: inferModelType({ url: item })
          }
        }

        return {
          name: item?.name || `Model ${index + 1}`,
          url: item?.url || '',
          type: inferModelType(item)
        }
      })
      .filter(item => item.url)
  }

  const parsedJson = tryParseJsonArray(value)
  if (parsedJson) {
    return parseModelList(parsedJson)
  }

  return reconstructDataUrls(String(value).split(',')).map((url, index) => ({
    name: `Model ${index + 1}`,
    url,
    type: inferModelType({ url })
  }))
}

export const serializeMediaList = (value) => JSON.stringify(
  parseMediaList(value)
)

export const serializeModelList = (value) => JSON.stringify(
  parseModelList(value).map((model, index) => ({
    name: model.name || `Model ${index + 1}`,
    url: model.url,
    type: inferModelType(model)
  }))
)
