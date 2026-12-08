const encoder = new TextEncoder()

export function fitsByteLimit(source: string, limit: number): boolean {
  return source.length <= limit && encoder.encode(source).length <= limit
}
