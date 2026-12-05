package run.openbot.assistant

import android.content.Context
import android.graphics.Color
import android.graphics.drawable.ColorDrawable
import android.os.Bundle
import android.service.voice.VoiceInteractionSession
import android.view.View
import android.view.WindowManager

class OpenBotVoiceInteractionSession(context: Context) : VoiceInteractionSession(context) {
  private var overlayView: AssistantOverlayView? = null
  private var sessionId: String? = null

  private fun configureWindow() {
    window?.window?.apply {
      setBackgroundDrawable(ColorDrawable(Color.TRANSPARENT))
      @Suppress("DEPRECATION")
      addFlags(WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED)
    }
  }

  override fun onPrepareShow(args: Bundle?, showFlags: Int) {
    super.onPrepareShow(args, showFlags)
    configureWindow()
  }

  override fun onCreateContentView(): View {
    val view = AssistantOverlayView(
      context = context,
      onCommand = { command ->
        sessionId?.let { AssistantHost.sendCommand(it, command) }
      },
      onDismissOutside = {
        sessionId?.let { AssistantHost.sendCommand(it, "end") } ?: hide()
      },
    )
    overlayView = view
    return view
  }

  override fun onShow(args: Bundle?, showFlags: Int) {
    super.onShow(args, showFlags)
    configureWindow()
    val view = overlayView ?: return
    sessionId?.let(AssistantHost::detachSession)
    sessionId = AssistantHost.attachSession(context, view) {
      hide()
    }
  }

  override fun onHide() {
    super.onHide()
    sessionId?.let(AssistantHost::detachSession)
    sessionId = null
  }

  override fun onDestroy() {
    sessionId?.let(AssistantHost::detachSession)
    sessionId = null
    overlayView = null
    super.onDestroy()
  }
}
