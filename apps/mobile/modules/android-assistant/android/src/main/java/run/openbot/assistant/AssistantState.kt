package run.openbot.assistant

import android.content.Context
import android.graphics.Color
import org.json.JSONArray
import org.json.JSONObject

internal data class AssistantOverlayState(
  val title: String,
  val caption: String,
  val avatarUri: String?,
  val palette: FloatArray,
  val accentFill: Int?,
  val accentGlyph: Int?,
  val trailingMode: String,
  val trailingLabel: String,
  val centerMode: String,
  val centerLabel: String,
  val centerPressable: Boolean,
  val closeLabel: String,
  val level: Float,
  val dark: Boolean,
  val locked: Boolean,
) {
  companion object {
    private const val PREFS_NAME = "openbot_assistant_preview"
    private const val PREFS_KEY = "preview"

    val DEFAULT_PALETTE = floatArrayOf(
      0.41f, 0.38f, 0.95f,
      0.62f, 0.44f, 0.96f,
      0.28f, 0.56f, 0.94f,
      0.48f, 0.32f, 0.88f,
    )

    fun defaultConnecting(dark: Boolean): AssistantOverlayState = AssistantOverlayState(
      title = "OpenBot",
      caption = "",
      avatarUri = null,
      palette = DEFAULT_PALETTE.copyOf(),
      accentFill = Color.parseColor("#6960F1"),
      accentGlyph = Color.WHITE,
      trailingMode = "none",
      trailingLabel = "",
      centerMode = "spinner",
      centerLabel = "",
      centerPressable = false,
      closeLabel = "Close",
      level = 0f,
      dark = dark,
      locked = false,
    )

    fun decode(raw: String, fallbackDark: Boolean): AssistantOverlayState? {
      return try {
        val json = JSONObject(raw)
        val palette = parsePalette(json.optJSONArray("palette")) ?: DEFAULT_PALETTE.copyOf()
        AssistantOverlayState(
          title = json.optString("title", "OpenBot").ifEmpty { "OpenBot" },
          caption = json.optString("caption", ""),
          avatarUri = json.optString("avatarUri", "").ifEmpty { null },
          palette = palette,
          accentFill = parseColor(json.optString("accentFill", "")),
          accentGlyph = parseColor(json.optString("accentGlyph", "")),
          trailingMode = json.optString("trailingMode", "none"),
          trailingLabel = json.optString("trailingLabel", ""),
          centerMode = json.optString("centerMode", "spinner"),
          centerLabel = json.optString("centerLabel", ""),
          centerPressable = json.optBoolean("centerPressable", false),
          closeLabel = json.optString("closeLabel", "Close").ifEmpty { "Close" },
          level = json.optDouble("level", 0.0).toFloat().coerceIn(0f, 1f),
          dark = if (json.has("dark")) json.optBoolean("dark", fallbackDark) else fallbackDark,
          locked = json.optBoolean("locked", false),
        )
      } catch (_: Throwable) {
        null
      }
    }

    fun savePreview(context: Context, raw: String) {
      context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        .edit()
        .putString(PREFS_KEY, raw)
        .apply()
    }

    fun clearPreview(context: Context) {
      context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        .edit()
        .remove(PREFS_KEY)
        .apply()
    }

    fun loadPreview(context: Context, fallbackDark: Boolean): AssistantOverlayState {
      val raw = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE).getString(PREFS_KEY, null)
      return raw?.let { decode(it, fallbackDark) } ?: defaultConnecting(fallbackDark)
    }

    private fun parseColor(value: String): Int? {
      if (value.isEmpty()) return null
      return try {
        Color.parseColor(value)
      } catch (_: IllegalArgumentException) {
        null
      }
    }

    private fun parsePalette(array: JSONArray?): FloatArray? {
      if (array == null || array.length() != 12) return null
      val out = FloatArray(12)
      for (i in 0 until 12) {
        val v = array.optDouble(i, Double.NaN)
        if (v.isNaN()) return null
        out[i] = v.toFloat().coerceIn(0f, 1f)
      }
      return out
    }
  }
}
