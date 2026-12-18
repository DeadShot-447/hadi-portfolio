import { useEffect, useRef, useState } from "react";
import {
  THEMES,
  applyTheme,
  getStoredThemeId,
  getTheme,
  useThemeId,
} from "../theme";
import "./styles/ThemeSwitcher.css";

/**
 * Top-right settings gear → theme dock. Switches the whole site palette by
 * flipping <html data-theme>, persisted to localStorage. No page re-render;
 * only the panel's own state updates and canvases/3D re-read tokens from the
 * "hadi-theme" event.
 */
const ThemeSwitcher = () => {
  const [open, setOpen] = useState(false);
  const [themeId, chooseTheme] = useThemeId();
  const dockRef = useRef<HTMLDivElement>(null);

  // Keep the DOM attribute in sync with the saved choice on first paint.
  useEffect(() => {
    const saved = getStoredThemeId();
    if (saved !== document.documentElement.getAttribute("data-theme")) {
      applyTheme(saved, false);
    }
  }, []);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (dockRef.current && !dockRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const active = getTheme(themeId);

  return (
    <div
      className={`theme-dock${open ? " is-open" : ""}`}
      ref={dockRef}
      data-theme-dock
    >
      <button
        type="button"
        className="theme-gear"
        aria-label={`Change color theme — current: ${active.name}`}
        aria-expanded={open}
        aria-controls="theme-panel"
        title="Theme settings"
        onClick={() => setOpen((v) => !v)}
      >
        <svg viewBox="0 0 24 24" width="19" height="19" aria-hidden="true">
          <path
            fill="currentColor"
            d="M12 8.2a3.8 3.8 0 1 0 0 7.6 3.8 3.8 0 0 0 0-7.6Zm0 6a2.2 2.2 0 1 1 0-4.4 2.2 2.2 0 0 1 0 4.4Zm8.6-2.2c0-.5-.04-1-.12-1.48l2.02-1.58-1.83-3.17-2.4.97a8.3 8.3 0 0 0-2.56-1.49L15.3 2h-3.66l-.4 2.55a8.3 8.3 0 0 0-2.57 1.49l-2.4-.97-1.82 3.17 2.02 1.58a8.7 8.7 0 0 0 0 2.96l-2.02 1.58 1.82 3.17 2.4-.97a8.3 8.3 0 0 0 2.57 1.49l.4 2.55h3.66l.41-2.55a8.3 8.3 0 0 0 2.56-1.49l2.4.97 1.83-3.17-2.02-1.58c.08-.48.12-.97.12-1.48Z"
          />
        </svg>
      </button>

      <div
        id="theme-panel"
        className="theme-panel"
        role="dialog"
        aria-label="Theme settings"
        aria-hidden={!open}
      >
        <div className="theme-panel-head">
          <span className="theme-panel-title">Appearance</span>
          <span className="theme-panel-active">{active.name}</span>
        </div>

        <div className="theme-grid">
          {THEMES.map((t) => {
            const selected = t.id === themeId;
            return (
              <button
                key={t.id}
                type="button"
                className={`theme-swatch${selected ? " is-active" : ""}`}
                aria-pressed={selected}
                title={`${t.name} — ${t.note}`}
                tabIndex={open ? 0 : -1}
                onClick={() => chooseTheme(t.id)}
              >
                <span
                  className="theme-chip"
                  style={{
                    background: `linear-gradient(135deg, ${t.accent} 0%, ${t.accent2} 52%, ${t.bg} 100%)`,
                    boxShadow: `0 0 14px -2px ${t.accent}66, inset 0 0 0 1px ${t.accent}55`,
                  }}
                />
                <span className="theme-meta">
                  <span className="theme-name">{t.name}</span>
                  <span className="theme-note">{t.note}</span>
                </span>
              </button>
            );
          })}
        </div>

        <p className="theme-panel-foot">
          {THEMES.length} palettes · saved on this device
        </p>
      </div>
    </div>
  );
};

export default ThemeSwitcher;
