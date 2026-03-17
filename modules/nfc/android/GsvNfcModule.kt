// GsvNfcModule.kt
// GSV – Android NFC implementation using android.nfc (no third-party SDK)
//
// AndroidManifest.xml additions required:
//   <uses-permission android:name="android.permission.NFC" />
//   <uses-feature android:name="android.hardware.nfc" android:required="false" />

package expo.modules.gsvnfc

import android.app.Activity
import android.content.Intent
import android.nfc.NdefMessage
import android.nfc.NfcAdapter
import android.nfc.Tag
import android.nfc.tech.Ndef
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import expo.modules.kotlin.Promise

class GsvNfcModule : Module() {

  private var pendingPromise: Promise? = null
  private var nfcAdapter: NfcAdapter? = null

  override fun definition() = ModuleDefinition {
    Name("GsvNfc")

    // Called once when the module is loaded
    OnCreate {
      val activity = appContext.currentActivity ?: return@OnCreate
      nfcAdapter = NfcAdapter.getDefaultAdapter(activity)
    }

    // Check hardware support
    AsyncFunction("isSupported") {
      nfcAdapter != null
    }

    // Check if NFC is enabled in system settings
    AsyncFunction("isEnabled") {
      nfcAdapter?.isEnabled == true
    }

    // Enable foreground dispatch to catch the next tap
    AsyncFunction("startScan") { _: String, promise: Promise ->
      val activity = appContext.currentActivity
      val adapter = nfcAdapter
      if (adapter == null || activity == null) {
        promise.reject("NFC_UNAVAILABLE", "NFC not available on this device", null)
        return@AsyncFunction
      }
      if (!adapter.isEnabled) {
        promise.reject("NFC_DISABLED", "NFC is disabled. Enable it in device settings.", null)
        return@AsyncFunction
      }
      pendingPromise = promise
      // Foreground dispatch: route NFC intents to this activity
      val intent = Intent(activity, activity::class.java).apply {
        addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP)
      }
      val pendingIntent = android.app.PendingIntent.getActivity(
        activity, 0, intent,
        android.app.PendingIntent.FLAG_MUTABLE or android.app.PendingIntent.FLAG_UPDATE_CURRENT
      )
      adapter.enableForegroundDispatch(activity, pendingIntent, null, null)
    }

    // Handle new intent from foreground dispatch (call from MainActivity.onNewIntent)
    Function("handleIntent") { intentAction: String, tagBytes: ByteArray?, ndefBytes: ByteArray? ->
      if (intentAction != NfcAdapter.ACTION_NDEF_DISCOVERED &&
        intentAction != NfcAdapter.ACTION_TAG_DISCOVERED &&
        intentAction != NfcAdapter.ACTION_TECH_DISCOVERED) return@Function

      val uid = tagBytes?.joinToString("") { "%02x".format(it) } ?: ""
      val records = mutableListOf<String>()

      if (ndefBytes != null) {
        try {
          val msg = NdefMessage(ndefBytes)
          for (record in msg.records) {
            records.add(record.payload.joinToString("") { "%02x".format(it) })
          }
        } catch (_: Exception) {}
      }

      pendingPromise?.resolve(mapOf("uid" to uid, "records" to records))
      pendingPromise = null

      val activity = appContext.currentActivity
      nfcAdapter?.disableForegroundDispatch(activity)
    }

    Function("cancelScan") {
      val activity = appContext.currentActivity
      nfcAdapter?.disableForegroundDispatch(activity)
      pendingPromise?.reject("CANCELLED", "Scan cancelled by user", null)
      pendingPromise = null
    }

    // Emit tag discovered events (for background listening)
    Events("GsvNfc:tagDiscovered")
  }
}
