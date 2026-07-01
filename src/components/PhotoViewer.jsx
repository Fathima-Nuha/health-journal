import { useState, useEffect } from 'react';
import { getPhotoURL } from '../hooks/usePhotos';

export default function PhotoViewer({ photoId, onClose }) {
  const [url, setUrl] = useState(null);

  useEffect(() => {
    if (!photoId) return;
    getPhotoURL(photoId).then(setUrl);
  }, [photoId]);

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed', inset: 0, zIndex: 999,
        background: 'rgba(0,0,0,0.88)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}
    >
      {url
        ? <img src={url} alt="Symptom" onClick={e => e.stopPropagation()} style={{
            maxWidth: '90vw', maxHeight: '90vh',
            borderRadius: 8, objectFit: 'contain',
          }} />
        : <div style={{ color: '#fff', fontSize: 14 }}>Loading…</div>
      }
      <button
        onClick={onClose}
        style={{
          position: 'fixed', top: 20, right: 20,
          background: 'rgba(255,255,255,0.15)', color: '#fff',
          border: 'none', borderRadius: '50%',
          width: 40, height: 40, cursor: 'pointer', fontSize: 20,
        }}
      >×</button>
    </div>
  );
}
