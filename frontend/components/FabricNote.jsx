export function FabricNote({ text = 'Unstitched fabric only.' }) {
  const fabric = /\bfabric\b/i.exec(text)
  if (!fabric) return text

  return (
    <>
      {text.slice(0, fabric.index)}
      <strong className="fabric-note-emphasis">FABRIC</strong>
      {text.slice(fabric.index + fabric[0].length)}
    </>
  )
}
