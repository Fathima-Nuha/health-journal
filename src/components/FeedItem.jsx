import { useState } from 'react';
import { TYPE_META } from '../utils/constants';
import PhotoThumb from './PhotoThumb';
import PhotoViewer from './PhotoViewer';

export default function FeedItem({ item, onDelete }) {
  const meta = TYPE_META[item.category] || {};
  const [viewPhoto, setViewPhoto] = useState(false);

  return (
    <div style={{
      display: 'flex', gap: 12, alignItems: 'flex-start',
      padding: '12px 0', borderBottom: '1px solid #f5ede0',
      animation: 'fadeIn 0.25s ease',
    }}>
      <div style={{ fontSize: 20, marginTop: 2, flexShrink: 0 }}>{meta.icon}</div>

      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 3 }}>
          <span style={{
            fontSize: 10, letterSpacing: 2, textTransform: 'uppercase',
            color: meta.color, fontWeight: 'bold',
          }}>
            {meta.label}
          </span>
          <span style={{ fontSize: 10, color: '#b8a48a' }}>{item.time}</span>
        </div>

        <div style={{ fontSize: 14, color: '#2d2418', lineHeight: 1.55 }}>
          {item.text}
        </div>

        {item.symptom && (item.symptom.text || item.symptom.photoId) && (
          <div style={{
            marginTop: 7, padding: '7px 10px',
            background: '#fdf0f0', borderLeft: '3px solid #d45c5c',
            borderRadius: '0 4px 4px 0',
            display: 'flex', gap: 8, alignItems: 'flex-start',
          }}>
            <span style={{ fontSize: 11, color: '#d45c5c', flexShrink: 0, marginTop: 1 }}>⚠</span>
            <div style={{ flex: 1 }}>
              {item.symptom.text && (
                <div style={{ fontSize: 13, color: '#8b4040', lineHeight: 1.5 }}>
                  {item.symptom.text}
                </div>
              )}
              {item.symptom.photoId && (
                <div style={{ marginTop: 6 }}>
                  <PhotoThumb
                    photoId={item.symptom.photoId}
                    onClick={() => setViewPhoto(true)}
                    size={64}
                  />
                </div>
              )}
            </div>
          </div>
        )}

        {item.symptom === null && (
          <div style={{ fontSize: 11, color: '#b8d4cc', marginTop: 4 }}>✓ No symptoms</div>
        )}
      </div>

      {onDelete && (
        <button
          onClick={() => onDelete(item.id)}
          style={{
            background: 'none', border: 'none', cursor: 'pointer',
            color: '#ccc', fontSize: 16, padding: '2px 4px',
            marginTop: 2, flexShrink: 0, lineHeight: 1,
          }}
          title="Delete"
        >×</button>
      )}

      {viewPhoto && item.symptom?.photoId && (
        <PhotoViewer photoId={item.symptom.photoId} onClose={() => setViewPhoto(false)} />
      )}
    </div>
  );
}
