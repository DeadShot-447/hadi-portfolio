import {
  FaGithub,
  FaInstagram,
  FaLinkedinIn,
  FaXTwitter,
} from "react-icons/fa6";
import "./styles/SocialIcons.css";
import { TbNotes } from "react-icons/tb";
import { useEffect } from "react";
import HoverLinks from "./HoverLinks";
import { site } from "../data/site";

type IconTrack = {
  span: HTMLElement;
  link: HTMLElement;
  rect: DOMRect;
  x: number;
  y: number;
  tx: number;
  ty: number;
};

const SocialIcons = () => {
  useEffect(() => {
    const social = document.getElementById("social") as HTMLElement | null;
    if (!social) return;

    const items: IconTrack[] = [];
    social.querySelectorAll("span").forEach((spanEl) => {
      const span = spanEl as HTMLElement;
      const link = span.querySelector("a") as HTMLElement | null;
      if (!link) return;
      const rect = span.getBoundingClientRect();
      const cx = rect.width / 2;
      const cy = rect.height / 2;
      link.style.setProperty("--siLeft", `${cx}px`);
      link.style.setProperty("--siTop", `${cy}px`);
      items.push({ span, link, rect, x: cx, y: cy, tx: cx, ty: cy });
    });
    if (!items.length) return;

    let raf = 0;
    let running = false;

    // One shared rAF loop that only exists while an icon is actually easing.
    // Previously four separate loops ran forever, writing CSS vars every frame.
    const step = () => {
      running = false;
      let moving = false;
      for (const it of items) {
        const nx = it.x + (it.tx - it.x) * 0.1;
        const ny = it.y + (it.ty - it.y) * 0.1;
        const settled =
          Math.abs(it.tx - nx) < 0.05 && Math.abs(it.ty - ny) < 0.05;
        it.x = settled ? it.tx : nx;
        it.y = settled ? it.ty : ny;
        it.link.style.setProperty("--siLeft", `${it.x.toFixed(2)}px`);
        it.link.style.setProperty("--siTop", `${it.y.toFixed(2)}px`);
        if (!settled) moving = true;
      }
      if (moving) {
        running = true;
        raf = requestAnimationFrame(step);
      }
    };

    const kick = () => {
      if (running) return;
      running = true;
      raf = requestAnimationFrame(step);
    };

    const onMouseMove = (e: MouseEvent) => {
      let changed = false;
      for (const it of items) {
        const x = e.clientX - it.rect.left;
        const y = e.clientY - it.rect.top;
        const hot = x < 40 && x > 10 && y < 40 && y > 5;
        const tx = hot ? x : it.rect.width / 2;
        const ty = hot ? y : it.rect.height / 2;
        if (tx !== it.tx || ty !== it.ty) {
          it.tx = tx;
          it.ty = ty;
          changed = true;
        }
      }
      if (changed) kick();
    };

    const onResize = () => {
      for (const it of items) {
        it.rect = it.span.getBoundingClientRect();
      }
    };

    document.addEventListener("mousemove", onMouseMove, { passive: true });
    window.addEventListener("resize", onResize);

    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <div className="icons-section">
      <div className="social-icons" data-cursor="icons" id="social">
        <span>
          <a href={site.socials.github} target="_blank" rel="noopener noreferrer">
            <FaGithub />
          </a>
        </span>
        <span>
          <a href={site.socials.linkedin} target="_blank" rel="noopener noreferrer">
            <FaLinkedinIn />
          </a>
        </span>
        <span>
          <a href={site.socials.x} target="_blank" rel="noopener noreferrer">
            <FaXTwitter />
          </a>
        </span>
        <span>
          <a href={site.socials.instagram} target="_blank" rel="noopener noreferrer">
            <FaInstagram />
          </a>
        </span>
      </div>
      <a className="resume-button" href={site.resumeUrl} target="_blank" rel="noopener noreferrer">
        <HoverLinks text="RESUME" />
        <span>
          <TbNotes />
        </span>
      </a>
    </div>
  );
};

export default SocialIcons;
