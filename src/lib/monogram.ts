export interface MonogramOptions {
    initials: string  // 1–2 uppercase characters
    size: number      // canvas pixel size
}

// Preload SF Pro Display so the canvas can use it
let fontLoaded = false
export async function loadFont(): Promise<void> {
    if (fontLoaded) return
    const light = new FontFace('SF Pro Display', 'url(/fonts/SF-Pro-Display-Light.otf)', { weight: '300' })
    const thin = new FontFace('SF Pro Display', 'url(/fonts/SF-Pro-Display-Thin.otf)', { weight: '200' })
    await Promise.all([light.load(), thin.load()])
    document.fonts.add(light)
    document.fonts.add(thin)
    fontLoaded = true
}

export function drawMonogram(canvas: HTMLCanvasElement, opts: MonogramOptions): void {
    const { initials, size } = opts
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    canvas.width = size
    canvas.height = size

    ctx.save()

    // Clip to circle
    ctx.beginPath()
    ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2)
    ctx.clip()

    // Base linear gradient: top-left (lighter) → bottom-right (darker)
    const linearGrad = ctx.createLinearGradient(0, 0, size, size)
    linearGrad.addColorStop(0, '#B8B8B8')
    linearGrad.addColorStop(1, '#767676')
    ctx.fillStyle = linearGrad
    ctx.fillRect(0, 0, size, size)

    // Radial highlight: subtle top-left glow
    const radialGrad = ctx.createRadialGradient(
        size * 0.35, size * 0.25, 0,
        size * 0.35, size * 0.25, size * 0.7
    )
    radialGrad.addColorStop(0, 'rgba(255, 255, 255, 0.18)')
    radialGrad.addColorStop(1, 'rgba(255, 255, 255, 0)')
    ctx.fillStyle = radialGrad
    ctx.fillRect(0, 0, size, size)

    // Text
    ctx.fillStyle = '#FFFFFF'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'

    const isSingle = initials.length <= 1
    const fontSizeRatio = isSingle ? 0.50 : 0.42
    const fontSize = Math.round(size * fontSizeRatio)
    const fontWeight = isSingle ? '300' : '300'
    ctx.font = `${fontWeight} ${fontSize}px "SF Pro Display", -apple-system, "Helvetica Neue", Helvetica, Arial, sans-serif`

    // Optical vertical centering nudge (cap-height sits above midline)
    const yOffset = size * 0.02

    if (initials.length === 2) {
        // Manual kerning: measure each char and position with slight negative tracking
        const ch1 = initials[0]
        const ch2 = initials[1]
        const w1 = ctx.measureText(ch1).width
        const w2 = ctx.measureText(ch2).width
        const gap = fontSize * -0.04  // slight negative tracking like Apple
        const totalWidth = w1 + gap + w2
        const startX = size / 2 - totalWidth / 2

        ctx.textAlign = 'left'
        ctx.fillText(ch1, startX, size / 2 + yOffset)
        ctx.fillText(ch2, startX + w1 + gap, size / 2 + yOffset)
    } else {
        ctx.fillText(initials, size / 2, size / 2 + yOffset)
    }

    ctx.restore()
}

export function downloadMonogram(canvas: HTMLCanvasElement, initials: string): void {
    const link = document.createElement('a')
    link.download = `${initials || 'monogram'}-contact.png`
    link.href = canvas.toDataURL('image/png')
    link.click()
}
