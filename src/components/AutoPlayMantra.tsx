'use client';
import React, { useEffect, useRef, useState } from 'react';

const AutoPlayMusic: React.FC<{ src: string }> = ({ src }) => {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (audioRef.current) {
      const playPromise = audioRef.current.play();
      if (playPromise !== undefined) {
        playPromise.catch((e) => {
          setError('ఆడియో ఆటోప్లే నిలిపివేయబడింది, దయచేసి ప్లే బటన్ నొక్కండి.');
          console.log('Audio autoplay prevented:', e);
        });
      }
    }
  }, []);

  return (
    <div>
      <audio ref={audioRef} src={src} preload="auto" />
      {error && (
        <div style={{ color: 'red', marginTop: '10px' }}>
          {error}
          <button
            onClick={() => {
              setError(null);
              audioRef.current?.play();
            }}
            style={{ marginLeft: '10px', padding: '5px 10px' }}
          >
            ప్లే
          </button>
        </div>
      )}
    </div>
  );
};

export default AutoPlayMusic;
