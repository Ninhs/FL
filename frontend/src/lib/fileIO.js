export async function readJsonFile(file) {
  const text = await file.text()
  try {
    return JSON.parse(text)
  } catch {
    throw new Error(`"${file.name}" không phải file JSON hợp lệ.`)
  }
}

export function downloadJson(data, filename) {
  const blob = new Blob([JSON.stringify(data, null, 2) + '\n'], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}
