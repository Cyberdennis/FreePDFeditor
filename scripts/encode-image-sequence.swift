import AVFoundation
import AppKit
import Foundation

let args = CommandLine.arguments
guard args.count == 5 else {
    fputs("Usage: swift encode-image-sequence.swift <frames-dir> <output.mp4> <fps> <count>\\n", stderr)
    exit(2)
}

let framesDir = URL(fileURLWithPath: args[1])
let outputURL = URL(fileURLWithPath: args[2])
let fps = Int32(args[3]) ?? 15
let count = Int(args[4]) ?? 0
let width = 1920
let height = 1080

try? FileManager.default.removeItem(at: outputURL)

let writer = try AVAssetWriter(outputURL: outputURL, fileType: .mp4)
let settings: [String: Any] = [
    AVVideoCodecKey: AVVideoCodecType.h264,
    AVVideoWidthKey: width,
    AVVideoHeightKey: height,
    AVVideoCompressionPropertiesKey: [
        AVVideoAverageBitRateKey: 8_000_000,
        AVVideoProfileLevelKey: AVVideoProfileLevelH264HighAutoLevel
    ]
]

let input = AVAssetWriterInput(mediaType: .video, outputSettings: settings)
input.expectsMediaDataInRealTime = false
let adaptor = AVAssetWriterInputPixelBufferAdaptor(assetWriterInput: input, sourcePixelBufferAttributes: [
    kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_32ARGB,
    kCVPixelBufferWidthKey as String: width,
    kCVPixelBufferHeightKey as String: height
])

guard writer.canAdd(input) else {
    fputs("Cannot add video input\\n", stderr)
    exit(3)
}
writer.add(input)
writer.startWriting()
writer.startSession(atSourceTime: .zero)

func pixelBuffer(from imageURL: URL) -> CVPixelBuffer? {
    guard
        let image = NSImage(contentsOf: imageURL),
        let cgImage = image.cgImage(forProposedRect: nil, context: nil, hints: nil)
    else {
        return nil
    }

    var buffer: CVPixelBuffer?
    let status = CVPixelBufferCreate(kCFAllocatorDefault, width, height, kCVPixelFormatType_32ARGB, [
        kCVPixelBufferCGImageCompatibilityKey: true,
        kCVPixelBufferCGBitmapContextCompatibilityKey: true
    ] as CFDictionary, &buffer)
    guard status == kCVReturnSuccess, let pixelBuffer = buffer else {
        return nil
    }

    CVPixelBufferLockBaseAddress(pixelBuffer, [])
    defer { CVPixelBufferUnlockBaseAddress(pixelBuffer, []) }

    guard
        let baseAddress = CVPixelBufferGetBaseAddress(pixelBuffer),
        let context = CGContext(
            data: baseAddress,
            width: width,
            height: height,
            bitsPerComponent: 8,
            bytesPerRow: CVPixelBufferGetBytesPerRow(pixelBuffer),
            space: CGColorSpaceCreateDeviceRGB(),
            bitmapInfo: CGImageAlphaInfo.noneSkipFirst.rawValue
        )
    else {
        return nil
    }

    context.setFillColor(NSColor.white.cgColor)
    context.fill(CGRect(x: 0, y: 0, width: width, height: height))
    context.draw(cgImage, in: CGRect(x: 0, y: 0, width: width, height: height))
    return pixelBuffer
}

let frameDuration = CMTime(value: 1, timescale: fps)
for index in 0..<count {
    while !input.isReadyForMoreMediaData {
        Thread.sleep(forTimeInterval: 0.01)
    }
    let frameURL = framesDir.appendingPathComponent(String(format: "frame_%04d.jpg", index))
    guard let buffer = pixelBuffer(from: frameURL) else {
        fputs("Could not read frame \\(index)\\n", stderr)
        exit(4)
    }
    let time = CMTimeMultiply(frameDuration, multiplier: Int32(index))
    if !adaptor.append(buffer, withPresentationTime: time) {
        fputs("Could not append frame \\(index)\\n", stderr)
        exit(5)
    }
}

input.markAsFinished()
let semaphore = DispatchSemaphore(value: 0)
writer.finishWriting {
    semaphore.signal()
}
semaphore.wait()

if writer.status != .completed {
    let message = writer.error?.localizedDescription ?? "unknown error"
    fputs("Writer failed: \(message)\n", stderr)
    exit(6)
}

print(outputURL.path)
