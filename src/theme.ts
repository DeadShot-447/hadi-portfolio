// language: TypeScript, file: src/theme.ts
// Theme registry + applier. Theme colors live in src/themes.css keyed by
// <html data-theme="...">; this module only flips that attribute, persists the
// pick, updates the browser theme-color, and notifies canvas/3D listeners so
// they re-read the tokens without a React tree re-render.
import { useSyncExternalStore } from "react";

export type ThemeMeta = {
  id: string;
  name: string;
  note: string;
  accent: string;
  accent2: string;
  glow: string;
  bg: string;
};

export const THEMES: ThemeMeta[] = [
  { id: "afterglow", name: "Afterglow", note: "Hot pink · violet", accent: "#ff4d9d", accent2: "#b26bff", glow: "#ff2e7e", bg: "#0b0409" },
  { id: "sapphire", name: "Sapphire Dusk", note: "Azure · cyan", accent: "#5b8cff", accent2: "#38e1ff", glow: "#2f6bff", bg: "#050a18" },
  { id: "emerald", name: "Emerald Aurora", note: "Emerald · aqua", accent: "#2fe6a6", accent2: "#46d9ff", glow: "#12d38f", bg: "#04100b" },
  { id: "crimson", name: "Crimson Ember", note: "Ruby · amber", accent: "#ff3b5c", accent2: "#ffb35c", glow: "#ff2448", bg: "#0f0507" },
  { id: "violet", name: "Amethyst Haze", note: "Violet · orchid", accent: "#b06bff", accent2: "#ff8bd8", glow: "#9a4dff", bg: "#0a0515" },
  { id: "gold", name: "Sovereign Gold", note: "Gold · copper", accent: "#f2c14e", accent2: "#ff9a3c", glow: "#e8a92e", bg: "#0f0b04" },
  { id: "arctic", name: "Arctic Chrome", note: "Ice · silver", accent: "#9fe8ff", accent2: "#cfd8ff", glow: "#6fd6ff", bg: "#06090f" },
  { id: "lime", name: "Neon Circuit", note: "Lime · teal", accent: "#b8ff3c", accent2: "#2ff7e0", glow: "#9bff1f", bg: "#060b05" },
];

export const DEFAULT_THEME_ID = "afterglow";
export const THEME_STORAGE_KEY = "hadi-theme";
export const THEME_EVENT = "hadi-theme";

const IDS = new Set(THEMES.map((t) => t.id));

export function isThemeId(value: unknown): value is string {
  return typeof value === "string" && IDS.has(value);
}

export function getTheme(id: string): ThemeMeta {
  return THEMES.find((t) => t.id === id) ?? THEMES[0];
}

export function getStoredThemeId(): string {
  try {
    const stored = localStorage.getItem(THEME_STORAGE_KEY);
    return isThemeId(stored) ? stored : DEFAULT_THEME_ID;
  } catch {
    return DEFAULT_THEME_ID;
  }
}

function currentThemeSnapshot(): string {
  if (typeof document === "undefined") return DEFAULT_THEME_ID;
  const attr = document.documentElement.getAttribute("data-theme");
  return isThemeId(attr) ? attr : DEFAULT_THEME_ID;
}

export function applyTheme(id: string, persist = true): ThemeMeta {
  const theme = getTheme(id);
  const root = document.documentElement;
  if (root.getAttribute("data-theme") !== theme.id) {
    root.setAttribute("data-theme", theme.id);
  }
  // Drop any leftover intro background tween so the CSS token governs.
  if (document.body && document.body.style.backgroundColor) {
    document.body.style.removeProperty("background-color");
  }
  if (persist) {
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme.id);
    } catch {
      /* storage blocked — theme still applies for this session */
    }
  }
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", theme.bg);
  window.dispatchEvent(new CustomEvent(THEME_EVENT, { detail: theme.id }));
  return theme;
}

const listeners = new Set<() => void>();

function subscribeThemeStore(cb: () => void): () => void {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

export function setTheme(id: string): ThemeMeta {
  const theme = applyTheme(id, true);
  listeners.forEach((cb) => cb());
  return theme;
}

/** Subscribes a component to the active theme id with external-store semantics. */
export function useThemeId(): [string, (id: string) => void] {
  const id = useSyncExternalStore(
    subscribeThemeStore,
    currentThemeSnapshot,
    () => DEFAULT_THEME_ID
  );
  return [id, setTheme];
}

/** Reads a CSS custom property from :root at call time (theme-aware). */
export function readCssVar(name: string, fallback = ""): string {
  if (typeof document === "undefined") return fallback;
  const value = getComputedStyle(document.documentElement)
    .getPropertyValue(name)
    .trim();
  return value || fallback;
}
