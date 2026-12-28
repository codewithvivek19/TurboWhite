// swift film/encode.swift FRAMES_DIR sound.wav|- OUT.mp4 WIDTH HEIGHT BITRATE
// Puts the frames and the sound together as an H.264 / AAC file with its index at the front, using only what is on a Mac.
import AVFoundation
import CoreImage
import Foundation
let a = CommandLine.arguments, dir = URL(fileURLWithPath: a[1]), wav = URL(fileURLWithPath: a[2]), out = URL(fileURLWithPath: a[3]), w = Int(a[4])!, h = Int(a[5])!, rate = Int(a[6])!, fps: Int32 = 30
let files = try FileManager.default.contentsOfDirectory(at: dir, includingPropertiesForKeys: nil).filter { $0.pathExtension == "jpg" }.sorted { $0.lastPathComponent < $1.lastPathComponent }
try? FileManager.default.removeItem(at: out)
let writer = try AVAssetWriter(outputURL: out, fileType: .mp4); writer.shouldOptimizeForNetworkUse = true
let color: [String: Any] = [AVVideoColorPrimariesKey: AVVideoColorPrimaries_ITU_R_709_2, AVVideoTransferFunctionKey: AVVideoTransferFunction_ITU_R_709_2, AVVideoYCbCrMatrixKey: AVVideoYCbCrMatrix_ITU_R_709_2]
let v = AVAssetWriterInput(mediaType: .video, outputSettings: [AVVideoCodecKey: AVVideoCodecType.h264, AVVideoWidthKey: w, AVVideoHeightKey: h, AVVideoColorPropertiesKey: color,
  AVVideoCompressionPropertiesKey: [AVVideoAverageBitRateKey: rate, AVVideoProfileLevelKey: AVVideoProfileLevelH264HighAutoLevel, AVVideoMaxKeyFrameIntervalKey: 60, AVVideoAllowFrameReorderingKey: true, AVVideoH264EntropyModeKey: AVVideoH264EntropyModeCABAC, AVVideoExpectedSourceFrameRateKey: 30]])
let px = AVAssetWriterInputPixelBufferAdaptor(assetWriterInput: v, sourcePixelBufferAttributes: [kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_32BGRA, kCVPixelBufferWidthKey as String: w, kCVPixelBufferHeightKey as String: h])
let s = AVAssetWriterInput(mediaType: .audio, outputSettings: [AVFormatIDKey: kAudioFormatMPEG4AAC, AVSampleRateKey: 48000, AVNumberOfChannelsKey: 2, AVEncoderBitRateKey: 160000])
v.expectsMediaDataInRealTime = false; s.expectsMediaDataInRealTime = false; let mute = a[2] == "-"
writer.add(v); if !mute { writer.add(s) }
let reader = mute ? nil : try AVAssetReader(asset: AVURLAsset(url: wav)), track = mute ? nil : AVAssetReaderTrackOutput(track: reader!.asset.tracks(withMediaType: .audio)[0], outputSettings: [AVFormatIDKey: kAudioFormatLinearPCM, AVLinearPCMBitDepthKey: 16, AVLinearPCMIsFloatKey: false, AVLinearPCMIsBigEndianKey: false, AVLinearPCMIsNonInterleaved: false])
if let reader, let track { reader.add(track); reader.startReading() }; writer.startWriting(); writer.startSession(atSourceTime: .zero)
let srgb = CGColorSpace(name: CGColorSpace.sRGB)!, ctx = CIContext(options: [.workingColorSpace: srgb]), group = DispatchGroup()
group.enter(); var n = 0
v.requestMediaDataWhenReady(on: DispatchQueue(label: "v")) {
  while v.isReadyForMoreMediaData {
    if n >= files.count { v.markAsFinished(); group.leave(); return }
    autoreleasepool {
      var im = CIImage(contentsOf: files[n], options: [.colorSpace: srgb])!; let k = CGFloat(w) / im.extent.width
      if k != 1 { im = im.applyingFilter("CILanczosScaleTransform", parameters: ["inputScale": k, "inputAspectRatio": 1]) }
      var b: CVPixelBuffer?; CVPixelBufferPoolCreatePixelBuffer(nil, px.pixelBufferPool!, &b)
      ctx.render(im, to: b!, bounds: CGRect(x: 0, y: 0, width: w, height: h), colorSpace: srgb); px.append(b!, withPresentationTime: CMTime(value: CMTimeValue(n), timescale: fps)); n += 1
    }
  }
}
if !mute { group.enter()
s.requestMediaDataWhenReady(on: DispatchQueue(label: "s")) { while s.isReadyForMoreMediaData { if let b = track!.copyNextSampleBuffer() { s.append(b) } else { s.markAsFinished(); group.leave(); return } } } }
group.wait(); let done = DispatchSemaphore(value: 0); writer.finishWriting { done.signal() }; done.wait()
print(files.count, "frames", writer.status == .completed ? "ok" : String(describing: writer.error), (try? FileManager.default.attributesOfItem(atPath: out.path)[.size] as? Int) ?? 0)
