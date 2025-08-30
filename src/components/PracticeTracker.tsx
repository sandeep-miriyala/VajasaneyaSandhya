'use client';

import { useState, useEffect } from 'react';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';

const STORAGE_KEY = 'sandyam_practice_sessions';
const SESSIONS = [
  "🌅 ఉదయం",
  "☀️ మధ్యాహ్నం",
  "🌇 సాయంత్రం"
];

export default function PracticeTracker() {
  const [sessions, setSessions] = useState<Record<string, Record<string, number>>>({});
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [inputs, setInputs] = useState<Record<string, string>>({});
  const [toast, setToast] = useState<string | null>(null);
  const [alertMsg, setAlertMsg] = useState<string | null>(null);
  const [showAlert, setShowAlert] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) setSessions(JSON.parse(stored));
  }, []);

  const dateKey = selectedDate.toISOString().slice(0, 10);

  useEffect(() => {
    if (sessions[dateKey]) {
      const newInputs: Record<string, string> = {};
      SESSIONS.forEach(sess => {
        const key = sess.replace(/[\uD800-\uDBFF][\uDC00-\uDFFF]/g, "").trim();
        newInputs[key] = sessions[dateKey][key]?.toString() ?? "";
      });
      setInputs(newInputs);
    } else {
      setInputs({});
    }
  }, [dateKey, sessions]);

  const totalDay = (day: string) => sessions[day] ? Object.values(sessions[day]).reduce((a,b) => a+b, 0) : 0;
  const totalMonth = (month: string) => Object.entries(sessions)
    .filter(([date]) => date.startsWith(month))
    .reduce((sum, [, sess]) => sum + Object.values(sess).reduce((a,b) => a+b, 0), 0);
  const totalYear = (year: string) => Object.entries(sessions)
    .filter(([date]) => date.startsWith(year))
    .reduce((sum, [, sess]) => sum + Object.values(sess).reduce((a,b) => a+b, 0), 0);

  const calculateStreak = () => {
    let count = 0;
    let day = new Date();
    while(true){
      const key = day.toISOString().slice(0,10);
      const data = sessions[key];
      if(data && SESSIONS.every(sess => data[sess.replace(/[\uD800-\uDBFF][\uDC00-\uDFFF]/g,"").trim()] > 0)){
        count++;
        day = new Date(day.setDate(day.getDate()-1));
      } else break;
    }
    return count;
  };

  const dayTotal = totalDay(dateKey);
  const monthTotal = totalMonth(dateKey.slice(0,7));
  const yearTotal = totalYear(dateKey.slice(0,4));
  const streak = calculateStreak();

  const onInputChange = (sess: string, val: string) => {
    if(/^\d*$/.test(val)){
      setInputs(prev => ({ ...prev, [sess]: val }));
    } else {
      setToast("నమోదు సంఖ్యలు అঙ্কాలా ఉండాలి");
      setTimeout(() => setToast(null), 2000);
    }
  };

  const saveHandler = () => {
    if(Object.values(inputs).some(val => val !== "" && !/^\d+$/.test(val))){
      setAlertMsg("సక్రమమైన సంఖ్యలు నమోదు చేయండి");
      setShowAlert(true);
      return;
    }
    const updated = {...sessions};
    if(!updated[dateKey]) updated[dateKey] = {};
    Object.entries(inputs).forEach(([sess, val]) => {
      updated[dateKey][sess] = val === "" ? 0 : Number(val);
    });
    setSessions(updated);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    setToast("డేటా విజయవంతంగా సేవ్ అయ్యింది");
    setTimeout(() => setToast(null), 3000);
  };

  const disableBefore2025Aug = ({date, view}: {date: Date, view: string})=>(view==="month" && date < new Date("2025-08-01"));

  const tileContent = ({date, view}: {date: Date, view: string}) => {
    if(view !== "month") return null;
    const key = date.toISOString().slice(0,10);
    const dayData = sessions[key] ?? {};
    const total = Object.values(dayData).reduce((a,b) => a+b, 0);
    if(total===0) return null;
    return (
      <div className="text-xs mt-1 flex flex-col items-center select-none">
        <span className="text-green-700 font-semibold">{total} జపాలు</span>
        <div className="flex gap-1">
          {SESSIONS.map(sess=>{
            const k = sess.replace(/[\uD800-\uDBFF][\uDC00-\uDFFF]/g,"").trim();
            return <span key={k} className="text-[0.5rem] opacity-80" title={`${sess.trim()}: ${dayData[k] ?? 0} జపాలు`}>{dayData[k] > 0 ? "🕉️" : "⚪"}</span>
          })}
        </div>
      </div>
    )
  };

  const tileClassName = ({date, view}: {date: Date, view: string}) => {
    if(view !== "month") return "";
    const key = date.toISOString().slice(0,10);
    const data = sessions[key];
    if(!data) return "bg-gray-100 rounded";
    const total = Object.values(data).reduce((a,b)=>a+b, 0);
    if(total===0) return "bg-gray-100 rounded";
    if(total < SESSIONS.length) return "bg-yellow-200 rounded";
    return "bg-green-300 rounded font-semibold";
  };

  const closeAlert = () => setShowAlert(false);

  return(
    <>
      <div className="max-w-md mx-auto bg-yellow-50 p-6 rounded-lg shadow space-y-6 font-sans text-[#4a2c00]">
        <h1 className="text-3xl font-extrabold text-center mb-6">సంధ్యావందనం  ట్రాకర్</h1>
        {toast && <div role="alert" aria-live="assertive" className="fixed top-4 left-1/2 transform -translate-x-1/2 bg-green-700 text-white py-2 px-6 rounded shadow-lg z-50">{toast}</div>}
        <div className="text-center text-lg font-semibold mb-4"> ఎంపిక చేసిన తేదీ: {selectedDate.toLocaleDateString('te-IN',{year:'numeric', month:'long', day:'numeric'})} </div>

        <div className="bg-yellow-200 rounded p-4 shadow mb-4 text-center space-y-1">
          <p>ఈ రోజు: <b>{dayTotal}</b> జపాలు సంఖ్య</p>
          <p>ఈ నెల: <b>{monthTotal}</b> జపాలు సంఖ్య</p>
          <p>ఈ సంవత్సరం: <b>{yearTotal}</b> జపాలు సంఖ్య</p>
          <p>స్ట్రీక్స్: <b>{streak}</b> రోజు</p>
        </div>

        <Calendar
          value={selectedDate}
          onChange={(value) => {
            if(value instanceof Date) setSelectedDate(value);
            else if(Array.isArray(value) && value[0] instanceof Date) setSelectedDate(value[0]);
          }}
          tileDisabled={disableBefore2025Aug}
          tileContent={tileContent}
          tileClassName={tileClassName}
          locale="te-IN"
        />

        <p className="text-center my-4">ఎంపిక చేసిన తేదీకి జపాల సంఖ్య నమోదు చేయండి మరియు సేవ్ క్లిక్ చేయండి.</p>

        {SESSIONS.map(sess=>{
          const key = sess.replace(/[\uD800-\uDBFF][\uDC00-\uDFFF]/g,'').trim();
          return (
            <div key={key} className="flex justify-between items-center bg-yellow-100 p-3 rounded mb-2">
              <div className="flex items-center gap-2"><span>{sess.split(' ')[0]}</span> <span>{key}</span></div>
              <input
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={6}
                placeholder="0"
                value={inputs[key]??''}
                onChange={e=>{
                  const val = e.target.value;
                  if(/^\d*$/.test(val)) setInputs(prev=>({...prev,[key]: val}));
                }}
                className="w-20 p-1 rounded border border-gray-400 text-center"
                aria-label={`${key} యొక్క జపాల సంఖ్య`}
              />
            </div>
          )
        })}

        <button
          onClick={()=>{
            if(Object.values(inputs).some(val=> val!=="" && !/^\d+$/.test(val))) {
              setAlertMsg("సక్రమమైన సంఖ్యలను ఎంటర్ చేయండి");
              setShowAlert(true);
              return;
            }
            const updated = {...sessions};
            if(!updated[dateKey]) updated[dateKey] = {};
            Object.entries(inputs).forEach(([key,val])=>{
              updated[dateKey][key] = val === "" ? 0 : Number(val);
            });
            setSessions(updated);
            localStorage.setItem('sandyam_practice_sessions', JSON.stringify(updated));
            setToast("డేటా విజయవంతంగా సేవ్ అయ్యింది");
            setTimeout(() => setToast(null), 3000);
          }}
          className="w-full bg-green-700 text-white p-3 rounded mt-6"
        >సేవ్ చేయి</button>

        <button 
          onClick={() => setShowConfirm(true)} 
          className="w-full bg-red-600 text-white p-3 rounded mt-4"
        >డేటాను డిలీట్ చేయి</button>

        {showAlert && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" role="alert" aria-live="assertive">
            <div className="bg-yellow-50 p-4 rounded shadow max-w-xs">
              <p>{alertMsg}</p>
              <button onClick={() => setShowAlert(false)} className="mt-3 bg-green-700 text-white p-2 rounded hover:bg-green-800">సరే</button>
            </div>
          </div>
        )}

        {showConfirm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" role="dialog" aria-modal="true" aria-labelledby="confirm-title">
            <div className="bg-yellow-50 p-4 rounded shadow max-w-xs">
              <h2 id="confirm-title" className="text-xl font-semibold mb-2">డిలీట్ నిర్ధారణ</h2>
              <p>మీరు డేటాను సరిగా క్యాబిన్ చేయాలనుకుంటున్నారా? ఇది తిరిగి సాధ్యం కాదు.</p>
              <div className="flex justify-end gap-3 mt-3">
                <button onClick={() => setShowConfirm(false)} className="px-3 py-1 rounded bg-gray-400 hover:bg-gray-500">రద్దు</button>
                <button onClick={() => {
                  localStorage.removeItem('sandyam_practice_sessions');
                  setSessions({});
                  setShowConfirm(false);
                  setToast("డేటా ఉచితంగా తొలగించబడింది");
                  setTimeout(()=>setToast(null), 3000);
                }} className="px-3 py-1 rounded bg-red-600 hover:bg-red-700 text-white">అంగీకరించు</button>
              </div>
            </div>
          </div>
        )}
        
      </div>
    </>
  );

}
