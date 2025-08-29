'use client';

import { useState, useEffect } from 'react';

const STORAGE_KEY = 'sandhyavandanam_practice_sessions';
const ALL_SESSIONS = ['ఉదయం', 'మధ్యాహ్నం', 'సాయంత్రం'];


export default function PracticeTracker() {
  const [practiceSessions, setPracticeSessions] = useState<Record<string, string[]>>({});
  const [permission, setPermission] = useState<'default' | 'granted' | 'denied'>('default');
  const [reminderCount, setReminderCount] = useState<number>(3);
  const [showConfirm, setShowConfirm] = useState(false);
  const [showAlert, setShowAlert] = useState(false);
  const [alertMsg, setAlertMsg] = useState('');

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

  // Show confirm modal instead of JS confirm()
  const initiateClearAllData = () => {
    setShowConfirm(true);
  };

  // Handle user confirmation for clearing data
  const confirmClearData = (confirmed: boolean) => {
    setShowConfirm(false);
    if (confirmed) {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem('reminder_count');
      setPracticeSessions({});
      setReminderCount(3);

      setAlertMsg('మీ డేటా ఇంకా సూచనలు స్థానికంగా తొలగించబడ్డాయి.');
      setShowAlert(true);
    }
  };

  // Close alert modal
  const closeAlert = () => {
    setShowAlert(false);
  };

  return (
    <>
      <div className="p-6 max-w-md mx-auto bg-yellow-50 rounded-lg shadow-lg space-y-8 font-sans text-[#4e342e]">
        <h2 className="text-2xl font-bold text-center mb-4">దినసరి సాధన సెషన్‌లు</h2>

        {/* Reminder Count Selector */}
        <div>
          <label htmlFor="reminderCount" className="block font-semibold mb-2">
            మీరు ఎన్ని సార్లు గుర్తింపులు కావాలి?
          </label>
          <select
            id="reminderCount"
            value={reminderCount}
            onChange={handleReminderChange}
            className="w-full p-2 rounded border border-gray-300 focus:outline-none focus:ring-2 focus:ring-yellow-400"
          >
            <option value={0}>గుర్తింపు అవసరం లేదు</option>
            <option value={1}>ఒకసారి (ఉదయం)</option>
            <option value={2}>రెండు సార్లు (ఉదయం &amp; సాయంత్రం)</option>
            <option value={3}>మూడు సార్లు (ఉదయం, మధ్యాహ్నం &amp; సాయంత్రం)</option>
          </select>
        </div>

        {/* Sessions List */}
        <div className="space-y-4">
          {ALL_SESSIONS.map((session, index) => (
            <div key={session} className="flex justify-between items-center bg-yellow-100 rounded px-4 py-3">
              <span className="font-medium">{session}</span>
              <div className="flex items-center gap-3">
                {isSessionDone(session) ? (
                  <span className="text-green-700 font-semibold flex items-center gap-1">
                    పూర్తిగా{' '}
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-5 w-5"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2}
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  </span>
                ) : (
                  <button
                    onClick={() => markSessionDone(session)}
                    className="bg-yellow-300 hover:bg-yellow-400 text-[#4e342e] px-3 py-1 rounded shadow transition"
                  >
                    పూర్తి చేయండి
                  </button>
                )}

                <button
                  onClick={() => sendNotification(session, index)}
                  disabled={reminderCount === 0 || index >= reminderCount}
                  title={
                    reminderCount === 0
                      ? 'గుర్తింపు నిలిపివేయబడింది'
                      : index >= reminderCount
                      ? 'ఈ సెషన్‌కు గుర్తింపు లేదు'
                      : 'గుర్తింపు నోటిఫికేషన్ పంపండి'
                  }
                  className={`px-3 py-1 rounded shadow transition
                    ${
                      reminderCount === 0 || index >= reminderCount
                        ? 'bg-gray-300 text-gray-600 cursor-not-allowed'
                        : 'bg-yellow-200 hover:bg-yellow-300 text-[#4e342e] cursor-pointer'
                    }`}
                >
                  గుర్తింపు నోటిఫికేషన్
                </button>
              </div>
            </div>
          ))}
        </div>
        {/* Enable notifications button */}
        {permission !== 'granted' && permission !== 'denied' && (
          <button
            onClick={requestPermission}
            className="w-full bg-yellow-200 hover:bg-yellow-300 text-[#4e342e] py-2 rounded shadow transition"
          >
            నోటిఫికేషన్లు ఆన్ చేసుకోండి
          </button>
        )}

        {/* Clear all data button */}
        <button
          onClick={initiateClearAllData}
          className="w-full bg-red-500 hover:bg-red-600 text-white py-2 rounded shadow transition"
        >
          మొత్తం డేటా తొలగించండి
        </button>
      </div>

      {/* Confirmation Modal */}
      {showConfirm && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
          <div className="bg-yellow-50 rounded-lg p-6 max-w-sm w-full text-[#4e342e] shadow-lg">
            <h3 className="text-lg font-bold mb-4">నిర్ణయం</h3>
            <p className="mb-6">సర్వ డేటాను తొలగించాలనుకుంటున్నారా?</p>
            <div className="flex justify-end gap-4">
              <button
                onClick={() => confirmClearData(false)}
                className="px-4 py-2 rounded bg-gray-300 hover:bg-gray-400"
              >
                రద్దు
              </button>
              <button
                onClick={() => confirmClearData(true)}
                className="px-4 py-2 rounded bg-red-500 text-white hover:bg-red-600"
              >
                అంగీకరించు
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Alert Modal */}
      {showAlert && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
          <div className="bg-yellow-50 rounded-lg p-6 max-w-sm w-full text-[#4e342e] shadow-lg">
            <p>{alertMsg}</p>
            <div className="flex justify-center mt-6">
              <button
                onClick={closeAlert}
                className="px-4 py-2 rounded bg-yellow-400 hover:bg-yellow-500 text-white"
              >
                బాగుంది
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
