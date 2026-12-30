import { useEffect, useRef } from 'react'

const duration = 680

export function Destination({ code, country }) {
  const flagRef = useRef(null)
  const canvasRef = useRef(null)
  const imageRef = useRef(null)
  const frame = useRef(0)

  useEffect(() => {
    const flag = flagRef.current
    return () => {
      cancelAnimationFrame(frame.current)
      frame.current = 0
      delete flag.dataset.waving
    }
  }, [code])

  function play() {
    const preference = matchMedia('(prefers-reduced-motion: reduce)')
    const image = imageRef.current
    if (frame.current || preference.matches || !image.naturalWidth) return
    const flag = flagRef.current
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    const source = document.createElement('canvas')
    const sourceCtx = source.getContext('2d')
    if (!ctx || !sourceCtx) return

    const density = Math.max(2, Math.ceil(devicePixelRatio))
    const width = canvas.width = source.width = canvas.clientWidth * density
    const height = canvas.height = source.height = canvas.clientHeight * density
    sourceCtx.drawImage(image, 0, 0, width, height)
    const start = performance.now()

    function draw(now) {
      const time = (now - start) / duration
      if (time >= 1 || preference.matches) {
        delete flag.dataset.waving
        frame.current = 0
        return
      }
      const amplitude = height * (2.5 / 16) * Math.sin(Math.PI * time)
      ctx.clearRect(0, 0, width, height)
      // Sample adjoining pixel columns to keep the flag free of seams.
      for (let column = 0; column < width; column++) {
        const x = column / width
        const phase = 2 * Math.PI * (1.4 * time - .95 * x)
        const y = amplitude * x * Math.sin(phase)
        ctx.drawImage(source, column, 0, 1, height, column, y, 1, height)
      }
      flag.dataset.waving = ''
      frame.current = requestAnimationFrame(draw)
    }
    frame.current = requestAnimationFrame(draw)
  }

  return (
    <button type="button" onClick={play}
      onPointerEnter={e => { if (e.pointerType !== 'touch') play() }}
      onFocus={e => { if (e.currentTarget.matches(':focus-visible')) play() }}>
      <span ref={flagRef} className="motion-flag">
        <img src={`/motion/edunigo/flags/${code}.svg`} alt="" ref={imageRef} data-preserve-background="" />
        <canvas ref={canvasRef} aria-hidden="true" />
      </span>
      {country}
    </button>
  )
}
