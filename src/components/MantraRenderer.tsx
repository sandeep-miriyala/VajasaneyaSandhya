import React from 'react';
import { Syllable } from '../data/ritualsMantras';

type Props = { content: string | Syllable[] | Syllable[][] | undefined };

const markerStyle = (position: 'top' | 'bottom'): React.CSSProperties => ({
  position: 'absolute',
  [position]: position === 'top' ? '-0.5em' : '-0.3em',
  left: '50%',
  transform: 'translateX(-50%)',
  fontWeight: 600,
  fontSize: position === 'top' ? '0.45em' : '0.75em',
  color: '#444',
  lineHeight: 1,
  userSelect: 'none',
  pointerEvents: 'none',
});

const syllContainerStyle: React.CSSProperties = {
  position: 'relative',
  display: 'inline-block',
  textAlign: 'center',
  minWidth: '1.1em',
  marginRight: '0.03em', // slightly reduced margin for tighter spacing
  fontSize: '1.3em',
};

const lineContainerStyle: React.CSSProperties = {
  marginBottom: '0.5em', // slightly reduced spacing between lines
};

const MantraRenderer: React.FC<Props> = ({ content }) => {
  if (!content) return null;

  if (typeof content === 'string') {
    return <span>{content}</span>;
  }

  // Narrow checking if content is an array of arrays
  if (Array.isArray(content) && content.length > 0 && Array.isArray(content[0])) {
    const multiLineContent = content as Syllable[][];
    return (
      <div role="text" aria-label="Mantra with multiple lines">
        {multiLineContent.map((line, i) => (
          <div key={i} style={lineContainerStyle}>
            <SingleLineMantra line={line} />
          </div>
        ))}
      </div>
    );
  }

  // Single line mantra (Syllable[])
  return (
    <div role="text" aria-label="Mantra line">
      <SingleLineMantra line={content as Syllable[]} />
    </div>
  );
};

const SingleLineMantra: React.FC<{ line: Syllable[] }> = ({ line }) => {
  return (
    <span
      style={{
        display: 'inline-flex',
        gap: '0.03em',
        alignItems: 'center',
        flexWrap: 'wrap',
      }}
    >
      {line.map((syll, idx) => {
        if (!syll.char) {
          console.warn(`Invalid syllable char at index ${idx}`, syll);
          return (
            <span key={idx} style={syllContainerStyle} title="Invalid syllable">
              ?
            </span>
          );
        }
        return (
          <span key={idx} style={syllContainerStyle}>
            {syll.pitch === 'high' && <span style={markerStyle('top')}>|</span>}
            <span>{syll.char}</span>
            {syll.pitch === 'low' && <span style={markerStyle('bottom')}>-</span>}
          </span>
        );
      })}
    </span>
  );
};

export default MantraRenderer;
