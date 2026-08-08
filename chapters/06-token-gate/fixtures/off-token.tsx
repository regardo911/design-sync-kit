// Off-token fixture for token-gate.mjs (layer two). The raw hex and the raw padding
// are the values that never touch a .css file, so Stylelint cannot see them. The
// gate names each line and exits non-zero. Delete the raw values and it passes.
export function CtaCard() {
  return (
    <div style={{ color: '#7c3aed', padding: '13px' }}>
      <span style={{ background: 'rgb(124, 58, 237)' }}>Book now</span>
    </div>
  )
}
