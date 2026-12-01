// Brightness of a clip behind the hero text, to size the scrim.
// usage: swift luma.swift <video.mp4> [stepSeconds]
// Samples frames, and in the hero's text area (middle 70% wide, 15%–85% tall of a 16:9 frame)
// reports the 99th-percentile relative luminance per frame and overall, then the white-text
// contrast that a black scrim of each strength would give against that.
import AVFoundation

let a = CommandLine.arguments
let url = URL(fileURLWithPath: a[1]); let step = a.count > 2 ? Double(a[2])! : 0.25
func lin(_ c: Double) -> Double { c <= 0.04045 ? c / 12.92 : pow((c + 0.055) / 1.055, 2.4) }
let table = (0..<256).map { lin(Double($0) / 255) }
let sem = DispatchSemaphore(value: 0)
var p99s: [Double] = []

Task {
  let asset = AVURLAsset(url: url)
  let dur = try! await asset.load(.duration).seconds
  let gen = AVAssetImageGenerator(asset: asset)
  gen.maximumSize = CGSize(width: 320, height: 180)
  gen.requestedTimeToleranceBefore = .zero; gen.requestedTimeToleranceAfter = .zero
  var t = 0.0
  while t < dur {
    let (img, _) = try! await gen.image(at: CMTime(seconds: t, preferredTimescale: 600))
    let w = img.width, h = img.height
    var px = [UInt8](repeating: 0, count: w * h * 4)
    let ctx = CGContext(data: &px, width: w, height: h, bitsPerComponent: 8, bytesPerRow: w * 4, space: CGColorSpaceCreateDeviceRGB(), bitmapInfo: CGImageAlphaInfo.noneSkipLast.rawValue)!
    ctx.draw(img, in: CGRect(x: 0, y: 0, width: w, height: h))
    var ls: [Double] = []
    for y in Int(Double(h) * 0.15)..<Int(Double(h) * 0.85) {
      for x in Int(Double(w) * 0.15)..<Int(Double(w) * 0.85) {
        let i = (y * w + x) * 4
        ls.append(0.2126 * table[Int(px[i])] + 0.7152 * table[Int(px[i + 1])] + 0.0722 * table[Int(px[i + 2])])
      }
    }
    ls.sort()
    p99s.append(ls[Int(Double(ls.count) * 0.99)])
    t += step
  }
  sem.signal()
}
sem.wait()
let worst = p99s.max()!
print(String(format: "frames %d, worst-frame p99 luminance %.3f (white = 1.000), median-frame p99 %.3f", p99s.count, worst, p99s.sorted()[p99s.count / 2]))
// Contrast of text (white at alpha `ta` over the scrimmed pixel) against the scrimmed pixel.
func contrast(scrim: Double, ta: Double, L: Double) -> Double {
  // Composite in sRGB like the browser: bg = (1-scrim) * pixel. Approximate the pixel as grey of luminance L.
  let pix = L <= 0.0031308 ? L * 12.92 : 1.055 * pow(L, 1 / 2.4) - 0.055
  let bg = (1 - scrim) * pix
  let fg = ta + (1 - ta) * bg
  let Lb = lin(bg), Lf = lin(fg)
  return (Lf + 0.05) / (Lb + 0.05)
}
for s in [0.6, 0.65, 0.7, 0.72, 0.75, 0.8] {
  print(String(format: "scrim %.0f%%: white %.2f, 80%% white %.2f, 70%% white %.2f", s * 100,
               contrast(scrim: s, ta: 1, L: worst), contrast(scrim: s, ta: 0.8, L: worst), contrast(scrim: s, ta: 0.7, L: worst)))
}
