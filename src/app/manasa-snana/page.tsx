// src/app/manasa-snana/page.tsx
'use client'

import React from 'react';
import { manasaSnanaInstructions } from '@/data/manasaSnanaData';

// This is a reusable component for each mantra-action pair
const MantraItem = ({ mantra, action }: { mantra: string; action: string }) => (
  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-white dark:bg-zinc-800 p-3 rounded-lg shadow">
    <div className="font-semibold text-blue-900 dark:text-blue-200">{mantra}</div>
    <div className="text-gray-700 dark:text-gray-300">{action}</div>
  </div>
);

export default function ManasaSnanaPage() {
  return (
    <div className="max-w-4xl mx-auto p-4 text-gray-900 dark:text-gray-100">
      <h1 className="text-3xl font-bold text-center text-blue-900 dark:text-white mb-6">
        మానస స్నానము
      </h1>

      <section className="mb-8">
        <p className="mt-2">
          శ్లో॥ అపవిత్రః పవిత్రో వా సర్వావస్థాం గతోపి వా
          యః స్మరేత్ పుండరీకాక్షం స బాహ్యాభ్యంతర శ్శుచిః ॥
        </p>
        <div className="text-center font-bold text-lg my-2 space-y-1">
          <p>పుండరీకాక్ష ! పుండరీకాక్ష !! పుండరీకాక్ష !!!</p>
        </div>
        <p>
          శ్లో॥ గోవిందేతి సదా స్నానం గోవిందేతి సదా జపః గోవిందేతి సదా ధ్యానం సదా గోవిందకీర్తనం ॥
        </p>
      </section>

      <section className="mb-8">
        <h2 className="text-2xl font-bold text-blue-800 dark:text-blue-300 text-center border-b pb-2 mb-4">
          జప శ్లోకాలు
        </h2>
      </section>

      <section className="p-4 space-y-4 bg-gray-50 dark:bg-zinc-900 rounded-lg shadow">
        {manasaSnanaInstructions.map((item, index) => (
          <MantraItem key={index} mantra={item.mantra} action={item.action} />
        ))}
      </section>
       <section>
        <p className="text-center text-sm italic text-gray-600 dark:text-gray-400 my-4">
          కర్మేంద్రియములు 5, జ్ఞానేంద్రియములు - 5, తన్మాత్రలు - 5, ప్రాణములు - 5, అంతఃకరణము - 4, జీవునకు కలిగిన యీ 24 ప్రతిబంధకములు నివారణార్ధము 24 నమస్కారములు
        </p>
      </section>

      
    </div>
  );
}