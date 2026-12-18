import { site } from "../data/site";
import "./styles/Career.css";

// Timeline 2022 → 2026. Edit roles/companies here.
const journey = [
  {
    year: "2022",
    role: "Frontend Developer",
    company: "Freelance",
    text: "Started out building responsive marketing sites and landing pages with HTML, CSS, JavaScript and React. First paying clients, first real deadlines.",
  },
  {
    year: "2023",
    role: "Web Developer",
    company: "Digital Agency",
    text: "Shipped React + TypeScript apps for agency clients — dashboards, booking flows and CMS-driven sites. Learned code review, deadlines and pixel discipline.",
  },
  {
    year: "2024",
    role: "Creative Developer",
    company: "Design Studio",
    text: "Moved into motion and 3D on the web: GSAP timelines, Three.js scenes and WebGL shaders. Built interactive launch pages that won repeat work.",
  },
  {
    year: "2025",
    role: "Full-Stack Engineer",
    company: "Remote",
    text: "Took ownership of the whole stack — React front ends, Node.js APIs, auth, databases and deploy pipelines on Vercel and Linux servers.",
  },
  {
    year: "2026",
    role: "Independent Creative Developer",
    company: `${site.name} Studio`,
    text: "Designing and building end-to-end digital products — brand, interface, 3D and infrastructure — for founders and studios worldwide.",
  },
];

const Career = () => {
  return (
    <div className="career-section section-container">
      <div className="career-container">
        <h2>
          My career <span>&</span>
          <br /> experience
        </h2>
        <div className="career-info">
          <div className="career-timeline">
            <div className="career-dot"></div>
          </div>
          {journey.map((item) => (
            <div className="career-info-box" key={item.year}>
              <div className="career-info-in">
                <div className="career-role">
                  <h4>{item.role}</h4>
                  <h5>{item.company}</h5>
                </div>
                <h3>{item.year}</h3>
              </div>
              <p>{item.text}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Career;
