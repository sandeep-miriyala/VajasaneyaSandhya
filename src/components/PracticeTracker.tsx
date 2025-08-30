'use client';

import { useState, useEffect } from 'react';

const STORAGE_KEY = 'sandhyavandanam_practice_sessions';
const ALL_SESSIONS = [
  "🌅 ఉదయం",      // ఉదయ కాలం
  "🌞 మధ్యాహ్నం",   // మధ్యాహ్నం కాలం
  "🌇 సాయంత్రం"    // సాయంత్రం కాలం
];


export default function PracticeTracker() {
  const [practiceSessions, setPracticeSessions] = useState<Record<string, string[]>>({});
  const [permission, setPermission] = useState<'default' | 'granted' | 'denied'>('default');
  const [reminderCount, setReminderCount] = useState<number>(3);
  const [showConfirm, setShowConfirm] = useState(false);
  const [showAlert, setShowAlert] = useState(false);
  const [alertMsg, setAlertMsg] = useState('');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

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
      showTemporaryToast(`${session} సెషన్ పూర్తయింది!`);
    }
  }

  function showTemporaryToast(message: string) {
    setToastMsg(message);
    setTimeout(() => setToastMsg(null), 3000);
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
    } else if (permission === 'default') {
      requestPermission();
    }
  };

  const handleReminderChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const count = Number(event.target.value);
    setReminderCount(count);
    localStorage.setItem('reminder_count', count.toString());
  };

  const initiateClearAllData = () => {
    setShowConfirm(true);
  };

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

  const closeAlert = () => {
    setShowAlert(false);
  };

  return (
    <>
      <div className="p-6 max-w-md mx-auto bg-yellow-50 rounded-lg shadow-lg space-y-6 font-sans text-[#4e342e]">

        <h2 className="text-3xl font-extrabold text-center mb-4">సాధన రోజువారీ ట్రాకింగ్</h2>

        {/* Simple user instructions */}
       <p className="text-center text-base leading-relaxed px-4">
  ఈ పేజీలో మీ సంధ్యావందనం సాధన సెషన్లను రోజువారీగా ట్రాక్ చేసుకోండి. <br />
  ఉదయం, మధ్యాహ్నం, సాయంత్రం సేషన్లను పూర్తి చేసినప్పుడు &quot;పూర్తి చేయండి&quot; తగిన బటనును నొక్కండి. <br />
  మీరు ఎన్ని సార్లు గుర్తింపు కావాలనుకుంటున్నారో ఎంచుకోండి. <br />
  గుర్తింపు నోటిఫికేషన్లు మీరు అనుమతిస్తే అందిస్తాము, తద్వారా మీ సాధన మరవకుండా ఉంటుంది.
</p>


        {/* Toast Notification */}
        {toastMsg && (
          <div
            role="alert"
            aria-live="assertive"
            className="fixed top-4 left-1/2 transform -translate-x-1/2 bg-green-500 text-white px-6 py-2 rounded shadow-md z-50"
          >
            {toastMsg}
          </div>
        )}

        {/* Reminder Count Selector */}
        <div>
          <label htmlFor="reminderCount" className="block font-semibold mb-2">
            మీరు ఎన్ని సార్లు గుర్తింపులు కావాలి?
          </label>
          <select
            id="reminderCount"
            value={reminderCount}
            onChange={handleReminderChange}
            className="w-full p-2 rounded border border-gray-300 focus:outline-yellow-400 focus:ring-2 focus:ring-yellow-400"
            aria-label="గుర్తింపు సౌకర్యాల సంఖ్య"
          >
            <option value={0}>గుర్తింపు వద్ద</option>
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

                <button
                  onClick={() => markSessionDone(session)}
                  disabled={isSessionDone(session)}
                  aria-pressed={isSessionDone(session)}
                  aria-label={isSessionDone(session) ? `${session} పూర్తయింది` : `${session} పూర్తి చేయండి`}
                  title={`${session} సాధన గుర్తింపు`}
                  className={`px-3 py-1 rounded shadow transition focus:outline-yellow-400 ${
                    isSessionDone(session)
                      ? 'bg-green-300 text-green-900 cursor-default'
                      : 'bg-yellow-300 hover:bg-yellow-400 text-[#4e342e] cursor-pointer'
                  }`}
                >
                  {isSessionDone(session) ? 'పూర్తిగా' : 'పూర్తి చేయండి'}
                </button>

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
                  className={`px-3 py-1 rounded shadow transition focus:outline-yellow-400 ${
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
        {permission === 'default' && (
          <button
            onClick={requestPermission}
            className="w-full bg-yellow-200 hover:bg-yellow-300 text-[#4e342e] py-2 rounded shadow transition focus:outline-yellow-400"
            aria-label="నోటిఫికేషన్లకు అనుమతి ఇవ్వండి"
          >
            నోటిఫికేషన్లు ఆన్ చేసుకోండి
          </button>
        )}

        {permission === 'denied' && (
          <p className="text-red-600 text-center text-sm mt-2">
            మీరు నోటిఫికేషన్లను నిరాకరించారు. గుర్తింపులకు బ్రౌజర్ సెట్టింగుల్లో అనుమతి ఇవ్వాలి.
          </p>
        )}

        {/* Clear all data button */}
        <button
          onClick={initiateClearAllData}
          className="w-full bg-red-500 hover:bg-red-600 text-white py-2 rounded shadow transition focus:outline-red-600"
          aria-label="మొత్తం డేటా తొలగించండి"
        >
          మొత్తం డేటా తొలగించండి
        </button>
      </div>

      {/* Confirmation Modal */}
      {showConfirm && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
          <div className="bg-yellow-50 rounded-lg p-6 max-w-sm w-full text-[#4e342e] shadow-lg" role="dialog" aria-modal="true" aria-labelledby="confirm-dialog-title">
            <h3 id="confirm-dialog-title" className="text-lg font-bold mb-4">నిర్ణయం</h3>
            <p className="mb-6">మరింత ధృవీకరణ కోసం, సర్వ డేటాను తొలగించాలనుకుంటున్నారా?</p>
            <div className="flex justify-end gap-4">
              <button
                onClick={() => confirmClearData(false)}
                className="px-4 py-2 rounded bg-gray-300 hover:bg-gray-400 focus:outline-gray-500"
              >
                రద్దు
              </button>
              <button
                onClick={() => confirmClearData(true)}
                className="px-4 py-2 rounded bg-red-500 text-white hover:bg-red-600 focus:outline-red-600"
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
          <div className="bg-yellow-50 rounded-lg p-6 max-w-sm w-full text-[#4e342e] shadow-lg" role="alert" aria-live="assertive">
            <p>{alertMsg}</p>
            <div className="flex justify-center mt-6">
              <button
                onClick={closeAlert}
                className="px-4 py-2 rounded bg-yellow-400 hover:bg-yellow-500 text-white focus:outline-yellow-500"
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
