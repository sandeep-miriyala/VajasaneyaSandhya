export interface RadioTrack {
  id: string;
  title: string;
  subtitle?: string;
  text: string; // full text to be spoken
}

export interface BackgroundTrack {
  id: string;
  label: string;
  icon: string; // emoji, matches your existing style (🎸 గిటార్ లూప్)
  url: string; // path to looping audio file, e.g. /audio/guitar-loop.mp3
}