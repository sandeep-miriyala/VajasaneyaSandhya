import React from 'react';
import { Syllable } from '../data/ritualsMantras';

type Props = {
  // The content to render can be:
  // - string (simple text),
  // - an array of Syllables (single line mantra),
  // - or an array of arrays of Syllables (multiple lines of mantra).
  content: string | Syllable[] | Syllable[][] | undefined;
};

// CSS style for pitch markers positioned either on top or bottom of the syllable
const markerStyle = (position: 'top' | 'bottom'): React.CSSProperties => ({
  position: 'absolute',
  [position]: position === 'top' ? '-0.5em' : '-0.3em',
  left: '50%',
  transform: 'translateX(-50%)',
  fontWeight: 600,
  fontSize: position === 'top' ? '0.45em' : '0.75em',
  color: '#444',
  lineHeight: 1,
  userSelect: 'none',  // prevent user selection for UI markers
  pointerEvents: 'none', // prevent mouse interaction
});

// Container style for each syllable with proper spacing and alignment
const syllContainerStyle: React.CSSProperties = {
  position: 'relative',
  display: 'inline-block',
  textAlign: 'center',
  minWidth: '1.1em',   // sufficient space per syllable
  marginRight: '0.03em', // tighter spacing between syllables
  fontSize: '1.3em',
};

// Container style for each mantra line with spacing below
const lineContainerStyle: React.CSSProperties = {
  marginBottom: '0.5em', // spacing between lines for readability
};

// Main component to render the mantra content appropriately based on type
const MantraRenderer: React.FC<Props> = ({ content }) => {
  // Return nothing if no content
  if (!content) return null;

  // If content is simple string, render as plain text span
  if (typeof content === 'string') {
    return <span>{content}</span>;
  }

  // If content is a multi-dimensional array (array of syllable arrays),
  // render each line individually inside its own container div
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

  // Otherwise, content is a single line (array of syllables),
  // render it with SingleLineMantra component
  return (
    <div role="text" aria-label="Mantra line">
      <SingleLineMantra line={content as Syllable[]} />
    </div>
  );
};

// Component to render a single line of the mantra syllables
const SingleLineMantra: React.FC<{ line: Syllable[] }> = ({ line }) => {
  return (
    <span
      style={{
        display: 'inline-flex',
        gap: '0.03em', // spacing between syllables
        alignItems: 'center',
        flexWrap: 'wrap',
      }}
    >
      {line.map((syll, idx) => {
        // Validate each syllable has a character to display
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
            {/* Display a top marker for high pitch */}
            {syll.pitch === 'high' && <span style={markerStyle('top')}>|</span>}

            {/* The syllable character */}
            <span>{syll.char}</span>

            {/* Display a bottom marker for low pitch */}
            {syll.pitch === 'low' && <span style={markerStyle('bottom')}>-</span>}
          </span>
        );
      })}
    </span>
  );
};

export default MantraRenderer;
