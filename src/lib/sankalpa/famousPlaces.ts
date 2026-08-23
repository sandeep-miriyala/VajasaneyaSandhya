export interface FamousPlace {
  id: string;
  name: string; // Telugu display name
  latitude: number;
  longitude: number;
  timezone: string;
}

/**
 * A short list of well-known Vedic/pilgrimage locations for the
 * "సాధారణ" (Standard) tab — the user picks one instead of using
 * geolocation. Coordinates are approximate city-center values, accurate
 * enough for sunrise/tithi/nakshatra purposes.
 */
export const FAMOUS_PLACES: FamousPlace[] = [
  {
    id: "kashi",
    name: "కాశీ (వారణాసి)",
    latitude: 25.3176,
    longitude: 82.9739,
    timezone: "Asia/Kolkata",
  },
  {
    id: "rameswaram",
    name: "రామేశ్వరం",
    latitude: 9.2881,
    longitude: 79.3129,
    timezone: "Asia/Kolkata",
  },
  {
    id: "tirupati",
    name: "తిరుపతి",
    latitude: 13.6288,
    longitude: 79.4192,
    timezone: "Asia/Kolkata",
  },
];

export const DEFAULT_FAMOUS_PLACE_ID = "kashi";