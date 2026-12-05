package run.openbot.assistant

import android.content.Context
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Paint
import android.graphics.RadialGradient
import android.graphics.RuntimeShader
import android.graphics.Shader
import android.os.Build
import android.os.SystemClock
import android.provider.Settings
import android.view.Choreographer
import android.view.View
import kotlin.math.min
import kotlin.math.sin

private const val ATTACK_PER_SECOND = 8f
private const val RELEASE_PER_SECOND = 2.75f
private const val STILL_LEVEL = 0.25f

private const val AURORA_AGSL = """
uniform float2 resolution;
uniform float time;
uniform float level;
uniform float presence;
uniform float3 c0;
uniform float3 c1;
uniform float3 c2;
uniform float3 c3;

float lobe(float2 uv, float centre, float width, float reach) {
  float dx = (uv.x - centre) / width;
  return exp(-dx * dx) * exp(-uv.y / max(reach, 0.001));
}

float reachOf(float2 uv, float index, float phase) {
  float voice = level * (0.78 + 0.22 * sin(time * 1.8 + index * 1.9));
  float idle = 0.07 + 0.022 * sin(time * 0.9 + index);
  float wave = 1.0 + 0.11 * sin(uv.x * 5.0 + time * 0.95 + phase);
  return presence * (idle + 0.46 * voice) * wave;
}

half4 main(float2 position) {
  float2 uv = float2(position.x / resolution.x, 1.0 - position.y / resolution.y);

  float3 k0 = mix(c0, c1, 0.5 + 0.5 * sin(time * 0.35));
  float3 k1 = mix(c1, c2, 0.5 + 0.5 * sin(time * 0.35 + 1.57));
  float3 k2 = mix(c2, c3, 0.5 + 0.5 * sin(time * 0.35 + 3.14));
  float3 k3 = mix(c3, c0, 0.5 + 0.5 * sin(time * 0.35 + 4.71));

  float w0 = lobe(uv, 0.5 + 0.32 * sin(time * 0.53), 0.35 + 0.055 * sin(time * 0.71), reachOf(uv, 0.0, 0.0));
  float w1 = lobe(uv, 0.5 + 0.37 * sin(time * 0.41 + 2.1), 0.31, reachOf(uv, 1.0, 1.3));
  float w2 = lobe(uv, 0.5 + 0.28 * sin(time * 0.67 + 4.2), 0.29 + 0.045 * sin(time * 0.5), reachOf(uv, 2.0, 2.6));
  float w3 = lobe(uv, 0.5 + 0.18 * sin(time * 0.37 + 1.3), 0.41, reachOf(uv, 3.0, 3.9));

  float weight = w0 + w1 + w2 + w3;
  float3 tint = (k0 * w0 + k1 * w1 + k2 * w2 + k3 * w3) / max(weight, 0.0001);
  float rays = 0.92 + 0.08 * sin(uv.x * 28.0 + 1.8 * sin(uv.x * 7.0 + time * 0.7));
  float alpha = 1.0 - exp(-weight * 1.6);
  alpha = alpha * (1.0 - 0.18 * alpha) * rays;
  alpha = pow(alpha, 1.4);

  float core = exp(-uv.y / (0.035 + 0.05 * level)) * (0.42 + 0.38 * level) * presence;
  tint = mix(tint, min(tint * 1.3 + 0.12, float3(1.0)), core * 0.5);
  alpha = alpha + core * 0.24;

  alpha *= presence * smoothstep(1.0, 0.45, uv.y);
  float noise = fract(sin(dot(position, float2(12.9898, 78.233))) * 43758.5453);
  alpha = clamp(alpha + (noise - 0.5) / 255.0, 0.0, 1.0);
  return half4(half3(tint * alpha), half(alpha));
}
"""

internal class VoiceAuroraView(context: Context) : View(context) {
  private val paint = Paint(Paint.ANTI_ALIAS_FLAG)
  private var palette = AssistantOverlayState.DEFAULT_PALETTE.copyOf()
  private var targetLevel = 0f
  private var smoothedLevel = 0f
  private var presence = 1f
  private var elapsed = 0f
  private var lastFrameMs = 0L
  private var running = false
  private val reducedMotion: Boolean = try {
    Settings.Global.getFloat(context.contentResolver, Settings.Global.ANIMATOR_DURATION_SCALE, 1f) == 0f
  } catch (_: Throwable) {
    false
  }

  private val runtimeShader: Any? = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
    try {
      RuntimeShader(AURORA_AGSL)
    } catch (_: Throwable) {
      null
    }
  } else {
    null
  }

  private val frameCallback = object : Choreographer.FrameCallback {
    override fun doFrame(frameTimeNanos: Long) {
      if (!running) return
      val now = SystemClock.uptimeMillis()
      val dt = if (lastFrameMs == 0L) 0.016f else ((now - lastFrameMs) / 1000f).coerceIn(0.001f, 0.1f)
      lastFrameMs = now
      elapsed += dt
      val rate = if (targetLevel > smoothedLevel) ATTACK_PER_SECOND else RELEASE_PER_SECOND
      smoothedLevel += (targetLevel - smoothedLevel) * min(1f, dt * rate)
      invalidate()
      Choreographer.getInstance().postFrameCallback(this)
    }
  }

  fun update(nextPalette: FloatArray, nextLevel: Float, nextPresence: Float = 1f) {
    if (nextPalette.size == 12) palette = nextPalette.copyOf()
    targetLevel = nextLevel.coerceIn(0f, 1f)
    presence = nextPresence.coerceIn(0f, 1f)
    if (reducedMotion) invalidate()
  }

  override fun onAttachedToWindow() {
    super.onAttachedToWindow()
    if (!reducedMotion && !running) {
      running = true
      lastFrameMs = 0L
      Choreographer.getInstance().postFrameCallback(frameCallback)
    }
  }

  override fun onDetachedFromWindow() {
    running = false
    Choreographer.getInstance().removeFrameCallback(frameCallback)
    super.onDetachedFromWindow()
  }

  override fun onDraw(canvas: Canvas) {
    val w = width.toFloat()
    val h = height.toFloat()
    if (w <= 0f || h <= 0f) return
    val level = if (reducedMotion) STILL_LEVEL else smoothedLevel
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU && runtimeShader is RuntimeShader) {
      runtimeShader.setFloatUniform("resolution", w, h)
      runtimeShader.setFloatUniform("time", elapsed)
      runtimeShader.setFloatUniform("level", level)
      runtimeShader.setFloatUniform("presence", presence)
      runtimeShader.setFloatUniform("c0", palette[0], palette[1], palette[2])
      runtimeShader.setFloatUniform("c1", palette[3], palette[4], palette[5])
      runtimeShader.setFloatUniform("c2", palette[6], palette[7], palette[8])
      runtimeShader.setFloatUniform("c3", palette[9], palette[10], palette[11])
      paint.shader = runtimeShader
      canvas.drawRect(0f, 0f, w, h, paint)
      return
    }
    drawFallback(canvas, w, h, level)
  }

  private fun drawFallback(canvas: Canvas, w: Float, h: Float, level: Float) {
    val centers = floatArrayOf(
      (0.5 + 0.30 * sin(elapsed * 0.53)).toFloat(),
      (0.5 + 0.35 * sin(elapsed * 0.41 + 2.1)).toFloat(),
      (0.5 + 0.25 * sin(elapsed * 0.67 + 4.2)).toFloat(),
      (0.5 + 0.18 * sin(elapsed * 0.37 + 1.3)).toFloat(),
    )
    val radius = (h * (0.95f + 0.85f * level)).coerceAtLeast(h * 0.6f)
    val alpha = ((0.35f + 0.45f * level) * presence * 255f).toInt().coerceIn(0, 220)
    for (i in 0 until 4) {
      val base = i * 3
      val color = Color.argb(
        alpha,
        (palette[base] * 255f).toInt().coerceIn(0, 255),
        (palette[base + 1] * 255f).toInt().coerceIn(0, 255),
        (palette[base + 2] * 255f).toInt().coerceIn(0, 255),
      )
      paint.shader = RadialGradient(
        w * centers[i],
        h,
        radius,
        intArrayOf(color, Color.TRANSPARENT),
        floatArrayOf(0f, 1f),
        Shader.TileMode.CLAMP,
      )
      canvas.drawRect(0f, 0f, w, h, paint)
    }
  }
}
