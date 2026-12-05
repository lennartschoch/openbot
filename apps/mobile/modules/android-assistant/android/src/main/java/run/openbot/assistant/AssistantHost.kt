package run.openbot.assistant

import android.app.KeyguardManager
import android.content.Context
import android.content.res.Configuration
import android.os.Handler
import android.os.Looper
import java.lang.ref.WeakReference
import java.util.concurrent.atomic.AtomicLong

internal data class AssistantSessionSnapshot(
  val active: Boolean,
  val sessionId: String?,
  val deviceLocked: Boolean,
)

internal object AssistantHost {
  private val main = Handler(Looper.getMainLooper())
  private val sequence = AtomicLong(0)
  @Volatile private var currentSessionId: String? = null
  @Volatile private var currentDeviceLocked = false
  @Volatile private var latestState: AssistantOverlayState? = null
  private var activeView: WeakReference<AssistantOverlayView>? = null
  private var activeDismiss: (() -> Unit)? = null
  private var sessionListener: ((AssistantSessionSnapshot) -> Unit)? = null
  private var commandListener: ((String, String) -> Unit)? = null

  val snapshot: AssistantSessionSnapshot
    get() {
      val id = currentSessionId
      return AssistantSessionSnapshot(active = id != null, sessionId = id, deviceLocked = currentDeviceLocked)
    }

  fun isDarkTheme(context: Context): Boolean {
    val mode = context.resources.configuration.uiMode and Configuration.UI_MODE_NIGHT_MASK
    return mode == Configuration.UI_MODE_NIGHT_YES
  }

  fun isDeviceLocked(context: Context): Boolean {
    val keyguard = context.getSystemService(Context.KEYGUARD_SERVICE) as? KeyguardManager ?: return false
    return keyguard.isKeyguardLocked
  }

  fun listen(
    onSession: ((AssistantSessionSnapshot) -> Unit)?,
    onCommand: ((String, String) -> Unit)?,
  ) {
    main.post {
      sessionListener = onSession
      commandListener = onCommand
    }
  }

  fun attachSession(
    context: Context,
    view: AssistantOverlayView,
    dismiss: () -> Unit,
  ): String {
    val id = "assistant-${sequence.incrementAndGet()}"
    val dark = isDarkTheme(context)
    val locked = isDeviceLocked(context)
    main.post {
      if (currentSessionId != null && currentSessionId != id) {
        activeDismiss?.invoke()
      }
      currentSessionId = id
      currentDeviceLocked = locked
      activeView = WeakReference(view)
      activeDismiss = dismiss
      val initial = if (locked) {
        AssistantOverlayState.defaultConnecting(dark)
      } else {
        AssistantOverlayState.loadPreview(context, dark)
      }
      latestState = initial
      view.applyState(initial)
      AssistantHeadlessReact.sessionStarted(context)
      sessionListener?.invoke(AssistantSessionSnapshot(active = true, sessionId = id, deviceLocked = locked))
    }
    return id
  }

  fun detachSession(id: String) {
    main.post {
      if (currentSessionId != id) return@post
      currentSessionId = null
      currentDeviceLocked = false
      latestState = null
      activeView = null
      activeDismiss = null
      AssistantHeadlessReact.sessionEnded()
      sessionListener?.invoke(AssistantSessionSnapshot(active = false, sessionId = null, deviceLocked = false))
    }
  }

  fun sendCommand(sessionId: String, command: String) {
    main.post {
      if (currentSessionId != sessionId) return@post
      if (command == "end") {
        commandListener?.invoke(sessionId, command)
        activeDismiss?.invoke()
        return@post
      }
      commandListener?.invoke(sessionId, command)
    }
  }

  fun updateState(context: Context, raw: String) {
    val state = AssistantOverlayState.decode(raw, isDarkTheme(context)) ?: return
    main.post {
      if (currentSessionId == null) return@post
      latestState = state
      activeView?.get()?.applyState(state)
    }
  }

  fun dismiss() {
    main.post {
      activeDismiss?.invoke()
    }
  }
}
