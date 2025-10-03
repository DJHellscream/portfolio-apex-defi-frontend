declare global {
  interface Window {
    Buffer: typeof Buffer;
    Telegram: any;
  }
}

import { Buffer } from 'buffer';

window.global = window.global ?? window;
window.Buffer = window.Buffer ?? Buffer;
window.process = window.process ?? { env: {} }; // Minimal process polyfill

export {};
