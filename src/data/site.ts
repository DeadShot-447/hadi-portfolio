// language: TypeScript, file: src/data/site.ts
// Single source of truth for identity / contact / socials across every component.

const envUrl = (import.meta.env.VITE_SITE_URL as string | undefined)?.replace(/\/$/, "");

export const site = {
  name: "Hadi",
  fullName: "Hadi",
  email: "webhadi02@gmail.com",
  phone: "",
  siteUrl: envUrl || "http://localhost:5173",
  roles: ["Developer", "Designer"],
  socials: {
    github: "https://github.com/",
    linkedin: "https://www.linkedin.com/",
    x: "https://x.com/",
    instagram: "https://www.instagram.com/",
  },
  resumeUrl: "/resume.pdf",
} as const;

export default site;
