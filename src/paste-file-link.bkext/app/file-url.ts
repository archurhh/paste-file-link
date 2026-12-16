/**
 * Turn clipboard text holding one absolute file path into a `file://` URL.
 * Returns undefined when the text isn't a single absolute path.
 *
 * Accepts: /Users/me/My File.pdf   (Finder's Copy as Pathname)
 *          '/Users/me/My File.pdf' (quoted, as Finder may copy it)
 *          '/Users/me/Art'\''s.pdf' (quoted, apostrophe in the name)
 *          /Users/me/My\ File.pdf  (escaped, as copied from Terminal)
 *          file:///Users/me/...    (already a URL, kept as is)
 */
export function fileURLFromClipboard(text: string): string | undefined {
  let path = text.trim()
  if (path === '' || /[\r\n]/.test(path)) return undefined

  const quoted = /^['"]/.test(path)
  if (quoted) {
    const unquoted = unquote(path)
    if (unquoted === undefined) return undefined
    path = unquoted
  }

  if (/^file:\/\/\/[^/]/i.test(path)) return path.replace(/ /g, '%20')

  // A single leading slash: `//host/share` is not a local path.
  if (!/^\/[^/]/.test(path)) return undefined

  if (!quoted) path = path.replace(/\\(.)/g, '$1')

  return 'file://' + path.split('/').map(encodeURIComponent).join('/')
}

/** Read one quoted shell word; undefined when the text holds several paths or unmatched quotes. */
function unquote(text: string): string | undefined {
  if (/^(?:'[^']*'|"[^"]*"|\\.)+$/.test(text)) {
    return text.replace(/'([^']*)'|"([^"]*)"|\\(.)/g, (_, a, b, c) => a ?? b ?? c)
  }
  // Wrapped in quotes without escaping the ones inside: '/Users/me/Art's.pdf'
  const wrapped = /^(['"])(.*)\1$/.exec(text)
  if (!wrapped || /['"]\s+['"]?\//.test(wrapped[2])) return undefined
  return wrapped[2]
}
