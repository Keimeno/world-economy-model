// Every word of some pages of a PDF with its place: page, left, right, bottom, word (tabs between). macOS's own PDFKit, nothing to install.
// osascript -l JavaScript rvb-2017-2019.words.js <file.pdf> <page> <page> ...
ObjC.import("PDFKit"); ObjC.import("Foundation");
function run(args) {
  const doc = $.PDFDocument.alloc.initWithURL($.NSURL.fileURLWithPath(args[0])), out = [];
  for (const n of args.slice(1)) {
    const page = doc.pageAtIndex(Number(n) - 1);
    for (const word of page.string.js.matchAll(/\S+/g)) {
      const box = page.selectionForRange($.NSMakeRange(word.index, word[0].length)).boundsForPage(page);
      out.push([n, box.origin.x.toFixed(1), (box.origin.x + box.size.width).toFixed(1), box.origin.y.toFixed(1), word[0]].join("\t"));
    }
  }
  return out.join("\n");
}
