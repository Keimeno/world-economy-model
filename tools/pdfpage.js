// One page of a PDF as a picture, for charts whose numbers are not in the text. macOS only, nothing to install.
// osascript -l JavaScript tools/pdfpage.js <file.pdf> <page> <out.png>
ObjC.import("PDFKit"); ObjC.import("AppKit");
function run(a) {
  const doc = $.PDFDocument.alloc.initWithURL($.NSURL.fileURLWithPath(a[0])); const p = doc.pageAtIndex(Number(a[1]) - 1);
  const img = p.thumbnailOfSizeForBox($.NSMakeSize(1500, 1500), 0);
  const rep = $.NSBitmapImageRep.imageRepWithData(img.TIFFRepresentation);
  rep.representationUsingTypeProperties(4, $()).writeToFileAtomically(a[2], true); return a[2];
}
