import { FabricNote } from './FabricNote.jsx'
import { FabricCutDiagram, MeasurementValues, MobileMeasurements } from './FabricMeasurements.jsx'
import { useI18n } from '../lib/i18n.jsx'

// Illustrations only. A fan represents a family of shades, not individual stock options.
const clothColours = {
  Pink: ['#f3b7c6'],
  Cream: ['#f6ead4'],
  'Pale Green': ['#c9dbc3'],
  'Light Blue': ['#b9d4ef'],
  'Light Grey': ['#e2e3e6'],
  'Dark Charcoal': ['#34363b'],
  'Light and cool shades': ['#cbdcef', '#d0e5df', '#e0e7ee'],
  'Soft light shades': ['#e8cfc9', '#e3dbc8', '#f4eadf'],
  Dark: ['#515560', '#28384e', '#282b31'],
}

function ClothSample({ shade, pattern }) {
  const colours = clothColours[shade]
  if (!colours) return null

  return (
    <span className="cloth-sample" data-pattern={pattern} aria-hidden="true"
      style={{ '--check-thread': shade === 'Cream' ? '#a4593e' : '#596578' }}>
      {colours.map((colour) => (
        <span key={colour} style={{ backgroundColor: colour }} />
      ))}
    </span>
  )
}

function FabricShades({ colours, names, pattern }) {
  const { t } = useI18n()
  if (!names?.length) return null

  return (
    <div className="box-shades">
      {names.length > 1 && <span className="shade-caption">{t('One of these shades', 'इनमें से एक रंग')}</span>}
      <ul role="list">
        {names.map((name, index) => (
          <li key={colours[index]}>
            <ClothSample shade={colours[index]} pattern={pattern} />
            {name}
          </li>
        ))}
      </ul>
    </div>
  )
}

function FabricRow({ label, piece, product, sourceProduct }) {
  const style = product[`${piece}Style`]
  const shades = product[`${piece}Shades`]
  const cut = product.measurements.find((item) => item.piece === piece)
  return (
    <div className="box-fabric">
      <div className="box-cloth" data-alternatives={shades?.length > 1 || undefined}>
        <div className="box-fabric-name">
          <h3>{label}</h3>
          {style && <span className="box-fabric-style">{style}</span>}
        </div>
        <FabricShades colours={sourceProduct[`${piece}Shades`]} names={shades} pattern={sourceProduct[`${piece}Style`]} />
      </div>
      {cut && (
        <div className="box-cut">
          <MeasurementValues length={cut.length} width={cut.width} />
          {cut.aspectRatio && <FabricCutDiagram cut={cut} />}
        </div>
      )}
    </div>
  )
}

export function BoxContents({ product, sourceProduct }) {
  const { t } = useI18n()
  return (
    <section className="box-contents" aria-labelledby="box-contents-heading">
      <h2 id="box-contents-heading" tabIndex={-1}>
        {t("What's inside", 'बॉक्स में क्या है?')}
        <svg viewBox="0 0 84 22" width="84" height="22" aria-hidden="true" fill="none" stroke="currentColor" strokeLinecap="round">
          <path d="M2 14c12-14 24 9 33-4 6-9-9-6-5 2 3 6 13 1 20-2" strokeWidth="1.5" />
          <path d="M51 8c-5-1-6 4-1 4l31 5Z" strokeWidth="1.4" strokeLinejoin="round" />
        </svg>
      </h2>
      {product.boxContentsNote && <p className="box-contents-note"><FabricNote text={product.boxContentsNote} /></p>}
      <MobileMeasurements measurements={product.measurements} />
      <div className="box-fabrics">
        <FabricRow label={t('Shirt fabric', 'शर्ट का कपड़ा')} piece="shirt" product={product} sourceProduct={sourceProduct} />
        <FabricRow label={t('Pant fabric', 'पैंट का कपड़ा')} piece="pant" product={product} sourceProduct={sourceProduct} />
      </div>
    </section>
  )
}
