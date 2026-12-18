import { PropsWithChildren } from "react";
import { site } from "../data/site";
import "./styles/Landing.css";

const Landing = ({ children }: PropsWithChildren) => {
  const [first, second] = site.roles;
  return (
    <>
      <div className="landing-section" id="landingDiv">
        <div className="landing-container">
          <div className="landing-intro">
            <h2>Hello! I'm</h2>
            <h1>{site.name.toUpperCase()}</h1>
          </div>
          <div className="landing-info">
            <h3>A Creative</h3>
            <h2 className="landing-info-h2">
              <div className="landing-h2-1">{first}</div>
              <div className="landing-h2-2">{second}</div>
            </h2>
            <h2>
              <div className="landing-h2-info">{second}</div>
              <div className="landing-h2-info-1">{first}</div>
            </h2>
          </div>
        </div>
        {children}
      </div>
    </>
  );
};

export default Landing;
