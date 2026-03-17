// GsvNfcModule.swift
// GSV – iOS CoreNFC implementation (no third-party SDK)
//
// Info.plist (added automatically via app.json / config plugin):
//   NFCReaderUsageDescription
// Entitlement:
//   com.apple.developer.nfc.readersession.formats = [NDEF, TAG]

import Foundation
import CoreNFC
import ExpoModulesCore

// ---------------------------------------------------------------------------
// MARK: – Expo Module (entry point, wires into JS)
// ---------------------------------------------------------------------------

public class GsvNfcModule: Module {
  // The actual NFC work is done by a separate NSObject subclass so it can
  // legally conform to NFCTagReaderSessionDelegate (which requires NSObject).
  private let manager = NFCManager()

  public func definition() -> ModuleDefinition {
    Name("GsvNfc")

    AsyncFunction("isSupported") { () -> Bool in
      NFCTagReaderSession.readingAvailable
    }

    // NOTE: The promise is stored first, then session creation is dispatched
    // to the main thread. NFCTagReaderSession must be created and begin()
    // called from the main thread to avoid entitlement/security errors.
    AsyncFunction("startScan") { (alertMessage: String, promise: Promise) in
      self.manager.startScan(alertMessage: alertMessage, promise: promise)
    }

    Function("cancelScan") {
      self.manager.cancelScan()
    }
  }
}

// ---------------------------------------------------------------------------
// MARK: – NFC Manager (NSObject subclass → can be NFC delegate)
// ---------------------------------------------------------------------------

private class NFCManager: NSObject, NFCTagReaderSessionDelegate {
  private var session: NFCTagReaderSession?
  private var pendingPromise: Promise?

  func startScan(alertMessage: String, promise: Promise) {
    guard NFCTagReaderSession.readingAvailable else {
      promise.reject("NFC_UNAVAILABLE", "This device does not support NFC")
      return
    }

    // Invalidate any existing session before starting a new one
    session?.invalidate()
    session = nil
    pendingPromise = promise

    // NFCTagReaderSession MUST be created and begin() called on the main
    // thread – creating it on a background queue causes readerErrorSecurityViolation
    // ("Missing required entitlement") even when the entitlement is present.
    DispatchQueue.main.async { [weak self] in
      guard let self else { return }
      // ISO 14443 = Mifare / NFC-A/B (most warehouse & access tags)
      // ISO 15693 = vicinity cards (HF RFID)
      // .iso18092 (FeliCa/NFC-F) is omitted: requires extra entitlement
      // approval in some regions and is not used by GSV equipment.
      self.session = NFCTagReaderSession(
        pollingOption: [.iso14443, .iso15693],
        delegate: self,
        queue: .main
      )
      self.session?.alertMessage = alertMessage
      self.session?.begin()
    }
  }

  func cancelScan() {
    session?.invalidate()
    session = nil
    pendingPromise?.reject("CANCELLED", "Scan cancelled by user")
    pendingPromise = nil
  }

  // MARK: NFCTagReaderSessionDelegate

  func tagReaderSessionDidBecomeActive(_ session: NFCTagReaderSession) {}

  func tagReaderSession(_ session: NFCTagReaderSession, didDetect tags: [NFCTag]) {
    guard let tag = tags.first else { return }

    session.connect(to: tag) { [weak self] error in
      guard let self else { return }
      if let error {
        session.invalidate(errorMessage: error.localizedDescription)
        self.pendingPromise?.reject("CONNECTION_ERROR", error.localizedDescription)
        self.pendingPromise = nil
        return
      }

      // Extract UID and a castable NFCNDEFTag reference
      var uid = ""
      var ndefTag: (any NFCNDEFTag)?

      switch tag {
      case .iso7816(let t):
        uid = t.identifier.hexString
        ndefTag = t
      case .miFare(let t):
        uid = t.identifier.hexString
        ndefTag = t
      case .iso15693(let t):
        uid = t.identifier.hexString
        ndefTag = t
      case .feliCa(let t):
        uid = t.currentIDm.hexString
        ndefTag = t
      @unknown default:
        break
      }

      guard let ndef = ndefTag else {
        session.invalidate()
        self.resolve(uid: uid, records: [], session: session)
        return
      }

      ndef.readNDEF { [weak self] message, _ in
        let records = message?.records.map { $0.payload.hexString } ?? []
        session.invalidate()
        self?.resolve(uid: uid, records: records, session: nil)
      }
    }
  }

  func tagReaderSession(_ session: NFCTagReaderSession, didInvalidateWithError error: Error) {
    defer { pendingPromise = nil }

    guard let nfcErr = error as? NFCReaderError else {
      pendingPromise?.reject("SESSION_ERROR", error.localizedDescription)
      return
    }

    switch nfcErr.code {
    case .readerSessionInvalidationErrorUserCanceled:
      pendingPromise?.reject("CANCELLED", "User cancelled NFC scan")

    case .readerSessionInvalidationErrorSessionTimeout:
      pendingPromise?.reject("TIMEOUT", "NFC session timed out")

    case .readerSessionInvalidationErrorSystemIsBusy:
      pendingPromise?.reject("BUSY", "NFC system is busy – try again")

    default:
      // Include the numeric error code to help with remote diagnosis.
      // readerErrorSecurityViolation (2) = "Missing required entitlement"
      let msg = "\(error.localizedDescription) [code \(nfcErr.code.rawValue)]"
      pendingPromise?.reject("NFC_ERROR_\(nfcErr.code.rawValue)", msg)
    }
  }

  // MARK: Helpers

  private func resolve(uid: String, records: [String], session: NFCTagReaderSession?) {
    session?.invalidate()
    pendingPromise?.resolve(["uid": uid, "records": records])
    pendingPromise = nil
  }
}

// ---------------------------------------------------------------------------
// MARK: – Data helpers
// ---------------------------------------------------------------------------

private extension Data {
  var hexString: String {
    map { String(format: "%02x", $0) }.joined()
  }
}

