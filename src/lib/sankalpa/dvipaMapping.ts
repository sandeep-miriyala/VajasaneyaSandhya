export interface DvipaEntry {
  region: string; // display label, e.g. "India & South Asia"
  dvipaName: string; // e.g. "జంబూ ద్వీపే"
  sankalpaLine: string; // full traditional phrase for this region
}

/**
 * Sapta-dvipa (7-continent) geographic sankalpa mapping, sourced from
 * traditional reference — NOT auto-generated. Each entry's sankalpaLine
 * is the fixed phrase for that dvipa/region, used regardless of the
 * user's exact lat/lng within that region.
 */
export const DVIPA_TABLE: DvipaEntry[] = [
  {
    region: "India & South Asia",
    dvipaName: "జంబూ ద్వీపే",
    sankalpaLine: "జంబూద్వీపే, భరతవర్షే, భరతఖండే, మేరోః దక్షిణ దిగ్భాగే",
  },
  {
    region: "USA & Canada (North America)",
    dvipaName: "క్రౌంచ ద్వీపే",
    sankalpaLine: "క్రౌంచ ద్వీపే, రామణక వర్షే, పశ్చిమ దిగ్భాగే, ప్రశాంత/అట్లాంటిక్ మహాసాగర తీరే",
  },
  {
    region: "South America",
    dvipaName: "ప్లక్ష ద్వీపే",
    sankalpaLine: "ప్లక్ష ద్వీపే, దక్షిణ అమెరికా ఖండే, పశ్చిమ దిగ్భాగే",
  },
  {
    region: "Europe & UK",
    dvipaName: "పుష్కర / శాక ద్వీపే",
    sankalpaLine: "పుష్కర ద్వీపే (శాక ద్వీపే), యూరోప్ ఖండే, ఉత్తర దిగ్భాగే",
  },
  {
    region: "Africa",
    dvipaName: "కుశ ద్వీపే",
    sankalpaLine: "కుశ ద్వీపే, ఆఫ్రికా ఖండే, మధ్య/దక్షిణ దిగ్భాగే",
  },
  {
    region: "Australia & New Zealand",
    dvipaName: "శాల్మలీ ద్వీపే",
    sankalpaLine: "శాల్మలీ ద్వీపే, ఆస్ట్రేలియా ఖండే, హిందూ/ప్రశాంత మహాసాగర మధ్యే",
  },
  {
    region: "East Asia (Japan, China, Korea)",
    dvipaName: "జంబూ ద్వీపే (తూర్పు)",
    sankalpaLine: "జంబూద్వీపే, భద్ర అశ్వ వర్షే, తూర్పు దిగ్భాగే",
  },
  {
    region: "Middle East (Dubai, Gulf)",
    dvipaName: "కేతుమాల / జంబూ",
    sankalpaLine: "జంబూద్వీపే, కేతుమాల వర్షే, పశ్చిమ దిగ్భాగే, అరేబియా సాగర తీరే",
  },
];

/**
 * Rough lat/lng bounding logic to auto-select a region. These are
 * intentionally coarse (continent-level) — precision doesn't matter here
 * since dvipa selection is a cultural/traditional classification, not a
 * geographic measurement.
 */
export function detectRegionByCoordinates(lat: number, lng: number): DvipaEntry {
  // India & South Asia
  if (lat >= 5 && lat <= 38 && lng >= 60 && lng <= 97) {
    return DVIPA_TABLE[0];
  }
  // Middle East (Gulf) — checked before broader Asia/Africa ranges
  if (lat >= 12 && lat <= 38 && lng >= 34 && lng <= 60) {
    return DVIPA_TABLE[7];
  }
  // East Asia
  if (lat >= 18 && lat <= 55 && lng >= 97 && lng <= 150) {
    return DVIPA_TABLE[6];
  }
  // Europe & UK
  if (lat >= 35 && lat <= 71 && lng >= -25 && lng <= 40) {
    return DVIPA_TABLE[3];
  }
  // Africa
  if (lat >= -35 && lat <= 37 && lng >= -18 && lng <= 52) {
    return DVIPA_TABLE[4];
  }
  // Australia & New Zealand
  if (lat >= -47 && lat <= -10 && lng >= 110 && lng <= 179) {
    return DVIPA_TABLE[5];
  }
  // South America
  if (lat >= -56 && lat <= 13 && lng >= -82 && lng <= -34) {
    return DVIPA_TABLE[2];
  }
  // USA & Canada — default for the rest of the Western Hemisphere north of South America
  if (lat >= 5 && lng >= -170 && lng <= -50) {
    return DVIPA_TABLE[1];
  }

  // Fallback — traditional default
  return DVIPA_TABLE[0];
}