package run.openbot.assistant

import android.app.role.RoleManager
import android.content.Context
import android.content.Intent
import android.os.Build
import android.provider.Settings
import com.facebook.react.bridge.ReactContext
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import org.json.JSONArray
import org.json.JSONObject

private const val SESSION_EVENT = "onAssistantSession"
private const val COMMAND_EVENT = "onAssistantCommand"

class AndroidAssistantModule : Module() {
  private fun contextOrNull(): Context? = appContext.reactContext

  override fun definition() = ModuleDefinition {
    Name("OpenBotAndroidAssistant")

    Events(SESSION_EVENT, COMMAND_EVENT)

    Function("active") {
      val current = AssistantHost.snapshot
      mapOf(
        "active" to current.active,
        "sessionId" to current.sessionId,
        "deviceLocked" to current.deviceLocked,
      )
    }

    Function("ready") {
      (appContext.reactContext as? ReactContext)?.let(AssistantHeadlessReact::jsReady)
    }

    Function("update") { stateJson: String ->
      contextOrNull()?.let { AssistantHost.updateState(it, stateJson) }
      Unit
    }

    Function("savePreview") { previewJson: String ->
      contextOrNull()?.let { AssistantOverlayState.savePreview(it, previewJson) }
      Unit
    }

    Function("clearPreview") {
      contextOrNull()?.let(AssistantOverlayState::clearPreview)
      Unit
    }

    Function("dismiss") {
      AssistantHost.dismiss()
    }

    Function("isDefaultAssistant") {
      val context = contextOrNull() ?: return@Function false
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
        val roleManager = context.getSystemService(RoleManager::class.java)
        if (roleManager != null && roleManager.isRoleAvailable(RoleManager.ROLE_ASSISTANT)) {
          return@Function roleManager.isRoleHeld(RoleManager.ROLE_ASSISTANT)
        }
      }
      val packageName = context.packageName
      val assistant = Settings.Secure.getString(context.contentResolver, "assistant").orEmpty()
      val interaction = Settings.Secure.getString(context.contentResolver, "voice_interaction_service").orEmpty()
      assistant.startsWith("$packageName/") || interaction.startsWith("$packageName/")
    }

    Function("openAssistantSettings") {
      val context = contextOrNull() ?: return@Function false
      val intents = listOf(
        Intent(Settings.ACTION_VOICE_INPUT_SETTINGS),
        Intent(Settings.ACTION_MANAGE_DEFAULT_APPS_SETTINGS),
      )
      for (intent in intents) {
        intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        if (intent.resolveActivity(context.packageManager) != null) {
          context.startActivity(intent)
          return@Function true
        }
      }
      false
    }

    Function("hasBluetoothPermission") {
      val context = contextOrNull() ?: return@Function false
      BluetoothTrust.hasPermission(context)
    }

    Function("connectedBluetoothAudioAddresses") {
      val context = contextOrNull() ?: return@Function emptyList<String>()
      BluetoothTrust.connectedAudioAddresses(context)
    }

    Function("listBluetoothAudioDevices") {
      val context = contextOrNull() ?: return@Function "[]"
      val array = JSONArray()
      for (device in BluetoothTrust.bondedAudioDevices(context)) {
        array.put(
          JSONObject().apply {
            put("address", device.address)
            put("name", device.name)
            put("connected", device.connected)
          },
        )
      }
      array.toString()
    }

    Function("isDeviceLocked") {
      val context = contextOrNull() ?: return@Function false
      AssistantHost.isDeviceLocked(context)
    }

    OnStartObserving {
      AssistantHost.listen(
        onSession = { snapshot ->
          sendEvent(
            SESSION_EVENT,
            mapOf(
              "active" to snapshot.active,
              "sessionId" to snapshot.sessionId,
              "deviceLocked" to snapshot.deviceLocked,
            ),
          )
        },
        onCommand = { sessionId, command ->
          sendEvent(
            COMMAND_EVENT,
            mapOf(
              "sessionId" to sessionId,
              "command" to command,
            ),
          )
        },
      )
    }

    OnStopObserving {
      AssistantHost.listen(null, null)
    }

    OnDestroy {
      AssistantHost.listen(null, null)
    }
  }
}
