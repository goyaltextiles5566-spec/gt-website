import { useRef, useState } from 'react'
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react'
import { Photo } from './Photo.jsx'
import { useI18n } from '../lib/i18n.jsx'
import { imageSizes } from '../lib/responsiveImages.js'

function PackagingComparison({ sleeve, box, onSettled }) {
  const { t } = useI18n()
  const ready = useRef(new Set())

  function markReady(photo) {
    ready.current.add(photo)
    if (ready.current.size === 2) onSettled()
  }

  return (
    <div className="packaging-comparison">
      <div className="packaging-views">
        <figure className="packaging-view">
          <Photo photo={sleeve} sizes={imageSizes.comparison} eager onSettled={() => markReady('sleeve')} />
          <figcaption>{t('Outer sleeve', 'बाहरी कवर')}</figcaption>
        </figure>
        <ArrowRight className="packaging-arrow" size={15} aria-hidden="true" />
        <figure className="packaging-view">
          <Photo photo={box} sizes={imageSizes.comparison} eager onSettled={() => markReady('box')} />
          <figcaption>{t('Gift box inside', 'अंदर का गिफ्ट बॉक्स')}</figcaption>
        </figure>
      </div>
      <p>{t('Slide off the outer sleeve to reveal the gift box.', 'बाहरी कवर सरकाकर अंदर का गिफ्ट बॉक्स निकालें।')}</p>
    </div>
  )
}

export function ProductGallery({ images, note, tone }) {
  const { t } = useI18n()
  const [selection, setSelection] = useState({ active: 0, visible: 0, previous: null })
  const { active, visible, previous } = selection
  const hasPhotos = images.length > 0
  const hasNavigation = images.length > 1
  const slideIndices = [previous, visible, active === visible ? null : active].filter((index) => index !== null)
  const box = images.find((photo) => photo.packagingRole === 'box')
  const comparisonIndex = box ? images.findIndex((photo) => photo.packagingRole === 'sleeve') : -1
  const comparisonLabel = t('outer sleeve and gift box', 'बाहरी कवर और गिफ्ट बॉक्स')

  function selectPhoto(index) {
    setSelection((current) => {
      if (index === current.active) return current
      if (index === current.previous) return { active: index, visible: index, previous: current.visible }
      return { ...current, active: index }
    })
  }

  function showPhoto(index) {
    // Keep the current photo in place until the next image is ready to show.
    setSelection((current) => (
      index === current.active && index !== current.visible
        ? { active: index, visible: index, previous: current.visible }
        : current
    ))
  }

  function stepPhoto(direction) {
    selectPhoto((active + direction + images.length) % images.length)
  }

  function handleGalleryKey(event) {
    if (!hasNavigation || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
    event.preventDefault()
    stepPhoto(event.key === 'ArrowLeft' ? -1 : 1)
  }

  return (
    <div className="gallery" role="group" aria-label={t('Product photos', 'इस सेट की फ़ोटो')} onKeyDown={handleGalleryKey}>
      <div className={`gallery-stage${hasPhotos ? ' gallery-stage--framed' : ''}`} data-has-comparison={comparisonIndex >= 0 || undefined}>
        <div className="gallery-slides">
          {hasPhotos ? slideIndices.map((index) => (
            <div key={index} className="gallery-slide"
              data-slide={index === visible ? 'visible' : index === previous ? 'previous' : 'pending'}
              aria-hidden={index !== visible || undefined}>
              {index === comparisonIndex
                ? <PackagingComparison sleeve={images[index]} box={box} onSettled={() => showPhoto(index)} />
                : <Photo photo={images[index]} tone={tone} variant="detail" displayScale={images[index].galleryScale}
                    eager onSettled={() => showPhoto(index)} />}
            </div>
          )) : <Photo tone={tone} variant="detail" />}
        </div>
        {hasNavigation && (
          <>
            <button type="button" className="gallery-arrow gallery-arrow--previous" aria-label={t('Previous photo', 'पिछली फ़ोटो')} onClick={() => stepPhoto(-1)}>
              <ChevronLeft size={22} aria-hidden="true" />
            </button>
            <button type="button" className="gallery-arrow gallery-arrow--next" aria-label={t('Next photo', 'अगली फ़ोटो')} onClick={() => stepPhoto(1)}>
              <ChevronRight size={22} aria-hidden="true" />
            </button>
            <span className="visually-hidden" role="status">
              {t(`Photo ${visible + 1} of ${images.length}`, `${images.length} में से फ़ोटो ${visible + 1}`)}
              {visible === comparisonIndex && `, ${comparisonLabel}`}
            </span>
          </>
        )}
      </div>
      {note && <p className="gallery-note">{note}</p>}
      {hasNavigation && (
        <div className="thumbnails" role="group" aria-label={t('Choose a photo', 'फ़ोटो चुनें')}>
          {images.map((photo, index) => (
            <button type="button" key={photo.url} aria-label={index === comparisonIndex
              ? t('Show outer sleeve and gift box', 'बाहरी कवर और गिफ्ट बॉक्स देखें')
              : `${t(`Show photo ${index + 1}`, `फ़ोटो ${index + 1} देखें`)}${photo.alt ? `, ${photo.alt}` : ''}`}
              aria-pressed={active === index} onClick={() => selectPhoto(index)}>
              {index === comparisonIndex ? (
                <div className="packaging-thumbnail">
                  <Photo photo={photo} sizes={imageSizes.galleryThumb} decorative />
                  <Photo photo={box} sizes={imageSizes.galleryThumb} decorative />
                </div>
              ) : <Photo photo={photo} displayScale={photo.galleryScale} sizes={imageSizes.galleryThumb} decorative />}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
