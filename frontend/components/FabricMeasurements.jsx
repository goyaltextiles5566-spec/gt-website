import { ArrowLeftRight, ArrowUpDown } from 'lucide-react'
import { Num } from '../lib/format.jsx'
import { useI18n } from '../lib/i18n.jsx'

export function MeasurementValues({ length, width }) {
  const { t } = useI18n()
  return (
    <dl className="measurement-values">
      {length && <div><dt>{t('Length', 'लंबाई')}</dt><dd><Num>{length}</Num></dd></div>}
      {width && <div><dt>{t('Width', 'चौड़ाई')}</dt><dd><Num>{width}</Num></dd></div>}
    </dl>
  )
}

export function FabricCutDiagram({ cut }) {
  return (
    <div className="fabric-cut-diagram" aria-hidden="true" style={{ '--cut-ratio': cut.aspectRatio }}>
      <span className="fabric-cut-swatch" />
      {cut.length && <span className="fabric-cut-axis fabric-cut-axis--length" />}
      {cut.width && <span className="fabric-cut-axis fabric-cut-axis--width" />}
    </div>
  )
}

// A shared header keeps the two cuts comparable even when one has many shades.
// Use the same localized values as the desktop diagrams, including their units.
export function MobileMeasurements({ measurements }) {
  const { t } = useI18n()
  if (!measurements.length) return null

  function dimension(value) {
    return value
      ? <Num>{value}</Num>
      : <><span aria-hidden="true">—</span><span className="visually-hidden">{t('Not listed', 'जानकारी नहीं है')}</span></>
  }

  return (
    <table className="cut-table" aria-label={t('Fabric measurements', 'कपड़े का नाप')}>
      <thead>
        <tr>
          <th scope="col">{t('Fabric', 'कपड़ा')}</th>
          <th scope="col"><ArrowUpDown size={15} aria-hidden="true" />{t('Length', 'लंबाई')}</th>
          <th scope="col"><ArrowLeftRight size={15} aria-hidden="true" />{t('Width', 'चौड़ाई')}</th>
        </tr>
      </thead>
      <tbody>
        {measurements.map((cut) => (
          <tr key={cut.piece}>
            <th scope="row">
              <div className="cut-label">
                {cut.aspectRatio && <FabricCutDiagram cut={cut} />}
                {cut.piece === 'shirt' ? t('Shirt', 'शर्ट') : cut.piece === 'pant' ? t('Pants', 'पैंट') : cut.name}
              </div>
            </th>
            <td>{dimension(cut.length)}</td>
            <td>{dimension(cut.width)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

export function FabricMeasurements({ measurements }) {
  const { t } = useI18n()
  if (!measurements.length) return null

  return (
    <section className="fabric-measurements" aria-labelledby="fabric-measurements-heading">
      <h2 id="fabric-measurements-heading" tabIndex={-1}>{t('Fabric measurements', 'कपड़े का नाप')}</h2>
      <MobileMeasurements measurements={measurements} />
      <div className="measurement-grid">
        {measurements.map((cut) => (
          <div className="measurement-card" key={cut.piece}>
            <div>
              <h3>{cut.name}</h3>
              <MeasurementValues length={cut.length} width={cut.width} />
            </div>
            <FabricCutDiagram cut={cut} />
          </div>
        ))}
      </div>
    </section>
  )
}
