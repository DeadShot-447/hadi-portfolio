import { site } from "../data/site";
import "./styles/About.css";

// NOTE: keep this paragraph as ONE template string. SplitText (gsap-trial) throws
// "insertBefore of null" when a split target contains multiple adjacent text nodes
// (which React emits for interleaved {expressions}) or nested inline elements.
const aboutCopy = `I'm ${site.fullName}, a web developer and designer who builds fast, responsive, and modern websites. I turn ideas into clean interfaces with React, TypeScript, Three.js and Node.js — from the first pixel to the production deploy. Got a project? Reach me at ${site.email}.`;

const About = () => {
  return (
    <div className="about-section" id="about">
      <div className="about-me">
        <h3 className="title">About Me</h3>
        <p className="para">{aboutCopy}</p>
      </div>
    </div>
  );
};

export default About;
