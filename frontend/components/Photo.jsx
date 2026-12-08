import { useEffect, useRef, useState } from 'react'
import { Image as ImageIcon } from 'lucide-react'

export function Photo({ photo, tone = 'ink', variant = '', eager = false, decorative = false, displayScale = photo?.displayScale, onSettled }) {
  const image = useRef(null)
  // Starts visible so server-rendered photos never flash; only an image that is still loading is held back and faded in.
  const [ready, setReady] = useState(true)

  useEffect(() => {
    if (image.current && !image.current.complete) setReady(false)
  }, [photo?.url])

  function settle(event) {
    setReady(true)
    onSettled?.(event)
  }

  return (
    <div className={`photo photo--${tone} ${variant ? `photo--${variant}` : ''} ${photo ? 'has-photo' : 'is-placeholder'}`}>
      {photo ? (
        <img ref={image} src={photo.url} alt={decorative ? '' : photo.alt} loading={eager ? 'eager' : 'lazy'} data-ready={ready}
            style={displayScale ? { '--photo-display-scale': displayScale } : undefined}
            fetchPriority={eager ? 'high' : 'auto'} decoding={onSettled ? 'sync' : 'async'} onLoad={settle} onError={settle} />
      ) : (
        <div className="photo-placeholder" aria-hidden={decorative || undefined}>
          <span className="placeholder-icon"><ImageIcon size={22} strokeWidth={1.25} /></span>
          <span>Photo placeholder</span>
        </div>
      )}
    </div>
  )
}
