package com.aliadeeb.alhamdulillahwallpaper

import android.app.Activity
import android.app.WallpaperManager
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Paint
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.os.Build
import android.os.Bundle
import android.os.SystemClock
import android.util.TypedValue
import android.view.Gravity
import android.view.View
import android.view.WindowInsets
import android.view.WindowInsetsController
import android.view.WindowManager
import android.widget.Button
import android.widget.FrameLayout
import kotlin.math.pow

/**
 * الشاشة الرئيسية للتطبيق: تعرض معاينة حية كاملة الشاشة مطابقة للخلفية الحية
 * وتتيح للمستخدم تعيينها مباشرة على الشاشة الرئيسية وشاشة القفل.
 */
class MainActivity : Activity() {

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        // تفعيل العرض بملء الشاشة
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
            window.attributes.layoutInDisplayCutoutMode =
                WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES
        }

        val rootLayout = FrameLayout(this).apply {
            setBackgroundColor(Color.BLACK)
        }

        val previewView = LivePreviewCanvasView(this)
        rootLayout.addView(
            previewView,
            FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT,
                FrameLayout.LayoutParams.MATCH_PARENT
            )
        )

        val applyButton = Button(this).apply {
            text = getString(R.string.apply_wallpaper_button)
            setTextColor(Color.rgb(255, 0, 0))
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 15f)
            typeface = Typeface.create(Typeface.SANS_SERIF, Typeface.BOLD)
            isAllCaps = false
            setPadding(48, 28, 48, 28)
            background = GradientDrawable().apply {
                setColor(Color.argb(210, 18, 4, 4))
                setStroke(3, Color.rgb(255, 0, 0))
                cornerRadius = 28f
            }
            setShadowLayer(12f, 0f, 0f, Color.rgb(255, 0, 0))
            setOnClickListener {
                openLiveWallpaperPicker()
            }
        }

        val buttonParams = FrameLayout.LayoutParams(
            FrameLayout.LayoutParams.WRAP_CONTENT,
            FrameLayout.LayoutParams.WRAP_CONTENT
        ).apply {
            gravity = Gravity.CENTER_HORIZONTAL or Gravity.BOTTOM
            bottomMargin = 220
        }

        rootLayout.addView(applyButton, buttonParams)
        setContentView(rootLayout)
        enableFullScreenMode()
    }

    private fun enableFullScreenMode() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            window.setDecorFitsSystemWindows(false)
            window.insetsController?.let { controller ->
                controller.hide(WindowInsets.Type.statusBars() or WindowInsets.Type.navigationBars())
                controller.systemBarsBehavior =
                    WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
            }
        } else {
            @Suppress("DEPRECATION")
            window.decorView.systemUiVisibility = (
                View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                    or View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
                    or View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                    or View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                    or View.SYSTEM_UI_FLAG_FULLSCREEN
                    or View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                )
        }
    }

    private fun openLiveWallpaperPicker() {
        val intent = Intent(WallpaperManager.ACTION_CHANGE_LIVE_WALLPAPER).apply {
            putExtra(
                WallpaperManager.EXTRA_LIVE_WALLPAPER_COMPONENT,
                ComponentName(this@MainActivity, AlhamdulillahWallpaperService::class.java)
            )
        }
        try {
            startActivity(intent)
        } catch (_: Exception) {
            val fallback = Intent(WallpaperManager.ACTION_LIVE_WALLPAPER_CHOOSER)
            startActivity(fallback)
        }
    }

    /**
     * عنصر معاينة برمجي يعرض نفس دورة الحركة والتوهج داخل التطبيق بدون صور خارجية.
     */
    private class LivePreviewCanvasView(context: Context) : View(context) {
        private val phrases = arrayOf("الحمدلله", "لئن شكرتم لازيدنكم")
        private val signatureText = "اعداد علي الاديب"
        private val phraseDurationMs = 4200L
        private val pureRedColor = Color.rgb(255, 0, 0)
        private val startTimeMs = SystemClock.uptimeMillis()
        private val arabicTypeface = Typeface.create(Typeface.SANS_SERIF, Typeface.BOLD)

        private val outerGlowPaint = Paint(Paint.ANTI_ALIAS_FLAG or Paint.SUBPIXEL_TEXT_FLAG).apply {
            typeface = arabicTypeface
            textAlign = Paint.Align.CENTER
        }

        private val primaryPaint = Paint(Paint.ANTI_ALIAS_FLAG or Paint.SUBPIXEL_TEXT_FLAG).apply {
            typeface = arabicTypeface
            textAlign = Paint.Align.CENTER
        }

        private val sigGlowPaint = Paint(Paint.ANTI_ALIAS_FLAG or Paint.SUBPIXEL_TEXT_FLAG).apply {
            typeface = arabicTypeface
            textAlign = Paint.Align.LEFT
        }

        private val sigPaint = Paint(Paint.ANTI_ALIAS_FLAG or Paint.SUBPIXEL_TEXT_FLAG).apply {
            typeface = arabicTypeface
            textAlign = Paint.Align.LEFT
        }

        init {
            setLayerType(LAYER_TYPE_HARDWARE, null)
        }

        override fun onDraw(canvas: Canvas) {
            super.onDraw(canvas)
            val w = width.toFloat()
            val h = height.toFloat()
            if (w <= 0f || h <= 0f) return

            canvas.drawColor(Color.BLACK)

            val elapsed = SystemClock.uptimeMillis() - startTimeMs
            val totalCycle = phraseDurationMs * phrases.size
            val cyclePos = ((elapsed % totalCycle) + totalCycle) % totalCycle
            val index = (cyclePos / phraseDurationMs).toInt().coerceIn(0, phrases.lastIndex)
            val progress = ((cyclePos % phraseDurationMs).toFloat() / phraseDurationMs).coerceIn(0f, 1f)

            val phrase = phrases[index]
            val minSize = (w * 0.036f).coerceIn(28f, 48f)
            val refMax = if (phrase.length <= 10) w * 0.175f else w * 0.115f
            primaryPaint.textSize = refMax
            val measured = primaryPaint.measureText(phrase).coerceAtLeast(1f)
            val maxAllowed = w * 0.88f
            val maxSize = if (measured > maxAllowed) refMax * (maxAllowed / measured) else refMax

            val ease = 1f - (1f - progress).pow(1.65f)
            val currentSize = minSize + (maxSize - minSize) * ease

            val alphaFactor = when {
                progress < 0.08f -> progress / 0.08f
                progress > 0.72f -> 1f - ((progress - 0.72f) / 0.28f).pow(1.4f)
                else -> 1f
            }.coerceIn(0f, 1f)

            val alpha = (alphaFactor * 255f).toInt().coerceIn(0, 255)
            if (alpha > 0) {
                val centerX = w / 2f
                val upperY = h * 0.23f

                outerGlowPaint.textSize = currentSize
                outerGlowPaint.color = Color.argb((alpha * 0.45f).toInt(), 255, 0, 0)
                outerGlowPaint.setShadowLayer(
                    (currentSize * 0.42f).coerceIn(14f, 52f),
                    0f,
                    0f,
                    Color.argb((alpha * 0.85f).toInt(), 255, 0, 0)
                )

                primaryPaint.textSize = currentSize
                primaryPaint.color = Color.argb(alpha, 255, 0, 0)
                primaryPaint.setShadowLayer(
                    (currentSize * 0.18f).coerceIn(8f, 24f),
                    0f,
                    0f,
                    Color.argb(alpha, 255, 30, 30)
                )

                val fm = primaryPaint.fontMetrics
                val baseline = upperY - (fm.ascent + fm.descent) / 2f
                canvas.drawText(phrase, centerX, baseline, outerGlowPaint)
                canvas.drawText(phrase, centerX, baseline, primaryPaint)
            }

            val sigSize = (w * 0.036f).coerceIn(28f, 44f)
            val sigX = w * 0.055f
            val sigY = h - (h * 0.065f)

            sigGlowPaint.textSize = sigSize
            sigGlowPaint.color = Color.argb(125, 255, 0, 0)
            sigGlowPaint.setShadowLayer(22f, 0f, 0f, Color.argb(215, 255, 0, 0))

            sigPaint.textSize = sigSize
            sigPaint.color = pureRedColor
            sigPaint.setShadowLayer(10f, 0f, 0f, Color.argb(240, 255, 25, 25))

            canvas.drawText(signatureText, sigX, sigY, sigGlowPaint)
            canvas.drawText(signatureText, sigX, sigY, sigPaint)

            postInvalidateOnAnimation()
        }
    }
}
