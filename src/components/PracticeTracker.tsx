'use client';

import { useState, useEffect, useMemo } from "react";
import Calendar from "react-calendar";
import "react-calendar/dist/Calendar.css";
import './Styles/PracticeTracker.css';

import {
  FiSunrise,
  FiSun,
  FiSunset,
  FiSave,
  FiTrash2,
} from "react-icons/fi";

const STORAGE_KEY = "sandyam_practice_sessions";

const SESSIONS = [
  { label: "🌅 ఉదయం", icon: <FiSunrise className="icon-sunrise" /> },
  { label: "☀️ మధ్యాహ్నం", icon: <FiSun className="icon-sun" /> },
  { label: "🌇 సాయంత్రం", icon: <FiSunset className="icon-sunset" /> },
];

const cleanLabelKey = (label: string) => label.replace(/[\uD800-\uDBFF][\uDC00-\uDFFF]/g, "").trim();

export default function PracticeTracker() {
  const [sessions, setSessions] = useState<Record<string, Record<string, number>>>({});
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [inputs, setInputs] = useState<Record<string, string>>({});
  const [toast, setToast] = useState<string | null>(null);
  const [alertMsg, setAlertMsg] = useState<string | null>(null);
  const [showAlert, setShowAlert] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Load sessions from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) setSessions(JSON.parse(stored));
  }, []);

  const dateKey = useMemo(() => selectedDate.toISOString().slice(0, 10), [selectedDate]);

  // Update inputs when date or sessions change
  useEffect(() => {
    if (sessions[dateKey]) {
      const newInputs: Record<string, string> = {};
      SESSIONS.forEach(({ label }) => {
        const key = cleanLabelKey(label);
        newInputs[key] = sessions[dateKey][key]?.toString() ?? "";
      });
      setInputs(newInputs);
    } else setInputs({});
  }, [dateKey, sessions]);

  const totalDay = (day: string) => sessions[day] ? Object.values(sessions[day]).reduce((a, b) => a + b, 0) : 0;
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
        SESSIONS.every(({ label }) => data[cleanLabelKey(label)] > 0)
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
      <div className="tile-content" aria-label="జపాల మొత్తం మరియు సెషన్లు">
        <span className="tile-total">{total} జపాలు</span>
        <div className="tile-icons" aria-hidden="true">
          {SESSIONS.map(({ label }) => {
            const k = cleanLabelKey(label);
            return (
              <span key={k} title={`${label.trim()}: ${dayData[k] ?? 0} జపాలు`} className="tile-icon">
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
    if (!data) return "tile-empty";
    const total = Object.values(data).reduce((a, b) => a + b, 0);
    if (total === 0) return "tile-empty";
    if (total < SESSIONS.length) return "tile-partial";
    return "tile-full";
  };

  const isSaveDisabled = useMemo(() => {
    if (!sessions[dateKey]) {
      return Object.values(inputs).every(val => val === "");
    }
    return SESSIONS.every(({ label }) => {
      const key = cleanLabelKey(label);
      const savedVal = sessions[dateKey][key]?.toString() ?? "";
      return savedVal === inputs[key];
    });
  }, [inputs, sessions, dateKey]);

  const handleSave = () => {
    if (Object.values(inputs).some(val => val !== "" && !/^\d+$/.test(val))) {
      setAlertMsg("దయచేసి సరైన సంఖ్యలను మాత్రమే నమోదు చేయండి");
      setShowAlert(true);
      return;
    }
    setIsSaving(true);
    const updated = { ...sessions };
    if (!updated[dateKey]) updated[dateKey] = {};
    Object.entries(inputs).forEach(([key, val]) => {
      updated[dateKey][key] = val === "" ? 0 : Number(val);
    });
    setSessions(updated);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    setToast("డేటా విజయవంతంగా సేవ్ చేయబడింది");
    setTimeout(() => setToast(null), 3000);
    setIsSaving(false);
  };

  const formattedSelectedDate = selectedDate.toLocaleDateString('te-IN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'long',
  });

  return (
    <>
      <div className="container">
        <div className="selected-date-text">
          ఎంపిక చేసిన తేదీ: {formattedSelectedDate}
        </div>

        <div className="stats-box">
          <p>ఈ రోజు: <b>{dayTotal}</b> జపాలు</p>
          <p>ఈ నెల: <b>{monthTotal}</b> జపాలు</p>
          <p>ఈ సంవత్సరం: <b>{yearTotal}</b> జపాలు</p>
          <p>స్ట్రీక్స్: <b>{streak}</b> రోజులు</p>
        </div>

        <div className="calendar-box">
          <Calendar
            value={selectedDate}
            onChange={value => {
              if (value instanceof Date) setSelectedDate(value);
              else if (Array.isArray(value) && value[0] instanceof Date) setSelectedDate(value[0]);
            }}
            tileDisabled={disableBefore2025Aug}
            tileContent={tileContent}
            tileClassName={tileClassName}
            locale="te-IN"
            className="calendar-rounded"
          />
        </div>

        <p className="instructions-text">
          ఎంపిక చేసిన తేదీకి జపాల సంఖ్య నమోదు చేసి సేవ్ క్లిక్ చేయండి.
        </p>

        <div className="inputs-list">
          {SESSIONS.map(({ label, icon }) => {
            const key = cleanLabelKey(label);
            return (
              <div key={key} className="input-row">
                <label htmlFor={key} className="input-label">
                  {icon}
                  <span>{label.split(" ")[0]}</span>
                </label>
                <input
                  id={key}
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  placeholder="0"
                  value={inputs[key] ?? ""}
                  onChange={e => {
                    const val = e.target.value;
                    if (/^\d*$/.test(val)) setInputs((prev) => ({ ...prev, [key]: val }));
                  }}
                  className="input-field"
                  aria-label={`${key} యొక్క జపాల సంఖ్య`}
                />
              </div>
            );
          })}
        </div>

        <div className="action-buttons">
          <button
            onClick={handleSave}
            disabled={isSaveDisabled || isSaving}
            className="btn-save"
            aria-label="డేటా సేవ్ చేయి"
          >
            <FiSave />
            {isSaving ? "సేవ్ అవుతోంది..." : "సేవ్ చేయి"}
          </button>

          <button
            onClick={() => setShowConfirm(true)}
            className="btn-delete"
            aria-label="డేటాను డిలీట్ చేయి"
          >
            <FiTrash2 /> డిలీట్
          </button>
        </div>

        {/* Alert Modal */}
        {showAlert && (
          <div role="alertdialog" aria-modal="true" className="modal-backdrop">
            <div className="modal-content">
              <p>{alertMsg}</p>
              <button
                onClick={() => setShowAlert(false)}
                className="btn-ok"
                autoFocus
              >
                బాగుంది
              </button>
            </div>
          </div>
        )}

        {/* Confirm Delete Modal */}
        {showConfirm && (
          <div role="dialog" aria-modal="true" className="modal-backdrop">
            <div className="modal-content">
              <h3 className="modal-title">నిశ్చితార్థం</h3>
              <p>మీరు డాటాను తొలగించడానికి నిజంగా సంతోషిస్తారా? ఈ చర్య తిరిగి తీసుకోవచ్చు.</p>
              <div className="modal-buttons">
                <button
                  onClick={() => setShowConfirm(false)}
                  className="btn-cancel"
                >
                  రద్దు
                </button>
                <button
                  onClick={() => {
                    localStorage.removeItem(STORAGE_KEY);
                    setSessions({});
                    setShowConfirm(false);
                    setToast("డేటా తొలగించబడింది");
                    setTimeout(() => setToast(null), 3000);
                  }}
                  className="btn-confirm"
                >
                  నిర్ధారించు
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {toast && (
        <div role="alert" aria-live="assertive" className="toast animate-fadeInOut">
          {toast}
        </div>
      )}

      <style jsx>{`
        @keyframes fadeInOut {
          0%, 100% { opacity: 0; }
          10%, 90% { opacity: 1; }
        }
      `}</style>
    </>
  );
}
