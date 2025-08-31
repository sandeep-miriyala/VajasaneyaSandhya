import React from 'react';
import { RitualData } from '../data/ritualsMantras';
import MantraRenderer from './MantraRenderer';

type Props = {
  ritual: RitualData | undefined;
};

const RitualClientContent: React.FC<Props> = ({ ritual }) => {
  if (!ritual) return <div>Ritual not found.</div>;

  return (
    <div>
      <h1>{ritual.title}</h1>
      {ritual.description && <p>{ritual.description}</p>}

      {ritual.instructions && ritual.instructions.length > 0 ? (
        ritual.instructions.map((inst, idx) => (
          <div key={idx} style={{ marginBottom: '1em' }}>
            {inst.mantra ? <MantraRenderer content={inst.mantra} /> : <div>Mantra not available</div>}
            {inst.action && <p><strong>Action:</strong> {inst.action}</p>}
            {inst.explanation && <p><strong>Explanation:</strong> {inst.explanation}</p>}
          </div>
        ))
      ) : (
        <p>No instructions available.</p>
      )}
    </div>
  );
};

export default RitualClientContent;
