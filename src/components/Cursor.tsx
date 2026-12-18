import { useEffect, useRef } from "react";
import "./styles/Cursor.css";

/**
 * Custom cursor — direct transform writes in one rAF loop (no per-frame GSAP
 * tween allocation), and the loop parks itself once the cursor settles.
 */
const Cursor = () => {
  const cursorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const cursor = cursorRef.current;
    if (!cursor) return;

    const mousePos = { x: 0, y: 0 };
    const cursorPos = { x: 0, y: 0 };
    let hover = false;
    let raf = 0;
    let running = false;
    let lastX = NaN;
    let lastY = NaN;

    const write = () => {
      if (cursorPos.x === lastX && cursorPos.y === lastY) return;
      lastX = cursorPos.x;
      lastY = cursorPos.y;
      cursor.style.transform = `translate3d(${cursorPos.x}px, ${cursorPos.y}px, 0)`;
    };

    const tick = () => {
      running = false;
      if (hover) return;
      cursorPos.x += (mousePos.x - cursorPos.x) / 6;
      cursorPos.y += (mousePos.y - cursorPos.y) / 6;
      const dx = Math.abs(mousePos.x - cursorPos.x);
      const dy = Math.abs(mousePos.y - cursorPos.y);
      if (dx < 0.08) cursorPos.x = mousePos.x;
      if (dy < 0.08) cursorPos.y = mousePos.y;
      write();
      if (dx > 0.08 || dy > 0.08) {
        running = true;
        raf = requestAnimationFrame(tick);
      }
    };

    const kick = () => {
      if (running || hover) return;
      running = true;
      raf = requestAnimationFrame(tick);
    };

    const onMouseMove = (e: MouseEvent) => {
      mousePos.x = e.clientX;
      mousePos.y = e.clientY;
      kick();
    };
    document.addEventListener("mousemove", onMouseMove, { passive: true });

    const cleanups: (() => void)[] = [];
    document.querySelectorAll("[data-cursor]").forEach((item) => {
      const element = item as HTMLElement;
      const onOver = (e: MouseEvent) => {
        const target = e.currentTarget as HTMLElement;
        const rect = target.getBoundingClientRect();
        const mode = element.dataset.cursor;
        if (mode === "icons") {
          cursor.classList.add("cursor-icons");
          cursorPos.x = rect.left;
          cursorPos.y = rect.top;
          write();
          cursor.style.setProperty("--cursorH", `${rect.height}px`);
          hover = true;
        }
        if (mode === "disable") {
          cursor.classList.add("cursor-disable");
        }
      };
      const onOut = () => {
        cursor.classList.remove("cursor-disable", "cursor-icons");
        hover = false;
        kick();
      };
      element.addEventListener("mouseover", onOver);
      element.addEventListener("mouseout", onOut);
      cleanups.push(() => {
        element.removeEventListener("mouseover", onOver);
        element.removeEventListener("mouseout", onOut);
      });
    });

    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("mousemove", onMouseMove);
      cleanups.forEach((fn) => fn());
    };
  }, []);

  return <div className="cursor-main" ref={cursorRef}></div>;
};

export default Cursor;
