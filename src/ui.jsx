import React, { useEffect, useRef } from 'react'

export function Modal({ onClose, children, label, className = '' }) {
  const ref = useRef(null)
  useEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    return () => { if (dialog.open) dialog.close() }
  }, [])
  return <dialog ref={ref} className={'modal ' + className} aria-label={label} onCancel={onClose}
    onClick={e => { if (e.target === e.currentTarget) onClose() }}>
    <div className="modal-inner">
      <button className="close-button" onClick={onClose} aria-label="关闭">×</button>
      {children}
    </div>
  </dialog>
}

export function WishStar({ size = 20 }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="m12 1.5 2.7 7.7 8.1 2.8-8.1 2.8-2.7 7.7-2.7-7.7L1.2 12l8.1-2.8Z"/>
  </svg>
}
