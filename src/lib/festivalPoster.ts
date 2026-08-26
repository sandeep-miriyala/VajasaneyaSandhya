// festivalPoster.ts
//
// Deliberately the SIMPLEST possible poster approach — plain <canvas>
// drawing + toBlob() + a standard download link. No external image
// libraries, no html2canvas, no server round-trip. This combination
// works on every browser back to very old Android WebViews, which
// matters given this app's audience (60+, often older/budget phones).
//
// Uses the actual indigo & gold hex values from globals.css directly
// (canvas can't read CSS custom properties, so these are the literal
// resolved values — light mode: --nav-bg #20204f, --nav-active-bg
// #d4a017 — kept in sync manually if the palette ever changes).

const POSTER_WIDTH = 1080;
const POSTER_HEIGHT = 1350; // 4:5, good for WhatsApp/Instagram sharing

const COLOR_NAV_BG = "#20204f";
const COLOR_GOLD = "#d4a017";
const COLOR_CREAM = "#f7f5ef";
const COLOR_WHITE = "#ffffff";

export interface PosterInfo {
  festivalName: string;
  dateLabel: string; // e.g. "21 నవంబర్, శనివారం"
  masaLabel: string; // e.g. "కార్తీక మాసం · శుక్ల పక్షం దశమి"
  description: string;
  icon?: string; // e.g. "🎉" — safe here, canvas ctx.font is independent
                 // of the DOM's forced-font issue that affected buttons
}

// Manual rounded-rect path — ctx.roundRect() is a newer Canvas API
// method some older Android browsers/WebViews don't support. Drawing
// the path manually with arcs works on every canvas-capable browser,
// which matters given this app's audience often has older devices.
function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number
) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.arcTo(x + width, y, x + width, y + radius, radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.arcTo(x + width, y + height, x + width - radius, y + height, radius);
  ctx.lineTo(x + radius, y + height);
  ctx.arcTo(x, y + height, x, y + height - radius, radius);
  ctx.lineTo(x, y + radius);
  ctx.arcTo(x, y, x + radius, y, radius);
  ctx.closePath();
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number
): number {
  const words = text.split(" ");
  let line = "";
  let currentY = y;
  for (const word of words) {
    const testLine = line ? `${line} ${word}` : word;
    if (ctx.measureText(testLine).width > maxWidth && line) {
      ctx.fillText(line, x, currentY);
      line = word;
      currentY += lineHeight;
    } else {
      line = testLine;
    }
  }
  if (line) ctx.fillText(line, x, currentY);
  return currentY + lineHeight;
}

export function drawFestivalPoster(canvas: HTMLCanvasElement, info: PosterInfo) {
  canvas.width = POSTER_WIDTH;
  canvas.height = POSTER_HEIGHT;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  // Background
  const gradient = ctx.createLinearGradient(0, 0, 0, POSTER_HEIGHT);
  gradient.addColorStop(0, COLOR_NAV_BG);
  gradient.addColorStop(1, "#14143a");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, POSTER_WIDTH, POSTER_HEIGHT);

  // Gold border frame
  ctx.strokeStyle = COLOR_GOLD;
  ctx.lineWidth = 6;
  ctx.strokeRect(30, 30, POSTER_WIDTH - 60, POSTER_HEIGHT - 60);

  // Om symbol
  ctx.textAlign = "center";
  ctx.fillStyle = COLOR_GOLD;
  ctx.font = "120px sans-serif";
  // Festival's own icon instead of a generic Om — matches "festival
  // icons depend on the day" request, and reads as a proper greeting-
  // card visual instead of one repeated symbol on every poster.
  ctx.fillText(info.icon || "🕉", POSTER_WIDTH / 2, 220);

  // App name
  ctx.fillStyle = COLOR_CREAM;
  ctx.font = "bold 34px sans-serif";
  ctx.fillText("వాజసనేయీ సంధ్యావందనం", POSTER_WIDTH / 2, 300);

  // Divider
  ctx.strokeStyle = COLOR_GOLD;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(200, 340);
  ctx.lineTo(POSTER_WIDTH - 200, 340);
  ctx.stroke();

  // Greeting headline — "శుభ [Festival] శుభాకాంక్షలు!" — the standard
  // social-media festival-greeting phrasing, so this reads like a card
  // someone would actually forward on WhatsApp, not a data notice.
  ctx.fillStyle = COLOR_WHITE;
  ctx.font = "bold 58px sans-serif";
  let y = 440;
  y = wrapText(ctx, `శుభ ${info.festivalName}`, POSTER_WIDTH / 2, y, POSTER_WIDTH - 160, 68);

  ctx.fillStyle = COLOR_GOLD;
  ctx.font = "bold 44px sans-serif";
  y += 20;
  ctx.fillText("శుభాకాంక్షలు!", POSTER_WIDTH / 2, y);

  // Masa/paksha/tithi label — gold pill
  ctx.font = "bold 30px sans-serif";
  const labelWidth = ctx.measureText(info.masaLabel).width + 80;
  ctx.fillStyle = COLOR_GOLD;
  const pillY = y + 50;
  drawRoundedRect(ctx, POSTER_WIDTH / 2 - labelWidth / 2, pillY, labelWidth, 64, 32);
  ctx.fill();
  ctx.fillStyle = "#241a04";
  ctx.fillText(info.masaLabel, POSTER_WIDTH / 2, pillY + 42);

  // Date — large and clear
  ctx.fillStyle = COLOR_CREAM;
  ctx.font = "bold 46px sans-serif";
  ctx.fillText(info.dateLabel, POSTER_WIDTH / 2, pillY + 150);

  // Description
  ctx.fillStyle = "#b9ad86";
  ctx.font = "28px sans-serif";
  wrapText(ctx, info.description, POSTER_WIDTH / 2, pillY + 225, POSTER_WIDTH - 200, 40);

  // Footer
  ctx.fillStyle = COLOR_GOLD;
  ctx.font = "24px sans-serif";
  ctx.fillText("vajasaneyasandhya.vercel.app", POSTER_WIDTH / 2, POSTER_HEIGHT - 60);
}

/** Draws to an off-screen canvas and triggers a standard file download —
    works identically on desktop and mobile browsers, no extra libraries. */
export function downloadFestivalPoster(info: PosterInfo, filename: string) {
  const canvas = document.createElement("canvas");
  drawFestivalPoster(canvas, info);

  canvas.toBlob((blob) => {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename.endsWith(".png") ? filename : `${filename}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, "image/png");
}

// ─────────────────────────────────────────────────────────────
// FULL-YEAR CALENDAR — one combined poster listing every festival
// that falls within the current calendar year, instead of one poster
// per festival. Same plain-Canvas approach, so it works everywhere.
// ─────────────────────────────────────────────────────────────

export interface YearCalendarEntry {
  icon: string;
  name: string;
  dateLabel: string; // short form, e.g. "14 సెప్టెంబర్"
}

const YEAR_POSTER_WIDTH = 1080;

function yearPosterHeight(entryCount: number): number {
  // Grows with the list so nothing gets cut off, regardless of how
  // many festivals land in the current year.
  return 420 + entryCount * 90 + 100;
}

export function drawYearCalendarPoster(canvas: HTMLCanvasElement, year: number, entries: YearCalendarEntry[]) {
  const height = yearPosterHeight(entries.length);
  canvas.width = YEAR_POSTER_WIDTH;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const gradient = ctx.createLinearGradient(0, 0, 0, height);
  gradient.addColorStop(0, COLOR_NAV_BG);
  gradient.addColorStop(1, "#14143a");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, YEAR_POSTER_WIDTH, height);

  ctx.strokeStyle = COLOR_GOLD;
  ctx.lineWidth = 6;
  ctx.strokeRect(30, 30, YEAR_POSTER_WIDTH - 60, height - 60);

  ctx.textAlign = "center";
  ctx.fillStyle = COLOR_GOLD;
  ctx.font = "80px sans-serif";
  ctx.fillText("🕉", YEAR_POSTER_WIDTH / 2, 160);

  ctx.fillStyle = COLOR_CREAM;
  ctx.font = "bold 30px sans-serif";
  ctx.fillText("వాజసనేయీ సంధ్యావందనం", YEAR_POSTER_WIDTH / 2, 220);

  ctx.fillStyle = COLOR_WHITE;
  ctx.font = "bold 56px sans-serif";
  ctx.fillText(`${year} పండుగల క్యాలెండర్`, YEAR_POSTER_WIDTH / 2, 300);

  ctx.strokeStyle = COLOR_GOLD;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(150, 340);
  ctx.lineTo(YEAR_POSTER_WIDTH - 150, 340);
  ctx.stroke();

  // Each entry as a left-aligned row: icon, name, date right-aligned
  ctx.textAlign = "left";
  let rowY = 410;
  for (const entry of entries) {
    ctx.font = "42px sans-serif";
    ctx.fillStyle = COLOR_GOLD;
    ctx.fillText(entry.icon, 90, rowY);

    ctx.font = "bold 32px sans-serif";
    ctx.fillStyle = COLOR_WHITE;
    ctx.fillText(entry.name, 150, rowY);

    ctx.textAlign = "right";
    ctx.font = "28px sans-serif";
    ctx.fillStyle = "#b9ad86";
    ctx.fillText(entry.dateLabel, YEAR_POSTER_WIDTH - 90, rowY);
    ctx.textAlign = "left";

    rowY += 90;
  }

  ctx.textAlign = "center";
  ctx.fillStyle = COLOR_GOLD;
  ctx.font = "22px sans-serif";
  ctx.fillText("vajasaneyasandhya.vercel.app", YEAR_POSTER_WIDTH / 2, height - 40);
}

export function downloadYearCalendarPoster(year: number, entries: YearCalendarEntry[]) {
  const canvas = document.createElement("canvas");
  drawYearCalendarPoster(canvas, year, entries);
  canvas.toBlob((blob) => {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `festival-calendar-${year}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, "image/png");
}