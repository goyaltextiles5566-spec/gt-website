import { Num } from '../lib/format.jsx'

export function FabricMeasurements({ measurements }) {
  if (!measurements.length) return null

  return (
    <section aria-labelledby="fabric-measurements-heading">
      <h2 id="fabric-measurements-heading">Fabric measurements</h2>
      <div className="measurement-grid">
        {measurements.map(({ name, length, width }) => (
          <div className="measurement-card" key={name}>
            <div>
              <h3>{name}</h3>
              <dl className="measurement-values">
                {length && <div><dt>Length</dt><dd><Num>{length}</Num></dd></div>}
                {width && <div><dt>Width</dt><dd><Num>{width}</Num></dd></div>}
              </dl>
            </div>
            <div className="fabric-cut-diagram" aria-hidden="true">
              <span className="fabric-cut-swatch" />
              {length && <span className="fabric-cut-axis fabric-cut-axis--length" />}
              {width && <span className="fabric-cut-axis fabric-cut-axis--width" />}
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
