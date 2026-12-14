import type { Api } from "../preload.ts";

declare global {
  interface Window {
    api: Api;
  }
}

export {};
