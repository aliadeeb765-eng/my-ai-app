package com.aliadeeb.alhamdulillahwallpaper

import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Paint
import android.graphics.Typeface
import android.os.Build
import android.os.Handler
import android.os.Looper
import android.os.SystemClock
import android.service.wallpaper.WallpaperService
import android.view.Choreographer
import android.view.SurfaceHolder
import kotlin.math.pow

/**
 * خدمة الخلفية الحية (Live Wallpaper) للشاشة الرئيسية وشاشة القفل.
 * ترسم الخلفية كاملة الشاشة برمجياً عبر Canvas دون استخدام أي صور خارجية.
 */
class AlhamdulillahWallpaperService : WallpaperService() {

    override fun onCreateEngine(): Engine = AlhamdulillahEngine()

    inner class AlhamdulillahEngine : Engine() {

        private val phrases = arrayOf(
            "الحمدلله",
            "لئن شكرتم لازيدنكم"
        )
        private val signatureText = "اعداد علي الاديب"

        // مدة عرض وتكبير واختفاء كل عبارة بالملي ثانية
        private val phraseDurationMs = 4200L
        private val pureRedColor = Color.rgb(255, 0, 0) // #FF0000

        private val mainHandler = Handler(Looper.getMainLooper())
        private val choreographer: Choreographer by lazy { Choreographer.getInstance() }

        private var isVisible = false
        private var surfaceWidth = 0
        private var surfaceHeight = 0
        private var startTimeMs = SystemClock.uptimeMillis()

        // خط عربي واضح مدمج في النظام (Noto Naskh/Sans Arabic Bold)
        private val arabicTypeface: Typeface = Typeface.create(Typeface.SANS_SERIF, Typeface.BOLD)

        private val outerGlowPaint = Paint(Paint.ANTI_ALIAS_FLAG or Paint.SUBPIXEL_TEXT_FLAG).apply {
            color = pureRedColor
            typeface = arabicTypeface
            textAlign = Paint.Align.CENTER
            isDither = true
        }

        private val primaryTextPaint = Paint(Paint.ANTI_ALIAS_FLAG or Paint.SUBPIXEL_TEXT_FLAG).apply {
            color = pureRedColor
            typeface = arabicTypeface
            textAlign = Paint.Align.CENTER
            isDither = true
        }

        private val signatureGlowPaint = Paint(Paint.ANTI_ALIAS_FLAG or Paint.SUBPIXEL_TEXT_FLAG).apply {
            color = pureRedColor
            typeface = arabicTypeface
            textAlign = Paint.Align.LEFT
            isDither = true
        }

        private val signatureTextPaint = Paint(Paint.ANTI_ALIAS_FLAG or Paint.SUBPIXEL_TEXT_FLAG).apply {
            color = pureRedColor
            typeface = arabicTypeface
            textAlign = Paint.Align.LEFT
            isDither = true
        }

        private val frameCallback = object : Choreographer.FrameCallback {
            override fun doFrame(frameTimeNanos: Long) {
                if (!isVisible) return
                drawFrame()
                choreographer.postFrameCallback(this)
            }
        }

        override fun onCreate(surfaceHolder: SurfaceHolder) {
            super.onCreate(surfaceHolder)
            startTimeMs = SystemClock.uptimeMillis()
        }

        override fun onSurfaceChanged(
            holder: SurfaceHolder,
            format: Int,
            width: Int,
            height: Int
        ) {
            super.onSurfaceChanged(holder, format, width, height)
            surfaceWidth = width
            surfaceHeight = height
            drawFrame()
        }

        override fun onVisibilityChanged(visible: Boolean) {
            isVisible = visible
            if (visible) {
                startAnimationLoop()
            } else {
                stopAnimationLoop()
            }
        }

        override fun onSurfaceDestroyed(holder: SurfaceHolder) {
            super.onSurfaceDestroyed(holder)
            isVisible = false
            stopAnimationLoop()
        }

        override fun onDestroy() {
            super.onDestroy()
            isVisible = false
            stopAnimationLoop()
        }

        private fun startAnimationLoop() {
            mainHandler.post {
                choreographer.removeFrameCallback(frameCallback)
                choreographer.postFrameCallback(frameCallback)
            }
        }

        private fun stopAnimationLoop() {
            mainHandler.post {
                choreographer.removeFrameCallback(frameCallback)
            }
        }

        private fun drawFrame() {
            val holder = surfaceHolder ?: return
            if (surfaceWidth <= 0 || surfaceHeight <= 0) return

            var canvas: Canvas? = null
            try {
                canvas = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                    holder.lockHardwareCanvas()
                } else {
                    holder.lockCanvas()
                }
                if (canvas != null) {
                    renderWallpaper(canvas, surfaceWidth.toFloat(), surfaceHeight.toFloat())
                }
            } catch (_: Throwable) {
                // تجاهل أخطاء السطح العابرة أثناء تبديل الشاشات
            } finally {
                if (canvas != null) {
                    try {
                        holder.unlockCanvasAndPost(canvas)
                    } catch (_: Throwable) {
                        // تم تحرير السطح مسبقاً
                    }
                }
            }
        }

        private fun renderWallpaper(canvas: Canvas, width: Float, height: Float) {
            // الإبقاء على الخلفية كاملة الشاشة بدون أي صور خارجية مرفقة
            canvas.drawColor(Color.BLACK)

            val elapsedMs = SystemClock.uptimeMillis() - startTimeMs
            val totalCycleMs = phraseDurationMs * phrases.size
            val cyclePositionMs = ((elapsedMs % totalCycleMs) + totalCycleMs) % totalCycleMs

            val phraseIndex = (cyclePositionMs / phraseDurationMs).toInt().coerceIn(0, phrases.lastIndex)
            val phraseElapsedMs = cyclePositionMs % phraseDurationMs
            val progress = (phraseElapsedMs.toFloat() / phraseDurationMs.toFloat()).coerceIn(0f, 1f)

            drawAnimatedUpperPhrase(canvas, phrases[phraseIndex], width, height, progress)
            drawBottomLeftSignature(canvas, width, height)
        }

        private fun drawAnimatedUpperPhrase(
            canvas: Canvas,
            phrase: String,
            width: Float,
            height: Float,
            progress: Float
        ) {
            // حساب الحجم الابتدائي الصغير والحجم الأقصى المتناسب مع عرض الشاشة
            val minTextSize = (width * 0.036f).coerceIn(28f, 48f)
            val referenceMaxSize = if (phrase.length <= 10) width * 0.175f else width * 0.115f

            // ضمان بقاء العبارة داخل حدود عرض الشاشة عند أقصى تكبير
            primaryTextPaint.textSize = referenceMaxSize
            val measuredAtRef = primaryTextPaint.measureText(phrase).coerceAtLeast(1f)
            val maxAllowedWidth = width * 0.88f
            val maxTextSize = if (measuredAtRef > maxAllowedWidth) {
                referenceMaxSize * (maxAllowedWidth / measuredAtRef)
            } else {
                referenceMaxSize
            }.coerceAtLeast(minTextSize * 2.2f)

            // منحنى تكبير تدريجي سلس من حجم صغير إلى حجم أكبر فأكبر
            val scaleEase = 1f - (1f - progress).pow(1.65f)
            val currentTextSize = minTextSize + (maxTextSize - minTextSize) * scaleEase

            // حساب الشفافية: ظهور سريع ثم ثبات أثناء التكبير ثم تلاشي واختفاء تدريجي
            val alphaFactor = when {
                progress < 0.08f -> (progress / 0.08f)
                progress > 0.72f -> 1f - ((progress - 0.72f) / 0.28f).pow(1.4f)
                else -> 1f
            }.coerceIn(0f, 1f)

            val alphaInt = (alphaFactor * 255f).toInt().coerceIn(0, 255)
            if (alphaInt <= 0) return

            val centerX = width / 2f
            val upperCenterY = height * 0.23f

            // الطبقة الأولى: هالة توهج حمراء واسعة حول الحروف
            val outerGlowRadius = (currentTextSize * 0.42f).coerceIn(14f, 52f)
            outerGlowPaint.textSize = currentTextSize
            outerGlowPaint.color = Color.argb((alphaInt * 0.45f).toInt(), 255, 0, 0)
            outerGlowPaint.setShadowLayer(
                outerGlowRadius,
                0f,
                0f,
                Color.argb((alphaInt * 0.85f).toInt(), 255, 0, 0)
            )

            // الطبقة الثانية: النص الأساسي باللون الأحمر (#FF0000) مع توهج داخلي مركز
            val innerGlowRadius = (currentTextSize * 0.18f).coerceIn(8f, 24f)
            primaryTextPaint.textSize = currentTextSize
            primaryTextPaint.color = Color.argb(alphaInt, 255, 0, 0)
            primaryTextPaint.setShadowLayer(
                innerGlowRadius,
                0f,
                0f,
                Color.argb(alphaInt, 255, 30, 30)
            )

            val fontMetrics = primaryTextPaint.fontMetrics
            val baselineY = upperCenterY - (fontMetrics.ascent + fontMetrics.descent) / 2f

            canvas.drawText(phrase, centerX, baselineY, outerGlowPaint)
            canvas.drawText(phrase, centerX, baselineY, primaryTextPaint)
        }

        private fun drawBottomLeftSignature(canvas: Canvas, width: Float, height: Float) {
            val signatureSize = (width * 0.036f).coerceIn(28f, 44f)
            val leftPadding = width * 0.055f
            val bottomPadding = height * 0.065f

            signatureGlowPaint.textSize = signatureSize
            signatureGlowPaint.color = Color.argb(125, 255, 0, 0)
            signatureGlowPaint.setShadowLayer(
                22f,
                0f,
                0f,
                Color.argb(215, 255, 0, 0)
            )

            signatureTextPaint.textSize = signatureSize
            signatureTextPaint.color = pureRedColor // #FF0000
            signatureTextPaint.setShadowLayer(
                10f,
                0f,
                0f,
                Color.argb(240, 255, 25, 25)
            )

            val baselineY = height - bottomPadding
            canvas.drawText(signatureText, leftPadding, baselineY, signatureGlowPaint)
            canvas.drawText(signatureText, leftPadding, baselineY, signatureTextPaint)
        }
    }
}
