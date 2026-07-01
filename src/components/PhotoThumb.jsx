import { useState, useEffect } from 'react';
import { getPhotoURL } from '../hooks/usePhotos';

export default function PhotoThumb({ photoId, onClick, size = 64 }) {
  const [url, setUrl] = useState(null);

  useEffect(() => {
    if (!photoId) return;
    let active = true;
    getPhotoURL(photoId).then(u => { if (active) setUrl(u); });
    return () => { active = false; };
  }, [photoId]);

  if (!url) return null;

  return (
    <img
      src={url}
      alt="Symptom photo"
      onClick={onClick}
      style={{
        width: size, height: size, objectFit: 'cover',
        borderRadius: 6, cursor: onClick ? 'pointer' : 'default',
        border: '1.5px solid #e8dcc8', flexShrink: 0,
        display: 'block',
      }}
    />
  );
}
