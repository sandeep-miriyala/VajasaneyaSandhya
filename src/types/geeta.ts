export interface GeetaSloka {
  number: number;
  title: string; // "శ్లోకం"
  text: string;
  bhavam: string;
  explanation?: string;
}

export interface GeetaChapterResponse {
  success: true;
  chapter: string;          // "chapter1"
  chapterNumber: number;    // 1
  title: string;            // scripture title (H1)
  chapterName: string;      // chapter name (H2)
  author?: string;
  intro?: string;
  totalSlokas: number;
  slokas: GeetaSloka[];
}

export interface GeetaErrorResponse {
  success: false;
  error: string;
}