let counter = 0

/** 生成短随机 id，避免依赖 crypto.randomUUID 的运行环境限制 */
export function generateId(prefix = 'id'): string {
  const time = Date.now().toString(36)
  const random = Math.random().toString(36).slice(2, 10)
  counter = (counter + 1) % 1e6
  return `${prefix}_${time}_${random}${counter}`
}
