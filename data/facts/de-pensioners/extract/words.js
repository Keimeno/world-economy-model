// Words of PDF pages with their place on the page, using macOS's own PDFKit (nothing to install).
// osascript -l JavaScript words.js <file.pdf> <page,page,...>   prints   { "27": [[left, right, height, "text"], ...] }
ObjC.import("PDFKit");
function run([file, list]) {
  const doc = $.PDFDocument.alloc.initWithURL($.NSURL.fileURLWithPath(file)), out = {};
  for (const n of list.split(",").map(Number)) {
    const page = doc.pageAtIndex(n - 1), words = [];
    let word = null, at = 0;
    for (const c of page.string.js.split("")) {
      if (c === "\n") { word = null; continue; } // line breaks have no place on the page and are not counted
      const box = page.characterBoundsAtIndex(at);
      at += 1;
      if (/\s/.test(c)) { word = null; continue; }
      const left = box.origin.x, right = left + box.size.width, height = box.origin.y + box.size.height / 2;
      if (word) { word[1] = right; word[3] += c; } else { word = [left, right, height, c]; words.push(word); }
    }
    out[n] = words.map(([left, right, height, text]) => [...[left, right, height].map((x) => Math.round(x * 10) / 10), text]);
  }
  return JSON.stringify(out);
}
