// Text of a PDF, using macOS's own PDFKit (nothing to install).
// osascript -l JavaScript tools/pdftext.js <file.pdf> [firstPage] [lastPage]
// Without pages: prints the page count and the first 3 pages. Pages are counted from 1.
ObjC.import("PDFKit");
ObjC.import("Foundation");
function run(argv) {
  if (!argv.length) return "usage: osascript -l JavaScript tools/pdftext.js <file.pdf> [first] [last]";
  const doc = $.PDFDocument.alloc.initWithURL($.NSURL.fileURLWithPath(argv[0]));
  if (doc.isNil()) return "not a readable PDF: " + argv[0];
  const count = Number(doc.pageCount);
  const first = Math.max(1, Number(argv[1] || 1));
  const last = Math.min(count, Number(argv[2] || (argv[1] ? argv[1] : 3)));
  const out = ["pages: " + count];
  for (let i = first; i <= last; i += 1) {
    const text = doc.pageAtIndex(i - 1).string;
    out.push("\n----- page " + i + " -----\n" + (text.isNil() ? "(no text on this page)" : text.js));
  }
  return out.join("\n");
}
