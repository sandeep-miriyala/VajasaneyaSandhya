// global.d.ts
export {};

declare global {
  interface Navigator {
    standalone?: boolean; // iOS PWA standalone mode
  }
}
