'use client';

import React, { useEffect, useState } from 'react';

type VideoItem = {
  file: string;
  label: string;
};

export default function VideoGallery() {
  const [videos, setVideos] = useState<VideoItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/videos')
      .then((res) => res.json())
      .then((data: VideoItem[]) => setVideos(data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <p className="text-center py-8 text-gray-500">లోడ్ అవుతోంది…</p>;
  }

  if (videos.length === 0) {
    return <p className="text-center py-8 text-gray-500">వీడియోలు ఏవీ కనుగొనబడలేదు.</p>;
  }

  return (
    <section className="max-w-2xl mx-auto space-y-8">
      {videos.map((item) => (
        <div key={item.file}>
          <h4 className="font-bold mb-2">{item.label}</h4>
          <video controls width="100%">
            <source src={`/video/${item.file}`} type="video/mp4" />
            Your browser does not support the video tag.
          </video>
        </div>
      ))}
    </section>
  );
}