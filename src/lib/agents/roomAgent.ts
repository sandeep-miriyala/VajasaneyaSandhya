"use client";

/**
 * lib/agents/roomAgent.ts
 *
 * RoomAgent — Sandhya chat room కి AI agent.
 *
 * ఏం చేస్తుంది:
 *  1. Room create అయినప్పుడు automatically పంచాంగం share చేస్తుంది
 *  2. Sandhya window calculate చేసి top strip లో చూపిస్తుంది
 *  3. User join అయినప్పుడు welcome message పంపుతుంది
 *
 * ఇది agent ఎందుకు:
 *  User ఏమీ చేయకుండా — room open అవగానే
 *  panchanga automatically room లో వస్తుంది.
 */

import { ref, push, set, serverTimestamp } from "firebase/database";
import { db }                               from "@/lib/firebase";
import { calcForDate }                      from "@/components/PanchangaCard";

export type LocationProp = { lat: number; lng: number; city?: string } | null;

// ── Sandhya window helper ─────────────────────────────────────────────────────
function getSandhyaInfo(location: LocationProp): {
  label: string; minutesLeft: number; active: boolean;
} {
  try {
    const now = new Date();
    const p   = calcForDate(now, location?.lat, location?.lng);
    const nowH = now.getHours() + now.getMinutes() / 60;
    const noon = (p.srH + p.ssH) / 2;

    if (nowH >= p.srH - 0.75 && nowH < p.srH + 0.25)
      return { label: "ప్రాతః సంధ్యావందనం", minutesLeft: Math.round((p.srH + 0.25 - nowH) * 60), active: true };
    if (nowH >= noon - 0.75 && nowH < noon + 0.75)
      return { label: "మాధ్యాహ్నిక సంధ్యావందనం", minutesLeft: Math.round((noon + 0.75 - nowH) * 60), active: true };
    if (nowH >= p.ssH - 0.75 && nowH < p.ssH + 0.25)
      return { label: "సాయం సంధ్యావందనం", minutesLeft: Math.round((p.ssH + 0.25 - nowH) * 60), active: true };

    return { label: "", minutesLeft: 0, active: false };
  } catch {
    return { label: "", minutesLeft: 0, active: false };
  }
}

// ── Agent: send panchanga to room ─────────────────────────────────────────────
export async function sendPanchangaToRoom(
  roomCode: string,
  location: LocationProp
): Promise<void> {
  try {
    const now = new Date();
    const p   = calcForDate(now, location?.lat, location?.lng);
    const win = getSandhyaInfo(location);

    const panchangaMsg = {
      sender:    "సంధ్యావందనం Agent",
      senderKey: "agent",
      type:      "panchanga",
      text:      "ఈ రోజు పంచాంగం",
      panchanga: {
        tithi:      `${p.pakshaS} ${p.tithi}`,
        nakshatra:  p.nak,
        yoga:       p.yoga,
        sunrise:    p.sunrise,
        sunset:     p.sunset,
        rahuKaal:   p.rahuKaal,
        varjyam:    p.varjyam,
        samvatsara: `శ్రీ ${p.samvatsara}`,
        sandhya:    win.active ? `${win.label} — ${win.minutesLeft} నిమిషాలు మిగిలాయి` : "",
      },
      timestamp: serverTimestamp(),
    };

    await push(ref(db, `rooms/${roomCode}/messages`), panchangaMsg);
  } catch (e) {
    console.error("[RoomAgent] panchanga send failed:", e);
  }
}

// ── Agent: welcome message ────────────────────────────────────────────────────
export async function sendWelcomeMessage(
  roomCode: string,
  userName: string
): Promise<void> {
  try {
    await push(ref(db, `rooms/${roomCode}/messages`), {
      sender:    " సంధ్యావందనం ",
      senderKey: "agent",
      type:      "system",
      text:      `${userName} గారు room లో చేరారు . స్వాగతం!`,
      timestamp: serverTimestamp(),
    });
  } catch (e) {
    console.error("[RoomAgent] welcome failed:", e);
  }
}

// ── Create room ───────────────────────────────────────────────────────────────
export async function createRoom(
  roomCode: string,
  createdBy: string,
  location: LocationProp
): Promise<void> {
  await set(ref(db, `rooms/${roomCode}`), {
    code:      roomCode,
    createdBy,
    createdAt: serverTimestamp(),
    members:   { [createdBy]: true },
  });
  // Agent automatically panchanga share చేస్తుంది
  await sendPanchangaToRoom(roomCode, location);
}

// ── Generate unique 4-char room code ─────────────────────────────────────────
export function generateRoomCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  return Array.from({ length: 4 }, () =>
    chars[Math.floor(Math.random() * chars.length)]
  ).join("");
}

// ── Get sandhya strip info for UI ────────────────────────────────────────────
export function getSandhyaStrip(location: LocationProp): {
  label: string; minutesLeft: number; active: boolean;
} {
  return getSandhyaInfo(location);
}