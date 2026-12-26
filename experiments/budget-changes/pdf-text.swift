// Prints the text of a PDF, page by page, or reads one page that is a picture (macOS only, no packages).
//   swift pdf-text.swift file.pdf          text, each page under a line "=== <number>"
//   swift pdf-text.swift file.pdf 17       the words in the picture of page 17, one line per row, left to right
import AppKit
import PDFKit
import Vision

let arguments = CommandLine.arguments
guard arguments.count > 1, let file = PDFDocument(url: URL(fileURLWithPath: arguments[1])) else { fatalError("no PDF") }
if arguments.count == 2 {
  for number in 0..<file.pageCount { print("=== \(number + 1)\n\(file.page(at: number)?.string ?? "")") }
} else {
  let picture = file.page(at: Int(arguments[2])! - 1)!.thumbnail(of: NSSize(width: 2550, height: 3300), for: .mediaBox)
  let request = VNRecognizeTextRequest()
  request.recognitionLevel = .accurate
  request.usesLanguageCorrection = false
  try VNImageRequestHandler(cgImage: picture.cgImage(forProposedRect: nil, context: nil, hints: nil)!).perform([request])
  let words = (request.results ?? []).map { (box: $0.boundingBox, text: $0.topCandidates(1).first?.string ?? "") }.sorted { $0.box.midY > $1.box.midY }
  var rows: [[(box: CGRect, text: String)]] = []
  for word in words {
    if let last = rows.last?.first, abs(last.box.midY - word.box.midY) < 0.006 { rows[rows.count - 1].append(word) } else { rows.append([word]) }
  }
  for row in rows { print(row.sorted { $0.box.minX < $1.box.minX }.map(\.text).joined(separator: " ")) }
}
