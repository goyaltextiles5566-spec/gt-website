import { ArrowLeftRight, ArrowUpDown } from 'lucide-react'
import { Num } from '../lib/format.jsx'
import { useI18n } from '../lib/i18n.jsx'

export function MeasurementValues({ length, width }) {
  const { t } = useI18n()
  return (
    <dl className="measurement-values">
      {length && <div><dt><ArrowUpDown size={15} aria-hidden="true" />{t('Length', 'लंबाई')}</dt><dd><Num>{length}</Num></dd></div>}
      {width && <div><dt><ArrowLeftRight size={15} aria-hidden="true" />{t('Width', 'चौड़ाई')}</dt><dd><Num>{width}</Num></dd></div>}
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

export function FabricMeasurements({ measurements }) {
  const { t } = useI18n()
  if (!measurements.length) return null

  return (
    <section className="fabric-measurements" aria-labelledby="fabric-measurements-heading">
      <h2 id="fabric-measurements-heading" tabIndex={-1}>{t('Fabric measurements', 'कपड़े का नाप')}</h2>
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
