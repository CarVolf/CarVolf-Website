// Seamless-loop web encode with AVFoundation (no ffmpeg on this Mac).
// usage: swift loop.swift <in.mp4> <out.mp4> <bitrate> <fadeSeconds> <poster.jpg>
// Output = source[fade, end] with source[0, fade] crossfaded in over its last `fade` seconds,
// so the last frame matches the first and the loop has no jump (same idea as ffmpeg xfade).
// 1280x720, H.264 High, 30 fps, no audio, moov at the front. Poster = first output frame.
import AVFoundation
import ImageIO
import UniformTypeIdentifiers

let a = CommandLine.arguments
guard a.count == 6, let bitrate = Int(a[3]), let fadeS = Double(a[4]) else {
  print("usage: loop.swift in out bitrate fadeSeconds poster.jpg"); exit(2)
}
let inURL = URL(fileURLWithPath: a[1]), outURL = URL(fileURLWithPath: a[2]), posterURL = URL(fileURLWithPath: a[5])
try? FileManager.default.removeItem(at: outURL)
let W = 1280, H = 720
let sem = DispatchSemaphore(value: 0)
var failure: Error?

func cm(_ s: Double) -> CMTime { CMTime(seconds: s, preferredTimescale: 6000) }

Task {
  do {
    let src = AVURLAsset(url: inURL)
    guard let vt = try await src.loadTracks(withMediaType: .video).first else { throw NSError(domain: "no video", code: 1) }
    let dur = try await src.load(.duration).seconds
    let natural = try await vt.load(.naturalSize)
    let pref = try await vt.load(.preferredTransform)

    let comp = AVMutableComposition()
    let t1 = comp.addMutableTrack(withMediaType: .video, preferredTrackID: kCMPersistentTrackID_Invalid)!
    let t2 = comp.addMutableTrack(withMediaType: .video, preferredTrackID: kCMPersistentTrackID_Invalid)!
    let mainLen = dur - fadeS                 // output length
    let fadeAt = mainLen - fadeS              // where the head starts fading in
    try t1.insertTimeRange(CMTimeRange(start: cm(fadeS), duration: cm(mainLen)), of: vt, at: .zero)
    try t2.insertTimeRange(CMTimeRange(start: .zero, duration: cm(fadeS)), of: vt, at: cm(fadeAt))

    let scale = CGAffineTransform(scaleX: CGFloat(W) / natural.width, y: CGFloat(H) / natural.height)
    let xf = pref.concatenating(scale)

    let l1a = AVMutableVideoCompositionLayerInstruction(assetTrack: t1); l1a.setTransform(xf, at: .zero)
    let i1 = AVMutableVideoCompositionInstruction(); i1.timeRange = CMTimeRange(start: .zero, duration: cm(fadeAt)); i1.layerInstructions = [l1a]

    let l2 = AVMutableVideoCompositionLayerInstruction(assetTrack: t2); l2.setTransform(xf, at: cm(fadeAt))
    l2.setOpacityRamp(fromStartOpacity: 0, toEndOpacity: 1, timeRange: CMTimeRange(start: cm(fadeAt), duration: cm(fadeS)))
    let l1b = AVMutableVideoCompositionLayerInstruction(assetTrack: t1); l1b.setTransform(xf, at: cm(fadeAt))
    let i2 = AVMutableVideoCompositionInstruction(); i2.timeRange = CMTimeRange(start: cm(fadeAt), duration: cm(fadeS)); i2.layerInstructions = [l2, l1b]

    let vc = AVMutableVideoComposition()
    vc.renderSize = CGSize(width: W, height: H)
    vc.frameDuration = CMTime(value: 1, timescale: 30)
    vc.instructions = [i1, i2]

    let reader = try AVAssetReader(asset: comp)
    let out = AVAssetReaderVideoCompositionOutput(videoTracks: [t1, t2], videoSettings: [kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_420YpCbCr8BiPlanarVideoRange])
    out.videoComposition = vc
    reader.add(out)

    let writer = try AVAssetWriter(outputURL: outURL, fileType: .mp4)
    writer.shouldOptimizeForNetworkUse = true
    let input = AVAssetWriterInput(mediaType: .video, outputSettings: [
      AVVideoCodecKey: AVVideoCodecType.h264, AVVideoWidthKey: W, AVVideoHeightKey: H,
      AVVideoCompressionPropertiesKey: [
        AVVideoAverageBitRateKey: bitrate,
        AVVideoProfileLevelKey: AVVideoProfileLevelH264HighAutoLevel,
        AVVideoMaxKeyFrameIntervalKey: 60,
        AVVideoExpectedSourceFrameRateKey: 30,
      ],
    ])
    input.expectsMediaDataInRealTime = false
    writer.add(input)
    reader.startReading(); writer.startWriting(); writer.startSession(atSourceTime: .zero)
    await withCheckedContinuation { (done: CheckedContinuation<Void, Never>) in
      input.requestMediaDataWhenReady(on: DispatchQueue(label: "enc")) {
        while input.isReadyForMoreMediaData {
          if let b = out.copyNextSampleBuffer() { input.append(b) } else { input.markAsFinished(); done.resume(); return }
        }
      }
    }
    await writer.finishWriting()
    if writer.status != .completed { throw writer.error ?? NSError(domain: "write failed", code: 3) }
    if reader.status == .failed { throw reader.error ?? NSError(domain: "read failed", code: 4) }

    // Poster: the first frame of the finished loop.
    let gen = AVAssetImageGenerator(asset: AVURLAsset(url: outURL))
    gen.requestedTimeToleranceBefore = .zero; gen.requestedTimeToleranceAfter = .zero
    let (img, _) = try await gen.image(at: .zero)
    let dest = CGImageDestinationCreateWithURL(posterURL as CFURL, UTType.jpeg.identifier as CFString, 1, nil)!
    CGImageDestinationAddImage(dest, img, [kCGImageDestinationLossyCompressionQuality: 0.6] as CFDictionary)
    CGImageDestinationFinalize(dest)
    print(String(format: "loop %.2fs (source %.2fs, fade %.2fs)", mainLen, dur, fadeS))
  } catch { failure = error }
  sem.signal()
}
sem.wait()
if let failure { print("error: \(failure)"); exit(1) }
for u in [outURL, posterURL] {
  let size = (try? FileManager.default.attributesOfItem(atPath: u.path)[.size] as? Int) ?? 0
  print("wrote \(u.lastPathComponent): \(size / 1024) KB")
}
