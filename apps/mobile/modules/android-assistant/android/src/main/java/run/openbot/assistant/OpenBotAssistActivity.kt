package run.openbot.assistant

import android.app.Activity
import android.graphics.Color
import android.graphics.drawable.ColorDrawable
import android.os.Build
import android.os.Bundle
import android.view.WindowManager

class OpenBotAssistActivity : Activity() {
  private var sessionId: String? = null

  override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(savedInstanceState)
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O_MR1) {
      setShowWhenLocked(true)
    } else {
      @Suppress("DEPRECATION")
      window.addFlags(WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED)
    }
    window.setBackgroundDrawable(ColorDrawable(Color.TRANSPARENT))
    val view = AssistantOverlayView(
      context = this,
      onCommand = { command ->
        sessionId?.let { AssistantHost.sendCommand(it, command) }
      },
      onDismissOutside = {
        sessionId?.let { AssistantHost.sendCommand(it, "end") } ?: finish()
      },
    )
    setContentView(view)
    sessionId = AssistantHost.attachSession(this, view) {
      if (!isFinishing && !isDestroyed) finish()
    }
  }

  override fun onDestroy() {
    sessionId?.let(AssistantHost::detachSession)
    sessionId = null
    super.onDestroy()
  }
}
