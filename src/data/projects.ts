// language: TypeScript, file: src/data/projects.ts
// Work section entries — years 2022–2026. Swap images in /public/images/work/.

export interface Project {
  year: string;
  title: string;
  category: string;
  tools: string;
  image: string;
  link?: string;
}

export const projects: Project[] = [
  {
    year: "2022",
    title: "Glass Bloom",
    category: "Brand Identity",
    tools: "Figma, Illustrator, React, CSS",
    image: "/images/work/2022.svg",
  },
  {
    year: "2023",
    title: "Violet Wave",
    category: "Interactive Website",
    tools: "React, TypeScript, GSAP, Three.js",
    image: "/images/work/2023.svg",
  },
  {
    year: "2024",
    title: "Neon Relic",
    category: "Art Direction",
    tools: "Blender, Three.js, GLSL, TypeScript",
    image: "/images/work/2024.svg",
  },
  {
    year: "2025",
    title: "Orbit Portal",
    category: "Web Experience",
    tools: "React, WebGL, Node.js, Vite",
    image: "/images/work/2025.svg",
  },
  {
    year: "2026",
    title: "Prism Loop",
    category: "Design System",
    tools: "React, Storybook, TypeScript, CSS",
    image: "/images/work/2026.svg",
  },
];

export default projects;
