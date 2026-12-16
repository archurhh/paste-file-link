# Paste File Link for Bike

Link to files on your Mac from [Bike 2](https://www.hogbaysoftware.com/bike/). Copy a file's path in Finder and paste it into Bike as a link. Select some text first and that text becomes the link.

> **You may not need this.** Bike can already link selected text to a file: copy the file in Finder with Command-C, select some text in Bike, and choose **Edit > Paste > Paste as Link** (Option-Command-V). This extension is for pasting from a copied *path* instead, including inserting the full `file:///` address with nothing selected. It's shared mainly as an example and isn't in Bike's extensions registry.

## Use

1. In Finder, select a file or folder and press **Option-Command-C** (Copy as Pathname).
2. In Bike, do one of these:
   - **Select some text** within one row. It keeps its wording and becomes a link to the file.
   - **Click where you want the link**, with nothing selected. The file's full address is inserted as a link, like `file:///Users/me/My%20File.pdf`.
3. Press **Option-Command-V**.

One undo takes it back. The same command is in the Command Palette as **Paste File Link: Paste File Path as Link**.

Finder may put single quotes around the path it copies. The extension removes them, and it writes spaces as `%20` so the link works.

## Before you start

### 1. Allow your folders in Bike's Sandbox settings

Bike is a sandboxed app, so it can only open files in places you've allowed. The extension can create a link to any file, but clicking it may say that Bike "does not have permission to open" the file.

To fix that, open **Bike > Settings > Sandbox** and add the folder that holds the file. Do this once for each folder you link to, or add a folder higher up to cover everything inside it. The extension can't do this for you.

### 2. It steps in ahead of Bike's own Option-Command-V

Bike already uses Option-Command-V for **Edit > Paste > Paste as Link**. This extension handles the key first, but only when both of these are true:

- the cursor is in a row, or text is selected within a single row, and
- the clipboard holds one file path as text, such as from Finder's Copy as Pathname.

In every other case, such as a file copied in Finder with plain Command-C, or whole rows selected, it leaves the key to Bike and Paste as Link works as usual. Paste as Link is also always available from the Edit menu, and turning the extension off gives the shortcut back to Bike completely.

## Install

1. Download `paste-file-link.bkext.zip` from the [latest release](../../releases/latest) and unzip it.
2. Drag `paste-file-link.bkext` into Extensions Explorer and check that it's turned on.

Requires Bike 2 (macOS) with extension API 0.78 or later.

## Good to know

- **Web links don't need it.** Select text and paste a web address with Command-V, and Bike adds the link itself.
- **One path at a time.** If you copied several files, nothing is linked.
- **Links point to a location.** If you move or rename the file, the link stops working. Links also won't work on another Mac unless the file is at the same path.
- **Paths can be quoted or escaped.** `/Users/me/My File.pdf`, `'/Users/me/My File.pdf'` and `/Users/me/My\ File.pdf` all work. Paths starting with `~` don't.

## Permissions

The extension asks for `clipboardRead`, which it needs to get the path. It reads the clipboard only when you use the shortcut or run the command. It doesn't use the network.

## Building from source

Requires Node.js 20.11 or later.

```
npm install
npm run build          # builds to out/extensions/paste-file-link.bkext
npm run install-ext    # builds and installs into Bike
npm run watch          # rebuilds on every save
```

Install the built folder in `out/extensions`, not the one in `src`. They have the same name, but Bike can't run the source folder.

- `app/main.ts` holds the command and the shortcut. It uses a key handler, not a keybinding, because Bike's menu shortcuts take priority over keybindings.
- `app/file-url.ts` turns the clipboard text into a `file://` link.

## Credits

By Art Currim. Built with Claude: I designed and tested it; Claude wrote the code.

## License

MIT. See [LICENSE](LICENSE).
