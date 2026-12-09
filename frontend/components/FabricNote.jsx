import { useI18n } from '../lib/i18n.jsx'

export function FabricNote({ text }) {
  const { t } = useI18n()
  const note = text ?? t('Unstitched fabric only.', 'सिर्फ़ बिना सिला कपड़ा।')
  const fabric = /\bfabric\b|कपड़[ाे]/i.exec(note)
  if (!fabric) return note

  return (
    <>
      {note.slice(0, fabric.index)}
      <strong className="fabric-note-emphasis">{fabric[0].toUpperCase()}</strong>
      {note.slice(fabric.index + fabric[0].length)}
    </>
  )
}
