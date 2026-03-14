import { useState, useRef, useEffect, useCallback } from 'react'
import { Download } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { drawMonogram, downloadMonogram, loadFont } from '@/lib/monogram'

const DISPLAY_SIZE = 220
const EXPORT_SIZES = [512, 1024] as const
type ExportSize = typeof EXPORT_SIZES[number]

export default function App() {
    const [initials, setInitials] = useState('JD')
    const [exportSize, setExportSize] = useState<ExportSize>(1024)
    const canvasRef = useRef<HTMLCanvasElement>(null)
    const exportCanvasRef = useRef<HTMLCanvasElement>(null)

    const render = useCallback(() => {
        if (canvasRef.current) {
            drawMonogram(canvasRef.current, { initials: initials || ' ', size: DISPLAY_SIZE * 2 })
        }
    }, [initials])

    useEffect(() => {
        loadFont().then(render)
    }, [render])

    function handleInitialsChange(e: React.ChangeEvent<HTMLInputElement>) {
        const cleaned = e.target.value.replace(/[^a-zA-Z]/g, '').toUpperCase().slice(0, 2)
        setInitials(cleaned)
    }

    function handleDownload() {
        const exportCanvas = exportCanvasRef.current
        if (!exportCanvas) return
        drawMonogram(exportCanvas, { initials: initials || ' ', size: exportSize })
        downloadMonogram(exportCanvas, initials || 'monogram')
    }

    return (
        <div className="min-h-screen flex flex-col items-center justify-center px-4 py-16">
            <div className="w-full max-w-sm flex flex-col items-center gap-10">

                {/* Header */}
                <div className="text-center">
                    <h1 className="text-2xl font-semibold tracking-tight text-foreground">Monogram</h1>
                    <p className="mt-1 text-sm text-muted-foreground">Apple-style contact photo generator</p>
                </div>

                {/* Preview */}
                <canvas
                    ref={canvasRef}
                    style={{
                        width: DISPLAY_SIZE,
                        height: DISPLAY_SIZE,
                        borderRadius: '50%',
                        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.14), 0 2px 8px rgba(0, 0, 0, 0.08)',
                        display: 'block',
                    }}
                />

                {/* Controls */}
                <div className="w-full flex flex-col gap-6">

                    {/* Initials input */}
                    <div className="flex flex-col gap-2">
                        <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                            Initials
                        </label>
                        <div className="relative">
                            <Input
                                value={initials}
                                onChange={handleInitialsChange}
                                placeholder="e.g. JD"
                                maxLength={2}
                                autoFocus
                                className="text-center text-lg font-medium tracking-widest pr-10"
                            />
                            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground tabular-nums">
                                {initials.length}/2
                            </span>
                        </div>
                    </div>

                    {/* Export size */}
                    <div className="flex flex-col gap-2">
                        <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                            Export Resolution
                        </label>
                        <div className="flex gap-2">
                            {EXPORT_SIZES.map(size => (
                                <button
                                    key={size}
                                    onClick={() => setExportSize(size)}
                                    className={`flex-1 h-10 rounded-md border text-sm font-medium transition-colors cursor-pointer ${
                                        exportSize === size
                                            ? 'bg-primary text-primary-foreground border-primary'
                                            : 'bg-background text-foreground border-border hover:bg-accent'
                                    }`}
                                >
                                    {size}px
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Download */}
                    <Button
                        onClick={handleDownload}
                        disabled={!initials.trim()}
                        className="w-full gap-2"
                    >
                        <Download />
                        Download PNG
                    </Button>
                </div>
            </div>

            {/* Off-screen export canvas */}
            <canvas ref={exportCanvasRef} style={{ display: 'none' }} />
        </div>
    )
}
