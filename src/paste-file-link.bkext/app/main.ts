import { AppExtensionContext, CommandContext, KeyEvent, OutlineEditor, Selection } from 'bike/app'
import { fileURLFromClipboard } from './file-url'

export async function activate(_context: AppExtensionContext) {
  bike.commands.addCommands({
    commands: { 'paste-file-link:paste-file-path-as-link': pasteCommand },
  })

  // Bike's own Edit > Paste > Paste as Link also uses Option-Command-V, and menu
  // shortcuts beat keybindings. A key handler runs before the menus, so claim the
  // key only when the clipboard holds a file path and leave it to Bike otherwise.
  bike.keybindings.addKeyHandler({
    keymap: 'text-mode',
    handle: ({ key, editor, selection }: KeyEvent) =>
      isOptionCommandV(key) && pasteFileLink(editor, selection) === 'done',
  })
}

function isOptionCommandV(key: string): boolean {
  const parts = key.toLowerCase().split('-')
  const typed = parts.pop()
  return (
    (typed === 'v' || typed === '√') &&
    parts.length === 2 &&
    parts.some((part) => part === 'command' || part === 'cmd') &&
    parts.some((part) => part === 'option' || part === 'opt')
  )
}

/** The palette command. Uses an alert because the status bar may be hidden. */
function pasteCommand({ editor, selection }: CommandContext): boolean {
  if (!editor) return false
  const result = pasteFileLink(editor, selection)
  if (result === 'no-text-selection') {
    bike.showAlert({
      title: 'Paste File Link',
      message: 'Click in a row, or select some text within one row, first.',
    })
  } else if (result === 'no-path') {
    bike.showAlert({
      title: 'Paste File Link',
      message: 'There is no file path on the clipboard. In Finder, select a file and press Option-Command-C.',
    })
  }
  return true
}

/**
 * Selected text becomes a link to the file. With only a caret, the file's
 * `file://` address is inserted there, as a link.
 */
function pasteFileLink(editor: OutlineEditor, selection?: Selection): 'done' | 'no-text-selection' | 'no-path' {
  if (selection?.type !== 'text' && selection?.type !== 'caret') return 'no-text-selection'

  const url = fileURLFromClipboard(bike.clipboard.readText() ?? '')
  if (!url) return 'no-path'

  const { row } = selection
  if (selection.type === 'text') {
    const { range } = selection.detail
    editor.outline.transaction({ label: 'Link to File' }, () => {
      row.text.addAttribute('a', url, range)
    })
  } else {
    const start = selection.detail.char
    const end = start + url.length
    editor.outline.transaction({ label: 'Paste File Link' }, () => {
      row.text.insert(start, url)
      row.text.addAttribute('a', url, [start, end])
    })
    // Downstream keeps the caret outside the link, so typing on doesn't extend it.
    editor.selectCaret(row, end, 'downstream')
  }
  return 'done'
}
