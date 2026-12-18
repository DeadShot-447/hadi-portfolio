// language: TypeScript, file: src/components/utils/revealFX.ts
// Condition-driven entrance animations: elements reveal (rise + scale up)
// the first time they enter the viewport. After the reveal completes, the
// transform is cleared and `.fx-done` is added so CSS hover-zoom transitions
// take over cleanly without fighting GSAP inline transforms.
// A few timed passes catch lazily-mounted children (e.g. <TechStack />).
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

type RevealGroup = {
  selector: string;
  from: gsap.TweenVars;
  stagger?: number;
  start?: string;
};

const GROUPS: RevealGroup[] = [
  { selector: ".about-me h3.title", from: { y: 46, opacity: 0, scale: 0.94 } },
  { selector: ".about-me .para", from: { y: 30, opacity: 0 }, start: "top 86%" },
  { selector: ".whatIDO h2.title", from: { y: 56, opacity: 0, scale: 0.95 }, start: "top 82%" },
  { selector: ".career-section h2", from: { y: 56, opacity: 0, scale: 0.95 } },
  { selector: ".work-section h2", from: { y: 40, opacity: 0, scale: 0.95 }, start: "top 85%" },
  { selector: ".techstack h2", from: { y: 56, opacity: 0, scale: 0.95 } },
  { selector: ".contact-section h3", from: { y: 46, opacity: 0, scale: 0.95 } },
  { selector: ".contact-box", from: { y: 56, opacity: 0 }, stagger: 0.12 },
];

export function initRevealFX(): () => void {
  const seen = new WeakSet<Element>();

  const applyGroups = () => {
    for (const group of GROUPS) {
      const els = gsap.utils
        .toArray<HTMLElement>(group.selector)
        .filter((el) => !seen.has(el));
      if (!els.length) continue;
      els.forEach((el) => seen.add(el));
      gsap.set(els, group.from);
      ScrollTrigger.batch(els, {
        start: group.start ?? "top 88%",
        once: true,
        onEnter: (batch) => {
          gsap.to(batch, {
            y: 0,
            opacity: 1,
            scale: 1,
            duration: 0.9,
            ease: "power3.out",
            stagger: group.stagger ?? 0.08,
            overwrite: "auto",
            onComplete: () => {
              gsap.set(batch, { clearProps: "transform,opacity" });
              (batch as HTMLElement[]).forEach((el) =>
                el.classList.add("fx-done")
              );
            },
          });
        },
      });
    }

    // Work cards: staggered scale-in the first time the pinned Work section
    // enters the viewport (they live inside the horizontal scrub track).
    const workBoxes = gsap.utils
      .toArray<HTMLElement>(".work-box")
      .filter((el) => !seen.has(el));
    if (workBoxes.length) {
      workBoxes.forEach((el) => seen.add(el));
      gsap.set(workBoxes, { y: 90, opacity: 0, scale: 0.94 });
      ScrollTrigger.create({
        trigger: ".work-section",
        start: "top 72%",
        once: true,
        onEnter: () => {
          gsap.to(workBoxes, {
            y: 0,
            opacity: 1,
            scale: 1,
            duration: 0.95,
            ease: "power3.out",
            stagger: 0.12,
            overwrite: "auto",
            onComplete: () => {
              gsap.set(workBoxes, { clearProps: "transform,opacity" });
              workBoxes.forEach((el) => el.classList.add("fx-done"));
            },
          });
        },
      });
    }
  };

  const ctx = gsap.context(applyGroups);

  // Catch lazily-mounted children (TechStack chunk, Suspense fallbacks).
  const timers = [250, 700, 1600].map((ms) =>
    window.setTimeout(() => ctx.add(applyGroups), ms)
  );
  const onLoad = () => ctx.add(applyGroups);
  if (document.readyState === "complete") {
    ctx.add(applyGroups);
  } else {
    window.addEventListener("load", onLoad, { once: true });
  }

  return () => {
    timers.forEach((id) => clearTimeout(id));
    window.removeEventListener("load", onLoad);
    ctx.revert();
  };
}
