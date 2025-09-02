'use client';

import { useState, useEffect } from 'react';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';
import { FiSunrise, FiSun, FiSunset, FiCheckCircle, FiTrash2, FiSave } from 'react-icons/fi';

const STORAGE_KEY = 'sandyam_practice_sessions';
const SESSIONS = [
  { label: "🌅 ఉదయం", icon: <FiSunrise className="inline mr-1 text-yellow-500" /> },
  { label: "☀️ మధ్యాహ్నం", icon: <FiSun className="inline mr-1 text-yellow-600" /> },
  { label: "🌇 సాయంత్రం", icon: <FiSunset className="inline mr-1 text-orange-500" /> }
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
      SESSIONS.forEach(({ label }) => {
        const key = label.replace(/[\uD800-\uDBFF][\uDC00-\uDFFF]/g, "").trim();
        newInputs[key] = sessions[dateKey][key]?.toString() ?? "";
      });
      setInputs(newInputs);
    } else {
      setInputs({});
    }
  }, [dateKey, sessions]);

  const totalDay = (day: string) =>
    sessions[day] ? Object.values(sessions[day]).reduce((a, b) => a + b, 0) : 0;
  const totalMonth = (month: string) =>
    Object.entries(sessions)
      .filter(([date]) => date.startsWith(month))
      .reduce((sum, [, sess]) => sum + Object.values(sess).reduce((a, b) => a + b, 0), 0);
  const totalYear = (year: string) =>
    Object.entries(sessions)
      .filter(([date]) => date.startsWith(year))
      .reduce((sum, [, sess]) => sum + Object.values(sess).reduce((a, b) => a + b, 0), 0);

  const calculateStreak = () => {
    let count = 0;
    let day = new Date();
    while (true) {
      const key = day.toISOString().slice(0, 10);
      const data = sessions[key];
      if (
        data &&
        SESSIONS.every(
          ({ label }) => data[label.replace(/[\uD800-\uDBFF][\uDC00-\uDFFF]/g, "").trim()] > 0
        )
      ) {
        count++;
        day = new Date(day.setDate(day.getDate() - 1));
      } else break;
    }
    return count;
  };

  const dayTotal = totalDay(dateKey);
  const monthTotal = totalMonth(dateKey.slice(0, 7));
  const yearTotal = totalYear(dateKey.slice(0, 4));
  const streak = calculateStreak();

  const disableBefore2025Aug = ({ date, view }: { date: Date; view: string }) =>
    view === "month" && date < new Date("2025-08-01");

  const tileContent = ({ date, view }: { date: Date; view: string }) => {
    if (view !== "month") return null;
    const key = date.toISOString().slice(0, 10);
    const dayData = sessions[key] ?? {};
    const total = Object.values(dayData).reduce((a, b) => a + b, 0);
    if (total === 0) return null;
    return (
      <div className="text-xs mt-1 flex flex-col items-center select-none">
        <span className="text-green-700 font-semibold">{total} జపాలు</span>
        <div className="flex gap-1" aria-label="జపాల సెషన్లు">
          {SESSIONS.map(({ label }, idx) => {
            const k = label.replace(/[\uD800-\uDBFF][\uDC00-\uDFFF]/g, "").trim();
            return (
              <span
                key={k}
                className="text-[0.6rem] opacity-80"
                title={`${label.trim()}: ${dayData[k] ?? 0} జపాలు`}
                aria-hidden="true"
              >
                {dayData[k] > 0 ? "🕉️" : "⚪"}
              </span>
            );
          })}
        </div>
      </div>
    );
  };

  const tileClassName = ({ date, view }: { date: Date; view: string }) => {
    if (view !== "month") return "";
    const key = date.toISOString().slice(0, 10);
    const data = sessions[key];
    if (!data) return "bg-gray-100 rounded transition-colors";
    const total = Object.values(data).reduce((a, b) => a + b, 0);
    if (total === 0) return "bg-gray-100 rounded transition-colors";
    if (total < SESSIONS.length) return "bg-yellow-200 rounded transition-colors";
    return "bg-green-300 rounded font-semibold transition-colors";
  };

  return (
    <>
      <div className="max-w-md mx-auto bg-yellow-50 p-6 rounded-lg shadow space-y-6 font-sans text-[#4a2c00]">
        <h1 className="text-3xl font-extrabold text-center mb-6 flex items-center justify-center gap-2">
          <FiCheckCircle className="text-green-600" />
          అనుష్ఠానం ట్రాకర్
        </h1>

        {toast && (
          <div
            role="alert"
            aria-live="assertive"
            className="fixed top-4 left-1/2 transform -translate-x-1/2 bg-green-700 text-white py-2 px-6 rounded shadow-lg z-50"
          >
            {toast}
          </div>
        )}

        <div className="text-center text-lg font-semibold mb-4">
          ఎంపిక చేసిన తేదీ:{" "}
          {selectedDate.toLocaleDateString("te-IN", {
            year: "numeric",
            month: "long",
            day: "numeric",
          })}
        </div>

        {/* Summary Box */}
        <div className="bg-yellow-200 rounded p-4 shadow mb-4 text-center space-y-1 text-sm sm:text-base">
          <p>
            ఈ రోజు: <b>{dayTotal}</b> జపాలు
          </p>
          <p>
            ఈ నెల: <b>{monthTotal}</b> జపాలు
          </p>
          <p>
            ఈ సంవత్సరం: <b>{yearTotal}</b> జపాలు
          </p>
          <p>
            స్ట్రీక్స్: <b>{streak}</b> రోజులు
          </p>
        </div>

        {/* Responsive Calendar */}
        <div className="overflow-x-auto mb-6 -mx-6 px-6 rounded-lg shadow ring-1 ring-yellow-300">
          <Calendar
            value={selectedDate}
            onChange={(value) => {
              if (value instanceof Date) setSelectedDate(value);
              else if (Array.isArray(value) && value[0] instanceof Date) setSelectedDate(value[0]);
            }}
            tileDisabled={disableBefore2025Aug}
            tileContent={tileContent}
            tileClassName={tileClassName}
            locale="te-IN"
          />
        </div>

        <p className="text-center my-4 text-sm sm:text-base">
          ఎంపిక చేసిన తేదీకి జపాల సంఖ్య నమోదు చేసి సేవ్ క్లిక్ చేయండి.
        </p>

        {/* Inputs with icons */}
        <div className="space-y-3">
          {SESSIONS.map(({ label, icon }) => {
            const key = label.replace(/[\uD800-\uDBFF][\uDC00-\uDFFF]/g, "").trim();
            return (
              <div
                key={key}
                className="flex flex-col sm:flex-row justify-between items-center gap-2 bg-yellow-100 p-3 rounded"
              >
                <label
                  htmlFor={`input-${key}`}
                  className="flex items-center gap-3 text-base font-semibold cursor-pointer"
                >
                  {icon}
                  <span>{label.split(' ')[0]}</span> 
                  <span className="text-sm text-gray-600">{key}</span>
                </label>
                <input
                  id={`input-${key}`}
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={6}
                  placeholder="0"
                  value={inputs[key] ?? ""}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (/^\d*$/.test(val)) setInputs((prev) => ({ ...prev, [key]: val }));
                  }}
                  className="w-full sm:w-24 p-2 rounded border border-gray-400 text-center text-lg focus:outline-yellow-400"
                  aria-label={`${key} యొక్క జపాల సంఖ్య`}
                />
              </div>
            );
          })}
        </div>

        {/* Save and Delete Buttons */}
        <button
          onClick={() => {
            if (Object.values(inputs).some((val) => val !== "" && !/^\d+$/.test(val))) {
              setAlertMsg("దయచేసి సక్రమమైన సంఖ్యలను ఎంటర్ చేయండి");
              setShowAlert(true);
              return;
            }
            const updated = { ...sessions };
            if (!updated[dateKey]) updated[dateKey] = {};
            Object.entries(inputs).forEach(([key, val]) => {
              updated[dateKey][key] = val === "" ? 0 : Number(val);
            });
            setSessions(updated);
            localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
            setToast("డేటా విజయవంతంగా సేవ్ అయ్యింది");
            setTimeout(() => setToast(null), 3000);
          }}
          className="w-full bg-green-700 text-white p-3 rounded mt-6 text-lg font-semibold hover:bg-green-800 transition flex justify-center items-center gap-2"
          aria-label="డేటా సేవ్ చేయి"
        >
          <FiSave /> సేవ్ చేయి
        </button>

        <button
          onClick={() => setShowConfirm(true)}
          className="w-full bg-red-600 text-white p-3 rounded mt-4 text-lg font-semibold hover:bg-red-700 transition flex justify-center items-center gap-2"
          aria-label="డేటాను డిలీట్ చేయి"
        >
          <FiTrash2 /> డేటాను డిలీట్ చేయి
        </button>

        {/* Alert Modal */}
        {showAlert && (
          <div
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
            role="alert"
            aria-live="assertive"
          >
            <div className="bg-yellow-50 p-6 rounded shadow max-w-xs text-center">
              <p>{alertMsg}</p>
              <button
                onClick={() => setShowAlert(false)}
                className="mt-4 bg-green-700 text-white p-2 rounded hover:bg-green-800 w-full font-semibold"
              >
                సరే
              </button>
            </div>
          </div>
        )}

        {/* Confirmation Modal */}
        {showConfirm && (
          <div
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirm-title"
          >
            <div className="bg-yellow-50 p-6 rounded shadow max-w-xs">
              <h2 id="confirm-title" className="text-xl font-semibold mb-4 text-center">
                డిలీట్ నిర్ధరణ
              </h2>
              <p>
                మీరు డేటాను సరిగా తొలగించాలనుకుంటున్నారా? ఇది తిరిగి సాధ్యం కాదు.
              </p>
              <div className="flex justify-end gap-4 mt-6">
                <button
                  onClick={() => setShowConfirm(false)}
                  className="px-4 py-2 rounded bg-gray-400 hover:bg-gray-500 font-semibold"
                >
                  రద్దు
                </button>
                <button
                  onClick={() => {
                    localStorage.removeItem(STORAGE_KEY);
                    setSessions({});
                    setShowConfirm(false);
                    setToast("డేటా సరిపోయేలా తొలగించబడింది");
                    setTimeout(() => setToast(null), 3000);
                  }}
                  className="px-4 py-2 rounded bg-red-600 hover:bg-red-700 text-white font-semibold"
                >
                  అంగీకరించు
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
