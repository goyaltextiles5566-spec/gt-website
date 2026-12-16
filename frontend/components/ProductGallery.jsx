import { useRef, useState } from 'react'
import { ArrowRight, ChevronLeft, ChevronRight, Expand, Play, X, ZoomIn, ZoomOut } from 'lucide-react'
import { Photo } from './Photo.jsx'
import { useI18n } from '../lib/i18n.jsx'
import { imageSizes } from '../lib/responsiveImages.js'
import { useIsoLayoutEffect } from '../lib/useIsoLayoutEffect.js'
import '../styles/gallery.css'

// Leave vertical gestures and browser pinch zoom alone. A swipe must not also open the photo.
function useSwipe(stepPhoto, enabled) {
  const start = useRef(null)
  const swiped = useRef(false)

  function resetDrag(event) {
    start.current = null
    if (!event.currentTarget.dataset.dragging) return
    event.currentTarget.style.removeProperty('--gallery-drag')
    delete event.currentTarget.dataset.dragging
  }

  return {
    onPointerDown(event) {
      swiped.current = false
      if (!enabled || !event.isPrimary || event.pointerType !== 'touch') return resetDrag(event)
      start.current = { x: event.clientX, y: event.clientY, mobile: window.matchMedia('(max-width: 865px)').matches }
    },
    onPointerMove(event) {
      if (!start.current?.mobile) return
      const dx = event.clientX - start.current.x
      const dy = event.clientY - start.current.y
      if (!swiped.current) {
        if (Math.abs(dx) < 9 || Math.abs(dx) < Math.abs(dy) * 1.5) return
        swiped.current = true
        event.currentTarget.dataset.dragging = 'true'
      }
      // Give the photo a little travel under the finger without re-rendering the gallery.
      event.currentTarget.style.setProperty('--gallery-drag', `${Math.max(-24, Math.min(24, dx * .3))}px`)
    },
    onPointerCancel: resetDrag,
    onPointerUp(event) {
      if (!start.current) return
      const dx = event.clientX - start.current.x
      const dy = event.clientY - start.current.y
      resetDrag(event)
      if (Math.abs(dx) < 36 || Math.abs(dx) < Math.abs(dy) * 1.5) return
      swiped.current = true
      stepPhoto(dx < 0 ? 1 : -1)
    },
    onClickCapture(event) {
      if (event.detail && swiped.current) {
        event.preventDefault()
        event.stopPropagation()
      }
    },
  }
}

function GalleryArrows({ stepPhoto }) {
  const { t } = useI18n()
  return (
    <>
      <button type="button" className="gallery-arrow gallery-arrow--previous" aria-label={t('Previous photo', 'पिछली फ़ोटो')} onClick={() => stepPhoto(-1)}>
        <ChevronLeft size={22} aria-hidden="true" />
      </button>
      <button type="button" className="gallery-arrow gallery-arrow--next" aria-label={t('Next photo', 'अगली फ़ोटो')} onClick={() => stepPhoto(1)}>
        <ChevronRight size={22} aria-hidden="true" />
      </button>
    </>
  )
}

function OriginalPhoto({ photo }) {
  const [failed, setFailed] = useState(false)
  return <img src={failed ? photo.url : photo.zoomUrl || photo.url} alt={photo.alt} draggable="false"
    onError={() => setFailed(true)} />
}

function GalleryViewer({ photo, box, position, stepPhoto, showVideo, onDismiss }) {
  const { t } = useI18n()
  const dialog = useRef(null)
  const viewport = useRef(null)
  const zoomPoint = useRef(null)
  const [zoomed, setZoomed] = useState(false)
  const [videoFailed, setVideoFailed] = useState(false)
  const swipe = useSwipe(stepPhoto, !zoomed && Boolean(stepPhoto))
  const zoomLabel = zoomed ? t('Zoom out', 'छोटा करके देखें') : t('Zoom in', 'बड़ा करके देखें')
  const description = box ? t('Outer sleeve and gift box', 'बाहरी कवर और गिफ्ट बॉक्स') : photo.alt

  function toggleZoom(event) {
    const frame = viewport.current
    const bounds = frame.getBoundingClientRect()
    // Keep the tapped part of the weave under the finger. Keyboard and toolbar zoom use the centre.
    zoomPoint.current = event.detail && frame.contains(event.currentTarget)
      ? { x: (event.clientX - bounds.left) / bounds.width, y: (event.clientY - bounds.top) / bounds.height }
      : { x: .5, y: .5 }
    setZoomed(!zoomed)
  }

  function handleViewerKey(event) {
    if (showVideo || zoomed) event.stopPropagation()
    if (!zoomed || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
    const direction = {
      ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1],
    }[event.key]
    if (!direction) return
    event.preventDefault()
    const frame = viewport.current
    frame.scrollBy(direction[0] * frame.clientWidth / 5, direction[1] * frame.clientHeight / 5)
  }

  useIsoLayoutEffect(() => {
    const viewer = dialog.current
    viewer.showModal()
    return () => viewer.close()
  }, [])

  useIsoLayoutEffect(() => {
    setZoomed(false)
  }, [photo.url])

  useIsoLayoutEffect(() => {
    const frame = viewport.current
    if (!frame || !zoomed) return
    frame.scrollLeft = (frame.scrollWidth - frame.clientWidth) * zoomPoint.current.x
    frame.scrollTop = (frame.scrollHeight - frame.clientHeight) * zoomPoint.current.y
  }, [zoomed])

  return (
    <dialog className="gallery-viewer" ref={dialog} onCancel={onDismiss}
      aria-label={showVideo ? t('Fabric video', 'कपड़े का वीडियो') : t('Enlarged photos', 'बड़ी फ़ोटो')}
      onKeyDown={handleViewerKey}>
      <div className="gallery-viewer-toolbar">
        <span role="status">{showVideo ? t('Fabric video', 'कपड़े का वीडियो') : position}</span>
        {!showVideo && (
          <button type="button" className="icon-button" aria-label={zoomLabel} title={zoomLabel} onClick={toggleZoom}>
            {zoomed ? <ZoomOut size={21} aria-hidden="true" /> : <ZoomIn size={21} aria-hidden="true" />}
          </button>
        )}
        <button type="button" className="icon-button" aria-label={t('Close', 'बंद करें')} onClick={onDismiss}>
          <X size={23} aria-hidden="true" />
        </button>
      </div>
      {showVideo ? (
        videoFailed
          ? <p role="alert">{t('This video could not be played.', 'यह वीडियो नहीं चल सका।')}</p>
          : <video src={photo.videoUrl} poster={photo.url} aria-label={photo.alt} autoPlay muted loop playsInline controls onError={() => setVideoFailed(true)} />
      ) : (
        <div className="gallery-viewer-stage">
          <div className="gallery-viewport" data-zoomed={zoomed} ref={viewport} {...swipe}>
            <button type="button" className="gallery-canvas" aria-label={[zoomLabel, description].filter(Boolean).join(', ')}
              onClick={toggleZoom}>
              {box ? (
                <>
                  <span><OriginalPhoto photo={photo} />{t('Outer sleeve', 'बाहरी कवर')}</span>
                  <span><OriginalPhoto photo={box} />{t('Gift box inside', 'अंदर का गिफ्ट बॉक्स')}</span>
                </>
              ) : <OriginalPhoto key={photo.url} photo={photo} />}
            </button>
          </div>
          {stepPhoto && <GalleryArrows stepPhoto={stepPhoto} />}
        </div>
      )}
    </dialog>
  )
}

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

export function ProductGallery({ images, showColourNote = false, tone }) {
  const { t } = useI18n()
  const [selection, setSelection] = useState({ active: 0, visible: 0, previous: null })
  const { active, visible, previous } = selection
  const hasPhotos = images.length > 0
  const hasNavigation = images.length > 1
  const slideIndices = [previous, visible, active === visible ? null : active].filter((index) => index !== null)
  const box = images.find((photo) => photo.packagingRole === 'box')
  const comparisonIndex = box ? images.findIndex((photo) => photo.packagingRole === 'sleeve') : -1
  const comparisonLabel = t('outer sleeve and gift box', 'बाहरी कवर और गिफ्ट बॉक्स')
  const [viewer, setViewer] = useState(null)
  const choices = useRef(null)
  const swipe = useSwipe(stepPhoto, hasNavigation)
  const position = (index) => t(`Photo ${index + 1} of ${images.length}`, `${images.length} में से फ़ोटो ${index + 1}`)

  // A long set of photos should never add a second row or move the page.
  useIsoLayoutEffect(() => {
    const strip = choices.current
    const target = strip?.children[active]
    if (!target || strip.scrollWidth <= strip.clientWidth) return
    strip.scrollLeft = target.offsetLeft - (strip.clientWidth - target.clientWidth) / 2
  }, [active])

  function thumbnailLabel(photo, index) {
    const label = index === comparisonIndex
      ? t('Show outer sleeve and gift box', 'बाहरी कवर और गिफ्ट बॉक्स देखें')
      : [t(`Show photo ${index + 1}`, `फ़ोटो ${index + 1} देखें`), photo.alt].filter(Boolean).join(', ')
    return photo.videoUrl ? `${label}, ${t('video available', 'वीडियो भी है')}` : label
  }

  function openViewer(mode) {
    selectPhoto(visible)
    setViewer(mode)
  }

  function selectPhoto(index, direction = Math.sign(index - active)) {
    setSelection((current) => {
      if (index === current.active) return current
      if (index === current.previous) return { active: index, visible: index, previous: current.visible, direction }
      return { ...current, active: index, direction }
    })
  }

  function showPhoto(index) {
    // Keep the current photo in place until the next image is ready to show.
    setSelection((current) => (
      index === current.active && index !== current.visible
        ? { ...current, visible: index, previous: current.visible }
        : current
    ))
  }

  function stepPhoto(direction) {
    selectPhoto((active + direction + images.length) % images.length, direction)
  }

  function handleGalleryKey(event) {
    if (!hasNavigation || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
    event.preventDefault()
    stepPhoto(event.key === 'ArrowLeft' ? -1 : 1)
  }

  return (
    <div className="gallery" role="group" aria-label={t('Product photos', 'इस सेट की फ़ोटो')} onKeyDown={handleGalleryKey}
      data-direction={selection.direction}>
      <div className={`gallery-stage${hasPhotos ? ' gallery-stage--framed' : ''}`} data-has-comparison={comparisonIndex >= 0 || undefined}>
        <div className="gallery-slides" {...swipe}>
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
          {hasPhotos && (
            <button type="button" className="gallery-expand" aria-haspopup="dialog" onClick={() => openViewer('photo')}
              aria-label={t('Enlarge photo', 'फ़ोटो बड़ी करके देखें')}>
              <Expand size={18} aria-hidden="true" />
            </button>
          )}
          {images[visible]?.videoUrl && (
            <button type="button" className="button button-small gallery-video" aria-haspopup="dialog" onClick={() => openViewer('video')}>
              <Play size={16} aria-hidden="true" />{t('Play video', 'वीडियो देखें')}
            </button>
          )}
        </div>
        {showColourNote && hasPhotos && (
          <span className="gallery-colour-label">{t('Colours shown are examples', 'रंग सिर्फ़ उदाहरण के लिए हैं')}</span>
        )}
        {hasNavigation && (
          <>
            <GalleryArrows stepPhoto={stepPhoto} />
            <span className="visually-hidden" role="status">
              {position(visible)}
              {visible === comparisonIndex && `, ${comparisonLabel}`}
            </span>
          </>
        )}
      </div>
      {hasNavigation && (
        <div className="thumbnails" ref={choices} role="group" aria-label={t('Choose a photo', 'फ़ोटो चुनें')}>
          {images.map((photo, index) => (
            <button type="button" key={photo.url} aria-label={thumbnailLabel(photo, index)} data-video={photo.videoUrl ? true : undefined}
              aria-pressed={active === index} onClick={() => selectPhoto(index)}>
              {index === comparisonIndex ? (
                <div className="packaging-thumbnail">
                  <Photo photo={photo} sizes={imageSizes.galleryThumb} decorative />
                  <Photo photo={box} sizes={imageSizes.galleryThumb} decorative />
                </div>
              ) : <Photo photo={photo} displayScale={photo.galleryScale} sizes={imageSizes.galleryThumb} decorative />}
              {photo.videoUrl && <Play className="gallery-video-symbol" size={16} aria-hidden="true" />}
            </button>
          ))}
        </div>
      )}
      {viewer && (
        <GalleryViewer photo={images[active]} box={active === comparisonIndex ? box : null}
          position={position(active)} showVideo={viewer === 'video'}
          stepPhoto={hasNavigation ? stepPhoto : null} onDismiss={() => setViewer(null)} />
      )}
    </div>
  )
}
