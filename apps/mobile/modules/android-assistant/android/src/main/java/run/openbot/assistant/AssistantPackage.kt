package run.openbot.assistant

import android.app.Activity
import android.content.Context
import android.os.Bundle
import expo.modules.core.interfaces.Package
import expo.modules.core.interfaces.ReactActivityLifecycleListener

class AssistantPackage : Package {
  override fun createReactActivityLifecycleListeners(activityContext: Context?): List<ReactActivityLifecycleListener> =
    listOf(
      object : ReactActivityLifecycleListener {
        override fun onCreate(activity: Activity, savedInstanceState: Bundle?) {
          if (activity !is OpenBotAssistActivity) {
            AssistantHeadlessReact.activityCreated(activity)
          }
        }

        override fun onDestroy(activity: Activity) {
          if (activity !is OpenBotAssistActivity) {
            AssistantHeadlessReact.activityDestroyed()
          }
        }
      },
    )
}
