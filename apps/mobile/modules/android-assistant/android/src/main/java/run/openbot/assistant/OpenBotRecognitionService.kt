package run.openbot.assistant

import android.content.Intent
import android.speech.RecognitionService
import android.speech.SpeechRecognizer

class OpenBotRecognitionService : RecognitionService() {
  override fun onStartListening(recognizerIntent: Intent?, listener: Callback?) {
    try {
      listener?.error(SpeechRecognizer.ERROR_CLIENT)
    } catch (_: Throwable) {
    }
  }

  override fun onCancel(listener: Callback?) = Unit

  override fun onStopListening(listener: Callback?) = Unit
}
