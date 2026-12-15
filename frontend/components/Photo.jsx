import { useEffect, useRef, useState } from 'react'
import { Image as ImageIcon } from 'lucide-react'
import { useI18n } from '../lib/i18n.jsx'
import { imageSizes } from '../lib/responsiveImages.js'

export function Photo({ photo, tone = 'ink', variant = '', eager = false, decorative = false, displayScale = photo?.displayScale, sizes = imageSizes[variant], onSettled }) {
  const { t } = useI18n()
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
        <picture>
          {photo.avifSrcSet && <source type="image/avif" srcSet={photo.avifSrcSet} sizes={sizes} />}
          <img ref={image} alt={decorative ? '' : photo.alt} loading={eager ? 'eager' : 'lazy'} data-ready={ready}
            style={displayScale ? { '--photo-display-scale': displayScale } : undefined}
            fetchpriority={eager ? 'high' : 'auto'} decoding={onSettled ? 'sync' : 'async'}
            sizes={photo.srcSet ? sizes : undefined} srcSet={photo.srcSet} src={photo.url} onLoad={settle} onError={settle} />
        </picture>
      ) : (
        <div className="photo-placeholder" aria-hidden={decorative || undefined}>
          <span className="placeholder-icon"><ImageIcon size={22} strokeWidth={1.25} /></span>
          <span>{t('Photo placeholder', 'फ़ोटो उपलब्ध नहीं')}</span>
        </div>
      )}
    </div>
  )
}
