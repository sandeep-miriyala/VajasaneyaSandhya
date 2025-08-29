'use client';

import { useState, useEffect } from 'react';

const STORAGE_KEY = 'sandhyavandanam_practice_sessions';

const ALL_SESSIONS = ['Morning', 'Afternoon', 'Evening'];

export default function PracticeTracker() {
  const [practiceSessions, setPracticeSessions] = useState<Record<string, string[]>>({});
  const [permission, setPermission] = useState<'default' | 'granted' | 'denied'>('default');
  const [reminderCount, setReminderCount] = useState<number>(3); // Default all 3 reminders

  useEffect(() => {
    const storedSessions = localStorage.getItem(STORAGE_KEY);
    if (storedSessions) setPracticeSessions(JSON.parse(storedSessions));

    const storedCount = localStorage.getItem('reminder_count');
    if (storedCount) setReminderCount(Number(storedCount));

    if (typeof window !== 'undefined' && 'Notification' in window) {
      setPermission(Notification.permission);
    }
  }, []);

  const today = new Date().toISOString().slice(0, 10);

  function isSessionDone(session: string) {
    return practiceSessions[today]?.includes(session);
  }

  function markSessionDone(session: string) {
    const updated = { ...practiceSessions };
    if (!updated[today]) updated[today] = [];
    if (!updated[today].includes(session)) {
      updated[today].push(session);
      setPracticeSessions(updated);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    }
  }

  const requestPermission = () => {
    Notification.requestPermission().then(p => setPermission(p));
  };

  const sendNotification = (session: string, index: number) => {
    if (reminderCount === 0) return;
    if (index >= reminderCount) return;

    if (permission === 'granted') {
      new Notification(`వాజసనేయీ సంధ్యావందనం గుర్తింపు - ${session}`, {
        body: `${session} సంధ్యావందనం చేయడం మరవకండి!`,
        icon: '/icons/Logo.png',
      });
    } else {
      requestPermission();
    }
  };

  const handleReminderChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const count = Number(event.target.value);
    setReminderCount(count);
    localStorage.setItem('reminder_count', count.toString());
  };

  const clearAllData = () => {
    if (confirm('సర్వ డేటా తొలగించబడును. మీరు నిర్ధారించారా?')) {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem('reminder_count');
      setPracticeSessions({});
      setReminderCount(3);
      alert('మీ డేటా ఇంకా సూచనలు స్థానికంగా తొలగించబడ్డాయి.');
    }
  };

  return (
    <div className="p-4 max-w-md mx-auto bg-yellow-50 rounded shadow space-y-6">
      <h2 className="text-xl font-bold">దినసరి సాధన సెషన్‌లు</h2>

      <div>
        <label htmlFor="reminderCount" className="block font-semibold mb-2">
          మీరు ఎన్ని సార్లు గుర్తింపులు కావాలి?
        </label>
        <select
          id="reminderCount"
          value={reminderCount}
          onChange={handleReminderChange}
          className="p-2 rounded border border-gray-300"
        >
          <option value={0}>గుర్తింపు అవసరం లేదు</option>
          <option value={1}>ఒకసారి (ఉదయం)</option>
          <option value={2}>రెండు సార్లు (ఉదయం & సాయంత్రం)</option>
          <option value={3}>మూడు సార్లు (ఉదయం, మధ్యాహ్నం & సాయంత్రం)</option>
        </select>
      </div>

      {ALL_SESSIONS.map((session, index) => (
        <div key={session} className="flex justify-between items-center">
          <span>{session}</span>
          {isSessionDone(session) ? (
            <span className="text-green-700 font-semibold">పూర్తి ✔️</span>
          ) : (
            <button
              onClick={() => markSessionDone(session)}
              className="bg-yellow-300 px-3 py-1 rounded hover:bg-yellow-400 transition"
            >
              పూర్తి చేయండి
            </button>
          )}
          <button
            onClick={() => sendNotification(session, index)}
            className="ml-2 bg-yellow-200 px-3 py-1 rounded hover:bg-yellow-300 transition"
            disabled={reminderCount === 0 || index >= reminderCount}
            title={
              reminderCount === 0
                ? 'గుర్తింపు నిలిపివేయబడింది'
                : index >= reminderCount
                ? 'ఈ సెషన్‌కు గుర్తింపు లేదు'
                : 'గుర్తింపు నోటిఫికేషన్ పంపండి'
            }
          >
            గుర్తింపు నోటిఫికేషన్
          </button>
        </div>
      ))}

      {permission !== 'granted' && permission !== 'denied' && (
        <button
          onClick={requestPermission}
          className="mt-4 bg-yellow-200 px-4 py-2 rounded hover:bg-yellow-300 transition"
        >
          నోటిఫికేషన్లు ఆన్ చేసుకోండి
        </button>
      )}

      <button
        onClick={clearAllData}
        className="mt-6 w-full bg-red-400 text-white py-2 rounded hover:bg-red-500 transition"
        type="button"
      >
        మొత్తం డేటా తొలగించండి
      </button>
    </div>
  );
}
