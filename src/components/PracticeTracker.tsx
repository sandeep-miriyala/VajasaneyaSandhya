'use client';

import { useState, useEffect, useMemo, useRef } from "react";
import Calendar from "react-calendar";
import "react-calendar/dist/Calendar.css";
import './Styles/PracticeTracker.css';

import { SunIcon as FiSun } from "@yuktishaalaa/yuktai/icons";
import { DeleteIcon as FiTrash2 } from "@yuktishaalaa/yuktai/icons";
import { SunriseIcon as FiSunrise, SunsetIcon as FiSunset, SaveIcon as FiSave } from "@yuktishaalaa/yuktai/icons";

import type { AgentResult } from "@/lib/agents/usePanchangaAgent";
import SadhanaCharts from "@/components/SadhanaCharts";

/* ================= CONSTANTS ================= */

const SELF_STORAGE_KEY = "sandyam_practice_sessions";
const FAMILY_MEMBERS_KEY = "sandyam_family_members";
const FAMILY_SESSIONS_KEY = "sandyam_family_sessions";

const SESSION_DEFS = [
  { key: "morning", label: "ఉదయం", emoji: "🌅", Icon: FiSunrise, iconClass: "icon-sunrise" },
  { key: "noon", label: "మధ్యాహ్నం", emoji: "☀️", Icon: FiSun, iconClass: "icon-sun" },
  { key: "evening", label: "సాయంత్రం", emoji: "🌇", Icon: FiSunset, iconClass: "icon-sunset" },
] as const;

type SessionKey = typeof SESSION_DEFS[number]["key"];
type DaySessions = Partial<Record<SessionKey, number>>;
type SessionsByDate = Record<string, DaySessions>;
type FamilyMember = { id: string; name: string };

const makeId = () => Math.random().toString(36).slice(2, 10);

/* ================= DATE HELPERS ================= */

function toLocalDateKey(date: Date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function isSameLocalDay(a: Date, b: Date) {
  return toLocalDateKey(a) === toLocalDateKey(b);
}

function daySessionTotal(day?: DaySessions) {
  if (!day) return 0;
  return Object.values(day).reduce((a, b) => a + (b ?? 0), 0);
}

function isDayComplete(day?: DaySessions) {
  if (!day) return false;
  return SESSION_DEFS.every(({ key }) => (day[key] ?? 0) > 0);
}

function totalAcrossAllDates(sessions?: SessionsByDate) {
  if (!sessions) return 0;
  return Object.values(sessions).reduce((sum, day) => sum + daySessionTotal(day), 0);
}

/* ================= SHARED CONFIRM DIALOG ================= */

function ConfirmDialog({
  open,
  titleId,
  descId,
  title,
  description,
  confirmLabel,
  cancelLabel = "రద్దు",
  onConfirm,
  onCancel,
  danger = true,
  singleButton = false,
}: {
  open: boolean;
  titleId: string;
  descId: string;
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
  danger?: boolean;
  singleButton?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) ref.current?.focus();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCancel();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div role={singleButton ? "alertdialog" : "dialog"} aria-modal="true" className="modal-backdrop">
      <div
        className="modal-content"
        ref={ref}
        tabIndex={-1}
        aria-labelledby={titleId}
        aria-describedby={descId}
      >
        <h3 id={titleId} className="modal-title">{title}</h3>
        <p id={descId}>{description}</p>
        <div className={singleButton ? undefined : "modal-buttons"}>
          {!singleButton && (
            <button onClick={onCancel} className="btn-cancel">{cancelLabel}</button>
          )}
          <button onClick={onConfirm} autoFocus={singleButton} className={danger ? "btn-confirm" : "btn-ok"}>
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ================= PANCHANGAM SUMMARY CARD =================
   Now date-aware. selectedDate is lifted from PersonTracker up to the
   top level (see PracticeTracker below) specifically so this card can
   see what was clicked on the calendar.

   - If the selected date is today: shows the live `agent` data, same
     as before.
   - If a different date is selected AND `getPanchangamForDate` was
     supplied: uses that instead of fabricating anything.
   - Otherwise: says plainly that detailed panchangam isn't available
     for that date, rather than silently continuing to show "today's"
     data as if it belonged to the selected day. */

function PanchangamCard({
  agent,
  selectedDate,
  getPanchangamForDate,
}: {
  agent: AgentResult;
  selectedDate: Date;
  getPanchangamForDate?: (date: Date) => AgentResult | undefined;
}) {
  const today = new Date();
  const isToday = isSameLocalDay(selectedDate, today);

  const dateSpecificAgent = isToday ? agent : getPanchangamForDate?.(selectedDate);

  const selectedLabel = selectedDate.toLocaleDateString('te-IN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'long',
  });

  return (
    <div
      className="mb-4 rounded-2xl border p-4 flex items-center gap-3"
      style={{ borderColor: "color-mix(in srgb, var(--link) 20%, transparent)", background: "color-mix(in srgb, var(--link) 6%, transparent)" }}
    >
      <div
        className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0"
        style={{ background: "color-mix(in srgb, var(--link) 10%, transparent)" }}
        aria-hidden="true"
      >
        <FiSun style={{ color: "var(--link)" }} />
      </div>
      <div className="min-w-0">
        <p className="text-sm font-bold" style={{ color: "var(--link)" }}>
          {isToday ? "ఇవాళ పంచాంగం" : selectedLabel}
        </p>

        {dateSpecificAgent ? (
          dateSpecificAgent.isRahuKaal ? (
            <p className="text-xs" style={{ color: "var(--error)" }}>
              రాహుకాలం జరుగుతోంది{dateSpecificAgent.rahuKaal ? ` (${dateSpecificAgent.rahuKaal})` : ""}
            </p>
          ) : dateSpecificAgent.status === "success" && dateSpecificAgent.sandhyaType ? (
            <p className="text-xs" style={{ color: "var(--text-muted)" }}>
              {dateSpecificAgent.label} సంధ్య
              {isToday && dateSpecificAgent.displayMode === "sandhya_active" && dateSpecificAgent.minutesLeft > 0
                ? ` · ${dateSpecificAgent.minutesLeft} నిమిషాలు మిగిలి ఉన్నాయి`
                : ""}
            </p>
          ) : (
            <p className="text-xs" style={{ color: "var(--text-muted)" }}>
              సాధన పూర్తయ్యాక కింద లెక్క నమోదు చేయండి
            </p>
          )
        ) : (
          // Honest fallback instead of silently showing today's data for
          // a different selected date.
          <p className="text-xs" style={{ color: "var(--text-muted)" }}>
            ఈ తేదీ కోసం పంచాంగ వివరాలు అందుబాటులో లేవు — పైన కనిపించేది ప్రస్తుత సమయానికి సంబంధించినది మాత్రమే.
          </p>
        )}
      </div>
    </div>
  );
}

/* ================= PER-PERSON TRACKER =================
   selectedDate is now a CONTROLLED prop (previously its own internal
   useState), so the calendar selection is visible to PanchangamCard —
   that's the actual fix for "panchangam not updating per clicked date". */

function PersonTracker({
  sessions,
  onSessionsChange,
  heading,
  deleteAllLabel,
  idPrefix,
  selectedDate,
  onSelectedDateChange,
}: {
  sessions: SessionsByDate;
  onSessionsChange: (next: SessionsByDate) => void;
  heading?: string;
  deleteAllLabel: string;
  idPrefix: string;
  selectedDate: Date;
  onSelectedDateChange: (date: Date) => void;
}) {
  const [inputs, setInputs] = useState<Record<string, string>>({});
  const [toast, setToast] = useState<string | null>(null);
  const [alertMsg, setAlertMsg] = useState<string | null>(null);
  const [showAlert, setShowAlert] = useState(false);
  const [showDayDelete, setShowDayDelete] = useState(false);
  const [showAllDelete, setShowAllDelete] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const dayDeleteTriggerRef = useRef<HTMLButtonElement>(null);
  const allDeleteTriggerRef = useRef<HTMLButtonElement>(null);

  const dateKey = useMemo(() => toLocalDateKey(selectedDate), [selectedDate]);

  useEffect(() => {
    const day = sessions[dateKey];
    if (day) {
      const next: Record<string, string> = {};
      SESSION_DEFS.forEach(({ key }) => {
        next[key] = day[key]?.toString() ?? "";
      });
      setInputs(next);
    } else {
      setInputs({});
    }
  }, [dateKey, sessions]);

  const dayTotal = daySessionTotal(sessions[dateKey]);

  const monthTotal = useMemo(() => {
    const prefix = dateKey.slice(0, 7);
    return Object.entries(sessions)
      .filter(([d]) => d.startsWith(prefix))
      .reduce((sum, [, day]) => sum + daySessionTotal(day), 0);
  }, [sessions, dateKey]);

  const yearTotal = useMemo(() => {
    const prefix = dateKey.slice(0, 4);
    return Object.entries(sessions)
      .filter(([d]) => d.startsWith(prefix))
      .reduce((sum, [, day]) => sum + daySessionTotal(day), 0);
  }, [sessions, dateKey]);

  const streak = useMemo(() => {
    let count = 0;
    let day = new Date();
    for (let i = 0; i < 3660; i++) {
      const key = toLocalDateKey(day);
      if (isDayComplete(sessions[key])) {
        count++;
        day = new Date(day.getFullYear(), day.getMonth(), day.getDate() - 1);
      } else {
        break;
      }
    }
    return count;
  }, [sessions]);

  const disableBefore2025Aug = ({ date, view }: { date: Date; view: string }) =>
    view === "month" && date < new Date(2025, 7, 1);

  const tileContent = ({ date, view }: { date: Date; view: string }) => {
    if (view !== "month") return null;
    const key = toLocalDateKey(date);
    const dayData = sessions[key];
    const total = daySessionTotal(dayData);
    if (total === 0) return null;
    return (
      <div className="tile-content" aria-label="జపాల మొత్తం మరియు సెషన్లు">
        <span className="tile-total">{total} జపాలు</span>
        <div className="tile-icons" aria-hidden="true">
          {SESSION_DEFS.map(({ key: sKey, label }) => (
            <span key={sKey} title={`${label}: ${dayData?.[sKey] ?? 0} జపాలు`} className="tile-icon">
              {dayData?.[sKey] ? "🕉️" : "⚪"}
            </span>
          ))}
        </div>
      </div>
    );
  };

  const tileClassName = ({ date, view }: { date: Date; view: string }) => {
    if (view !== "month") return "";
    const key = toLocalDateKey(date);
    const total = daySessionTotal(sessions[key]);
    if (total === 0) return "tile-empty";
    if (total < SESSION_DEFS.length) return "tile-partial";
    return "tile-full";
  };

  const isSaveDisabled = useMemo(() => {
    const day = sessions[dateKey];
    if (!day) return Object.values(inputs).every((v) => v === "" || v === "0");
    return SESSION_DEFS.every(
      ({ key }) => (day[key]?.toString() ?? "") === (inputs[key] ?? "")
    );
  }, [inputs, sessions, dateKey]);

  const handleSave = () => {
    if (Object.values(inputs).some((v) => v !== "" && !/^\d+$/.test(v))) {
      setAlertMsg("దయచేసి సరైన సంఖ్యలను మాత్రమే నమోదు చేయండి");
      setShowAlert(true);
      return;
    }
    setIsSaving(true);
    const updatedDay: DaySessions = {};
    SESSION_DEFS.forEach(({ key }) => {
      updatedDay[key] = inputs[key] ? Number(inputs[key]) : 0;
    });
    onSessionsChange({ ...sessions, [dateKey]: updatedDay });
    setToast("డేటా విజయవంతంగా సేవ్ చేయబడింది");
    setTimeout(() => setToast(null), 3000);
    setIsSaving(false);
  };

  const handleDeleteDay = () => {
    const next = { ...sessions };
    delete next[dateKey];
    onSessionsChange(next);
    setShowDayDelete(false);
    setToast("ఈ రోజు ఎంట్రీ తొలగించబడింది");
    setTimeout(() => setToast(null), 3000);
    dayDeleteTriggerRef.current?.focus();
  };

  const handleDeleteAll = () => {
    onSessionsChange({});
    setShowAllDelete(false);
    setToast("మొత్తం చరిత్ర తొలగించబడింది");
    setTimeout(() => setToast(null), 3000);
    allDeleteTriggerRef.current?.focus();
  };

  const formattedSelectedDate = selectedDate.toLocaleDateString('te-IN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'long',
  });

  const hasAnyHistory = Object.keys(sessions).length > 0;
  const hasTodayEntry = !!sessions[dateKey];

  return (
    <div>
      {heading && (
        <p className="selected-date-text" style={{ fontWeight: 700, marginBottom: 4 }}>
          {heading}
        </p>
      )}

      <div className="selected-date-text">
        ఎంపిక చేసిన తేదీ: {formattedSelectedDate}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 my-3">
        <div className="rounded-xl px-3 py-2" style={{ background: "#0F4C430D" }}>
          <p className="text-xs" style={{ color: "#2f5f58" }}>ఈ రోజు</p>
          <p className="text-lg font-bold" style={{ color: "#0F4C43" }}>{dayTotal}</p>
        </div>
        <div className="rounded-xl px-3 py-2" style={{ background: "#0F4C430D" }}>
          <p className="text-xs" style={{ color: "#2f5f58" }}>ఈ నెల</p>
          <p className="text-lg font-bold" style={{ color: "#0F4C43" }}>{monthTotal}</p>
        </div>
        <div className="rounded-xl px-3 py-2" style={{ background: "#0F4C430D" }}>
          <p className="text-xs" style={{ color: "#2f5f58" }}>ఈ సంవత్సరం</p>
          <p className="text-lg font-bold" style={{ color: "#0F4C43" }}>{yearTotal}</p>
        </div>
        <div className="rounded-xl px-3 py-2" style={{ background: streak > 0 ? "#0F4C4318" : "#0F4C430D" }}>
          <p className="text-xs" style={{ color: "#2f5f58" }}>స్ట్రీక్</p>
          <p className="text-lg font-bold" style={{ color: "#0F4C43" }}>{streak} రోజులు</p>
        </div>
      </div>

      <div className="calendar-box">
        <Calendar
          value={selectedDate}
          onChange={(value) => {
            if (value instanceof Date) onSelectedDateChange(value);
            else if (Array.isArray(value) && value[0] instanceof Date) onSelectedDateChange(value[0]);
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
        {SESSION_DEFS.map(({ key, label, emoji, Icon, iconClass }) => (
          <div key={key} className="input-row">
            <label htmlFor={`${idPrefix}-${key}`} className="input-label">
              <Icon className={iconClass} />
              <span>{emoji} {label}</span>
            </label>
            <input
              id={`${idPrefix}-${key}`}
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              placeholder="0"
              value={inputs[key] ?? ""}
              onChange={(e) => {
                const val = e.target.value;
                if (/^\d*$/.test(val)) setInputs((prev) => ({ ...prev, [key]: val }));
              }}
              className="input-field"
              aria-label={`${label} జపాల సంఖ్య`}
            />
          </div>
        ))}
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
          ref={dayDeleteTriggerRef}
          onClick={() => setShowDayDelete(true)}
          disabled={!hasTodayEntry}
          className="btn-delete"
          aria-label="ఈ రోజు ఎంట్రీ తొలగించు"
        >
          <FiTrash2 /> ఈ రోజు తొలగించు
        </button>
      </div>

      <SadhanaCharts
        sessions={sessions}
        year={selectedDate.getFullYear()}
        onPickDate={onSelectedDateChange}
      />

      {hasAnyHistory && (
        <button
          onClick={() => setShowAllDelete(true)}
          ref={allDeleteTriggerRef}
          className="text-xs underline mt-2"
          style={{ color: "#a3241a" }}
        >
          మొత్తం చరిత్రను తొలగించు
        </button>
      )}

      <ConfirmDialog
        open={showAlert}
        titleId={`${idPrefix}-alert-title`}
        descId={`${idPrefix}-alert-desc`}
        title="తప్పు నమోదు"
        description={alertMsg ?? ""}
        confirmLabel="బాగుంది"
        onConfirm={() => setShowAlert(false)}
        onCancel={() => setShowAlert(false)}
        danger={false}
        singleButton
      />

      <ConfirmDialog
        open={showDayDelete}
        titleId={`${idPrefix}-day-delete-title`}
        descId={`${idPrefix}-day-delete-desc`}
        title="ఈ రోజు ఎంట్రీ తొలగించాలా?"
        description={`${formattedSelectedDate} నాటి జపాల లెక్క తొలగిపోతుంది. ఈ చర్య ఎప్పటికీ రద్దు చేయబడదు.`}
        confirmLabel="తొలగించు"
        onConfirm={handleDeleteDay}
        onCancel={() => { setShowDayDelete(false); dayDeleteTriggerRef.current?.focus(); }}
      />

      <ConfirmDialog
        open={showAllDelete}
        titleId={`${idPrefix}-all-delete-title`}
        descId={`${idPrefix}-all-delete-desc`}
        title="మొత్తం చరిత్ర తొలగించాలా?"
        description={`${deleteAllLabel} శాశ్వతంగా తొలగిపోతుంది — అన్ని రోజుల జపాల లెక్కలతో సహా. ఈ చర్య ఎప్పటికీ రద్దు చేయబడదు.`}
        confirmLabel="మొత్తం తొలగించు"
        onConfirm={handleDeleteAll}
        onCancel={() => { setShowAllDelete(false); allDeleteTriggerRef.current?.focus(); }}
      />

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
    </div>
  );
}

/* ================= TOP-LEVEL COMPONENT ================= */

type Props = {
  agent?: AgentResult;
  // Optional hook for real per-date panchangam data, if/when you have a
  // date-aware calculation available. Until then, selecting a non-today
  // date shows an honest "not available" note instead of stale data.
  getPanchangamForDate?: (date: Date) => AgentResult | undefined;
};

export default function PracticeTracker({ agent, getPanchangamForDate }: Props) {
  const [mode, setMode] = useState<"self" | "family">("self");

  // Lifted out of PersonTracker — this is what actually connects the
  // calendar click to PanchangamCard.
  const [selectedDate, setSelectedDate] = useState(new Date());

  const [selfSessions, setSelfSessions] = useState<SessionsByDate>({});
  const [familyMembers, setFamilyMembers] = useState<FamilyMember[]>([]);
  const [familySessions, setFamilySessions] = useState<Record<string, SessionsByDate>>({});
  const [selectedMemberId, setSelectedMemberId] = useState<string | null>(null);
  const [newMemberName, setNewMemberName] = useState("");
  const [memberSearch, setMemberSearch] = useState("");
  const [removeMemberId, setRemoveMemberId] = useState<string | null>(null);

  useEffect(() => {
    try {
      const storedSelf = localStorage.getItem(SELF_STORAGE_KEY);
      if (storedSelf) setSelfSessions(JSON.parse(storedSelf));
      const storedMembers = localStorage.getItem(FAMILY_MEMBERS_KEY);
      if (storedMembers) setFamilyMembers(JSON.parse(storedMembers));
      const storedFamilySessions = localStorage.getItem(FAMILY_SESSIONS_KEY);
      if (storedFamilySessions) setFamilySessions(JSON.parse(storedFamilySessions));
    } catch {}
  }, []);

  const persistSelf = (next: SessionsByDate) => {
    setSelfSessions(next);
    try { localStorage.setItem(SELF_STORAGE_KEY, JSON.stringify(next)); } catch {}
  };

  const persistFamilyMembers = (next: FamilyMember[]) => {
    setFamilyMembers(next);
    try { localStorage.setItem(FAMILY_MEMBERS_KEY, JSON.stringify(next)); } catch {}
  };

  const persistFamilySessions = (next: Record<string, SessionsByDate>) => {
    setFamilySessions(next);
    try { localStorage.setItem(FAMILY_SESSIONS_KEY, JSON.stringify(next)); } catch {}
  };

  const addMember = () => {
    const name = newMemberName.trim();
    if (name.length < 2) return;
    persistFamilyMembers([...familyMembers, { id: makeId(), name }]);
    setNewMemberName("");
  };

  const removeMember = (id: string) => {
    persistFamilyMembers(familyMembers.filter((m) => m.id !== id));
    const nextSessions = { ...familySessions };
    delete nextSessions[id];
    persistFamilySessions(nextSessions);
    if (selectedMemberId === id) setSelectedMemberId(null);
    setRemoveMemberId(null);
  };

  const selectedMember = familyMembers.find((m) => m.id === selectedMemberId) ?? null;
  const memberPendingRemoval = familyMembers.find((m) => m.id === removeMemberId) ?? null;

  const visibleMembers = useMemo(() => {
    const q = memberSearch.trim().toLowerCase();
    if (!q) return familyMembers;
    return familyMembers.filter((m) => m.name.toLowerCase().includes(q));
  }, [familyMembers, memberSearch]);

  return (
    <div className="container">
      {agent && (
        <PanchangamCard
          agent={agent}
          selectedDate={selectedDate}
          getPanchangamForDate={getPanchangamForDate}
        />
      )}

      <div
        className="flex gap-1 mb-4 rounded-2xl p-1"
        style={{ background: "#0F4C430D" }}
        role="radiogroup"
        aria-label="మీ సాధన లేదా కుటుంబం ఎంచుకోండి"
      >
        <button
          type="button"
          role="radio"
          aria-checked={mode === "self"}
          onClick={() => setMode("self")}
          className="flex-1 rounded-xl py-2.5 text-sm font-semibold transition"
          style={
            mode === "self"
              ? { background: "#fff", color: "#0F4C43", boxShadow: "0 1px 2px rgba(0,0,0,0.08)" }
              : { color: "#2f5f58" }
          }
        >
          మీ సాధన
        </button>
        <button
          type="button"
          role="radio"
          aria-checked={mode === "family"}
          onClick={() => setMode("family")}
          className="flex-1 rounded-xl py-2.5 text-sm font-semibold transition"
          style={
            mode === "family"
              ? { background: "#fff", color: "#0F4C43", boxShadow: "0 1px 2px rgba(0,0,0,0.08)" }
              : { color: "#2f5f58" }
          }
        >
          కుటుంబం
        </button>
      </div>

      {mode === "self" && (
        <PersonTracker
          key="self"
          idPrefix="self"
          sessions={selfSessions}
          onSessionsChange={persistSelf}
          deleteAllLabel="మీ మొత్తం సాధన చరిత్ర"
          selectedDate={selectedDate}
          onSelectedDateChange={setSelectedDate}
        />
      )}

      {mode === "family" && (
        <>
          {!selectedMember ? (
            <>
              <div className="flex gap-2 mb-4">
                <input
                  value={newMemberName}
                  onChange={(e) => setNewMemberName(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter") addMember(); }}
                  placeholder="సభ్యుడి పేరు"
                  aria-label="కొత్త సభ్యుడి పేరు"
                  className="input-field flex-1"
                />
                <button
                  onClick={addMember}
                  className="btn-save"
                  style={{ minWidth: 90 }}
                  aria-label="సభ్యుడిని చేర్చు"
                >
                  చేర్చు
                </button>
              </div>

              {familyMembers.length === 0 ? (
                <p className="instructions-text">
                  కుటుంబ సభ్యులను చేర్చి, ఒక్కొక్కరి సాధనను విడిగా ట్రాక్ చేయవచ్చు.
                </p>
              ) : (
                <>
                  {familyMembers.length > 4 && (
                    <input
                      value={memberSearch}
                      onChange={(e) => setMemberSearch(e.target.value)}
                      placeholder="పేరు వెతకండి"
                      aria-label="సభ్యుడి పేరు వెతకండి"
                      className="input-field w-full mb-3"
                    />
                  )}

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-4">
                    {visibleMembers.map((m) => {
                      const total = totalAcrossAllDates(familySessions[m.id]);
                      return (
                        <div key={m.id} className="relative">
                          <button
                            type="button"
                            onClick={() => setSelectedMemberId(m.id)}
                            aria-label={`${m.name} వివరాలు చూడండి`}
                            className="w-full flex flex-col items-center gap-2 rounded-2xl bg-white border p-4 text-center transition hover:shadow"
                            style={{ borderColor: "#0F4C4322" }}
                          >
                            <div
                              className="w-11 h-11 rounded-full flex items-center justify-center font-bold text-base"
                              style={{ background: "#0F4C4318", color: "#0F4C43" }}
                              aria-hidden="true"
                            >
                              {(m.name.trim()[0] || "?").toUpperCase()}
                            </div>
                            <p className="text-sm font-semibold truncate w-full" style={{ color: "#3e2723" }}>
                              {m.name}
                            </p>
                            <p className="text-xs" style={{ color: "#6d4c41" }}>
                              {total} జపాలు మొత్తం
                            </p>
                          </button>
                          <button
                            type="button"
                            onClick={() => setRemoveMemberId(m.id)}
                            aria-label={`${m.name} తీసివేయి`}
                            className="absolute -top-1.5 -right-1.5 w-6 h-6 rounded-full flex items-center justify-center bg-white border"
                            style={{ borderColor: "#f3c1c1", color: "#a3241a" }}
                          >
                            <FiTrash2 size={12} />
                          </button>
                        </div>
                      );
                    })}
                  </div>

                  {visibleMembers.length === 0 && (
                    <p className="text-center text-sm py-6" style={{ color: "#6d4c41" }}>
                      ఎవరూ కనిపించలేదు
                    </p>
                  )}
                </>
              )}
            </>
          ) : (
            <div>
              <button
                type="button"
                onClick={() => setSelectedMemberId(null)}
                className="mb-3 text-sm font-semibold"
                style={{ color: "#0F4C43" }}
              >
                ← అందరూ
              </button>
              <PersonTracker
                key={selectedMember.id}
                idPrefix={selectedMember.id}
                heading={`${selectedMember.name} గారి సాధన`}
                sessions={familySessions[selectedMember.id] ?? {}}
                onSessionsChange={(next) =>
                  persistFamilySessions({ ...familySessions, [selectedMember.id]: next })
                }
                deleteAllLabel={`${selectedMember.name} గారి మొత్తం సాధన చరిత్ర`}
                selectedDate={selectedDate}
                onSelectedDateChange={setSelectedDate}
              />
            </div>
          )}

          <ConfirmDialog
            open={!!memberPendingRemoval}
            titleId="remove-member-title"
            descId="remove-member-desc"
            title="సభ్యుడిని తీసివేయాలా?"
            description={`${memberPendingRemoval?.name ?? ""} గారి పేరు మరియు వారి మొత్తం సాధన డేటా తొలగిపోతాయి. ఈ చర్య ఎప్పటికీ రద్దు చేయబడదు.`}
            confirmLabel="తీసివేయి"
            onConfirm={() => memberPendingRemoval && removeMember(memberPendingRemoval.id)}
            onCancel={() => setRemoveMemberId(null)}
          />
        </>
      )}
    </div>
  );
}