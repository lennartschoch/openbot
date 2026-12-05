package run.openbot.assistant

import android.Manifest
import android.annotation.SuppressLint
import android.bluetooth.BluetoothClass
import android.bluetooth.BluetoothDevice
import android.bluetooth.BluetoothManager
import android.content.Context
import android.content.pm.PackageManager
import android.media.AudioDeviceInfo
import android.media.AudioManager
import android.os.Build

internal data class BluetoothAudioDevice(
  val address: String,
  val name: String,
  val connected: Boolean,
)

internal object BluetoothTrust {
  private val MAC_REGEX = Regex("^[0-9A-F]{2}(:[0-9A-F]{2}){5}$")
  private val INVALID_MACS = setOf("00:00:00:00:00:00", "02:00:00:00:00:00")

  private val BLUETOOTH_AUDIO_TYPES = buildSet {
    add(AudioDeviceInfo.TYPE_BLUETOOTH_SCO)
    add(AudioDeviceInfo.TYPE_BLUETOOTH_A2DP)
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
      add(AudioDeviceInfo.TYPE_HEARING_AID)
    }
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
      add(AudioDeviceInfo.TYPE_BLE_HEADSET)
      add(AudioDeviceInfo.TYPE_BLE_SPEAKER)
    }
  }

  fun normalizeMac(address: String?): String? {
    val cleaned = address?.trim()?.uppercase() ?: return null
    if (!MAC_REGEX.matches(cleaned) || cleaned in INVALID_MACS) return null
    return cleaned
  }

  fun hasPermission(context: Context): Boolean {
    val permission = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
      Manifest.permission.BLUETOOTH_CONNECT
    } else {
      Manifest.permission.BLUETOOTH
    }
    return context.checkSelfPermission(permission) == PackageManager.PERMISSION_GRANTED
  }

  @SuppressLint("MissingPermission")
  fun connectedAudioAddresses(context: Context): List<String> {
    if (!hasPermission(context)) return emptyList()
    val bonded = bondedDevices(context).mapNotNull { normalizeMac(it.address) }.toSet()
    if (bonded.isEmpty()) return emptyList()
    val audio = context.getSystemService(Context.AUDIO_SERVICE) as? AudioManager ?: return emptyList()
    val active = linkedSetOf<String>()
    val devices = audio.getDevices(AudioManager.GET_DEVICES_OUTPUTS) + audio.getDevices(AudioManager.GET_DEVICES_INPUTS)
    for (device in devices) {
      if (device.type !in BLUETOOTH_AUDIO_TYPES) continue
      if (Build.VERSION.SDK_INT < Build.VERSION_CODES.P) continue
      val mac = normalizeMac(device.address) ?: continue
      if (mac in bonded) active.add(mac)
    }
    return active.toList()
  }

  @SuppressLint("MissingPermission")
  fun bondedAudioDevices(context: Context): List<BluetoothAudioDevice> {
    if (!hasPermission(context)) return emptyList()
    val connected = connectedAudioAddresses(context).toSet()
    val result = mutableListOf<BluetoothAudioDevice>()
    for (device in bondedDevices(context)) {
      val mac = normalizeMac(device.address) ?: continue
      val major = device.bluetoothClass?.majorDeviceClass
      val isAudioLike = major == BluetoothClass.Device.Major.AUDIO_VIDEO ||
        major == BluetoothClass.Device.Major.WEARABLE ||
        major == BluetoothClass.Device.Major.UNCATEGORIZED ||
        mac in connected
      if (!isAudioLike) continue
      val label = device.name?.trim().takeUnless { it.isNullOrEmpty() } ?: mac
      result.add(BluetoothAudioDevice(address = mac, name = label, connected = mac in connected))
    }
    return result.sortedWith(compareByDescending<BluetoothAudioDevice> { it.connected }.thenBy { it.name.lowercase() })
  }

  @SuppressLint("MissingPermission")
  private fun bondedDevices(context: Context): Set<BluetoothDevice> {
    return try {
      val manager = context.getSystemService(Context.BLUETOOTH_SERVICE) as? BluetoothManager
      manager?.adapter?.bondedDevices ?: emptySet()
    } catch (_: SecurityException) {
      emptySet()
    }
  }
}
