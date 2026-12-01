/** 构造 name 为 AbortError 的错误对象（兼容无 DOMException 的环境） */
export function createAbortError(): Error {
  const error = new Error('请求已中止')
  error.name = 'AbortError'
  return error
}
