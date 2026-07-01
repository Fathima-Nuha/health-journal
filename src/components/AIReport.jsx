const SECTION_COLORS = [
  '#d45c5c','#e8895a','#c8a96e','#5a9e8e',
  '#7a6eb8','#4a8abd','#2d6e60','#8b5e3c',
];

function renderLine(line, li, color) {
  if (!line.trim()) return <div key={li} style={{ height: 6 }} />;
  const html = line.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');

  if (/^[-•*]\s/.test(line)) return (
    <div key={li} style={{ display: 'flex', gap: 10, marginBottom: 6 }}>
      <span style={{ color, marginTop: 4, flexShrink: 0, fontSize: 10 }}>▸</span>
      <span style={{ fontSize: 14, lineHeight: 1.7, color: '#3a2a1a' }}
        dangerouslySetInnerHTML={{ __html: html.replace(/^[-•*]\s/, '') }} />
    </div>
  );

  if (/^\d+\.\s/.test(line)) {
    const num = line.match(/^(\d+)\./)?.[1];
    return (
      <div key={li} style={{ display: 'flex', gap: 10, marginBottom: 8 }}>
        <span style={{
          background: color, color: '#fff', borderRadius: '50%',
          width: 22, height: 22, display: 'flex', alignItems: 'center',
          justifyContent: 'center', fontSize: 11, flexShrink: 0, marginTop: 2,
        }}>{num}</span>
        <span style={{ fontSize: 14, lineHeight: 1.7, color: '#3a2a1a' }}
          dangerouslySetInnerHTML={{ __html: html.replace(/^\d+\.\s/, '') }} />
      </div>
    );
  }

  return (
    <p key={li} style={{ fontSize: 14, lineHeight: 1.8, color: '#3a2a1a', margin: '0 0 8px' }}
      dangerouslySetInnerHTML={{ __html: html }} />
  );
}

export default function AIReport({ markdown }) {
  if (!markdown) return null;
  const sections = markdown.split(/\n(?=## )/);

  return (
    <div>
      {sections.map((section, si) => {
        const lines = section.split('\n');
        const heading = lines[0].replace(/^#+\s*/, '').trim();
        const body = lines.slice(1).join('\n').trim();
        const color = SECTION_COLORS[si % SECTION_COLORS.length];

        return (
          <div key={si} style={{
            background: '#fff', border: '1.5px solid #e8dcc8',
            borderTop: `4px solid ${color}`, borderRadius: 8,
            padding: '18px 22px', marginBottom: 14,
            animation: `fadeIn 0.4s ease ${si * 0.07}s both`,
          }}>
            <div style={{
              fontSize: 12, letterSpacing: 2, textTransform: 'uppercase',
              color, fontWeight: 'bold', marginBottom: 12,
            }}>
              {heading}
            </div>
            {body.split('\n').map((line, li) => renderLine(line, li, color))}
          </div>
        );
      })}
    </div>
  );
}
