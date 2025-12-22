'use client';

import { useEffect, useState } from 'react';
import WallpapersClient from './WallpapersClient'

export default function WallpapersSection() {
  const [images, setImages] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/wallpapers')
      .then((res) => res.json())
      .then((data) => {
        setImages(Array.isArray(data) ? data : []);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <p style={{ textAlign: 'center' }}>వాల్‌పేపర్లు లోడ్ అవుతున్నాయి…</p>;
  }

  return <WallpapersClient images={images} />;
}
