package run.openbot.assistant

import android.content.Context
import android.content.res.ColorStateList
import android.graphics.BitmapFactory
import android.graphics.Color
import android.graphics.Outline
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.net.Uri
import android.os.Build
import android.text.TextUtils
import android.util.TypedValue
import android.view.Gravity
import android.view.View
import android.view.ViewOutlineProvider
import android.view.WindowInsets
import android.widget.FrameLayout
import android.widget.ImageButton
import android.widget.ImageView
import android.widget.LinearLayout
import android.widget.ProgressBar
import android.widget.TextView
import java.io.File

internal class AssistantOverlayView(
  context: Context,
  private val onCommand: (String) -> Unit,
  private val onDismissOutside: () -> Unit,
) : FrameLayout(context) {
  private val density = context.resources.displayMetrics.density
  private val pill: FrameLayout
  private val pillBackground = GradientDrawable()
  private val auroraView: VoiceAuroraView
  private val avatarView: ImageView
  private val titleView: TextView
  private val captionView: TextView
  private val trailingButton: ImageButton
  private val centerContainer: FrameLayout
  private val centerButton: ImageButton
  private val centerSpinner: ProgressBar
  private val closeButton: ImageButton
  private var loadedAvatarUri: String? = null
  private var currentTrailingMode = "none"
  private var currentCenterMode = "spinner"

  init {
    setBackgroundColor(Color.TRANSPARENT)
    isClickable = true
    setOnClickListener { onDismissOutside() }

    val pillHeight = dp(64)
    val pillRadius = dp(32).toFloat()
    pill = FrameLayout(context).apply {
      isClickable = true
      elevation = dp(12).toFloat()
      background = pillBackground
      clipToOutline = true
      outlineProvider = object : ViewOutlineProvider() {
        override fun getOutline(view: View, outline: Outline) {
          outline.setRoundRect(0, 0, view.width, view.height, pillRadius)
        }
      }
    }
    pillBackground.cornerRadius = pillRadius

    auroraView = VoiceAuroraView(context)
    pill.addView(
      auroraView,
      LayoutParams(LayoutParams.MATCH_PARENT, LayoutParams.MATCH_PARENT),
    )

    val row = LinearLayout(context).apply {
      orientation = LinearLayout.HORIZONTAL
      gravity = Gravity.CENTER_VERTICAL
      setPadding(dp(12), 0, dp(12), 0)
    }

    val avatarSize = dp(40)
    avatarView = ImageView(context).apply {
      scaleType = ImageView.ScaleType.CENTER_CROP
      clipToOutline = true
      outlineProvider = object : ViewOutlineProvider() {
        override fun getOutline(view: View, outline: Outline) {
          outline.setOval(0, 0, view.width, view.height)
        }
      }
    }
    row.addView(
      avatarView,
      LinearLayout.LayoutParams(avatarSize, avatarSize).apply {
        marginEnd = dp(8)
      },
    )

    val textColumn = LinearLayout(context).apply {
      orientation = LinearLayout.VERTICAL
      gravity = Gravity.CENTER_VERTICAL
    }
    titleView = TextView(context).apply {
      setTextSize(TypedValue.COMPLEX_UNIT_SP, 14f)
      typeface = Typeface.create(Typeface.SANS_SERIF, Typeface.BOLD)
      maxLines = 1
      ellipsize = TextUtils.TruncateAt.END
    }
    captionView = TextView(context).apply {
      setTextSize(TypedValue.COMPLEX_UNIT_SP, 12f)
      maxLines = 1
      ellipsize = TextUtils.TruncateAt.END
      accessibilityLiveRegion = View.ACCESSIBILITY_LIVE_REGION_POLITE
    }
    textColumn.addView(titleView)
    textColumn.addView(captionView)
    row.addView(
      textColumn,
      LinearLayout.LayoutParams(0, LayoutParams.WRAP_CONTENT, 1f).apply {
        marginEnd = dp(8)
      },
    )

    val buttonSize = dp(40)
    trailingButton = createBarButton().apply {
      visibility = View.GONE
      setOnClickListener {
        when (currentTrailingMode) {
          "send" -> onCommand("sendNow")
          "stop" -> onCommand("interrupt")
        }
      }
    }
    row.addView(
      trailingButton,
      LinearLayout.LayoutParams(buttonSize, buttonSize).apply {
        marginEnd = dp(8)
      },
    )

    centerContainer = FrameLayout(context)
    centerButton = createBarButton().apply {
      setOnClickListener {
        if (currentCenterMode == "mic" || currentCenterMode == "micOff") {
          onCommand("toggleMute")
        }
      }
    }
    centerSpinner = ProgressBar(context).apply {
      isIndeterminate = true
      visibility = View.GONE
    }
    centerContainer.addView(centerButton, LayoutParams(LayoutParams.MATCH_PARENT, LayoutParams.MATCH_PARENT))
    centerContainer.addView(
      centerSpinner,
      LayoutParams(dp(20), dp(20), Gravity.CENTER),
    )
    row.addView(
      centerContainer,
      LinearLayout.LayoutParams(buttonSize, buttonSize).apply {
        marginEnd = dp(8)
      },
    )

    closeButton = createBarButton().apply {
      setImageResource(R.drawable.openbot_assistant_close)
      setOnClickListener { onCommand("end") }
    }
    row.addView(closeButton, LinearLayout.LayoutParams(buttonSize, buttonSize))

    pill.addView(row, LayoutParams(LayoutParams.MATCH_PARENT, LayoutParams.MATCH_PARENT))

    val pillParams = LayoutParams(LayoutParams.MATCH_PARENT, pillHeight, Gravity.BOTTOM).apply {
      leftMargin = dp(12)
      rightMargin = dp(12)
      bottomMargin = dp(20)
    }
    addView(pill, pillParams)

    setOnApplyWindowInsetsListener { _, insets ->
      val bottomInset = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
        insets.getInsets(WindowInsets.Type.systemBars()).bottom
      } else {
        @Suppress("DEPRECATION")
        insets.systemWindowInsetBottom
      }
      val params = pill.layoutParams as LayoutParams
      params.bottomMargin = bottomInset + dp(16)
      pill.layoutParams = params
      insets
    }
  }

  fun applyState(state: AssistantOverlayState) {
    val foreground = if (state.dark) Color.parseColor("#F5F5F7") else Color.parseColor("#141418")
    val mutedForeground = Color.argb(
      179,
      Color.red(foreground),
      Color.green(foreground),
      Color.blue(foreground),
    )
    val surface = if (state.dark) Color.parseColor("#F016161C") else Color.parseColor("#F5FFFFFF")
    val border = if (state.dark) Color.parseColor("#2EFFFFFF") else Color.parseColor("#24000000")
    val buttonFill = Color.argb(
      41,
      Color.red(foreground),
      Color.green(foreground),
      Color.blue(foreground),
    )

    pillBackground.setColor(surface)
    pillBackground.setStroke(dp(1), border)

    auroraView.update(state.palette, state.level, 1f)

    titleView.text = state.title
    titleView.setTextColor(foreground)
    captionView.text = state.caption
    captionView.setTextColor(mutedForeground)
    captionView.visibility = if (state.caption.isEmpty()) View.GONE else View.VISIBLE

    updateAvatar(state.avatarUri, state.locked, foreground, buttonFill)

    currentTrailingMode = state.trailingMode
    when (state.trailingMode) {
      "send" -> {
        trailingButton.visibility = View.VISIBLE
        trailingButton.setImageResource(R.drawable.openbot_assistant_arrow_up)
        trailingButton.contentDescription = state.trailingLabel
        styleCircleButton(trailingButton, buttonFill, foreground)
      }
      "stop" -> {
        trailingButton.visibility = View.VISIBLE
        trailingButton.setImageResource(R.drawable.openbot_assistant_stop)
        trailingButton.contentDescription = state.trailingLabel
        styleCircleButton(trailingButton, buttonFill, foreground)
      }
      else -> {
        trailingButton.visibility = View.GONE
      }
    }

    currentCenterMode = state.centerMode
    centerButton.isEnabled = state.centerPressable
    centerButton.alpha = if (state.centerPressable || state.centerMode == "spinner") 1f else 0.45f
    centerButton.contentDescription = state.centerLabel
    styleCircleButton(centerButton, buttonFill, foreground)
    when (state.centerMode) {
      "spinner" -> {
        centerButton.setImageDrawable(null)
        centerSpinner.visibility = View.VISIBLE
        centerSpinner.indeterminateTintList = ColorStateList.valueOf(foreground)
      }
      "micOff" -> {
        centerSpinner.visibility = View.GONE
        centerButton.setImageResource(R.drawable.openbot_assistant_mic_off)
      }
      "lock" -> {
        centerSpinner.visibility = View.GONE
        centerButton.setImageResource(R.drawable.openbot_assistant_lock)
      }
      else -> {
        centerSpinner.visibility = View.GONE
        centerButton.setImageResource(R.drawable.openbot_assistant_mic)
      }
    }

    val closeBg = state.accentFill ?: buttonFill
    val closeFg = state.accentGlyph ?: foreground
    closeButton.contentDescription = state.closeLabel
    styleCircleButton(closeButton, closeBg, closeFg)
  }

  private fun updateAvatar(uri: String?, locked: Boolean, foreground: Int, buttonFill: Int) {
    if (locked || uri.isNullOrEmpty()) {
      loadedAvatarUri = null
      avatarView.background = circleDrawable(buttonFill)
      avatarView.setPadding(dp(10), dp(10), dp(10), dp(10))
      avatarView.imageTintList = ColorStateList.valueOf(foreground)
      avatarView.setImageResource(if (locked) R.drawable.openbot_assistant_lock else R.drawable.openbot_assistant_mic)
      return
    }
    if (loadedAvatarUri == uri) return
    val path = if (uri.startsWith("file:")) Uri.parse(uri).path else uri
    val file = path?.let(::File)
    val bitmap = if (file != null && file.exists()) BitmapFactory.decodeFile(file.absolutePath) else null
    if (bitmap != null) {
      loadedAvatarUri = uri
      avatarView.background = null
      avatarView.setPadding(0, 0, 0, 0)
      avatarView.imageTintList = null
      avatarView.setImageBitmap(bitmap)
    } else {
      loadedAvatarUri = null
      avatarView.background = circleDrawable(buttonFill)
      avatarView.setPadding(dp(10), dp(10), dp(10), dp(10))
      avatarView.imageTintList = ColorStateList.valueOf(foreground)
      avatarView.setImageResource(R.drawable.openbot_assistant_mic)
    }
  }

  private fun createBarButton(): ImageButton = ImageButton(context).apply {
    scaleType = ImageView.ScaleType.CENTER_INSIDE
    setPadding(dp(10), dp(10), dp(10), dp(10))
  }

  private fun styleCircleButton(button: ImageButton, fill: Int, tint: Int) {
    button.background = circleDrawable(fill)
    button.imageTintList = ColorStateList.valueOf(tint)
  }

  private fun circleDrawable(color: Int): GradientDrawable = GradientDrawable().apply {
    shape = GradientDrawable.OVAL
    setColor(color)
  }

  private fun dp(value: Int): Int = (value * density + 0.5f).toInt()
}
