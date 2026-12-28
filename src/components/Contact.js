import React from "react";
import { FaEnvelope, FaGithub, FaLinkedin } from "react-icons/fa";
import Section from "./Section";
import Tile from "./Tile";
import { links } from "../data/content";

export default function Contact() {
  return (
    <Section id="contact" title="Contact" eyebrow="Get in touch" alt>
      <Tile>
        <div className="contact">
          <div>
            <p>Email me to talk about legal tech, or to ask for a copy of my CV.</p>
            <a className="contact__email" href={links.email}>{links.email.replace("mailto:", "")}</a>
          </div>
          <ul className="links">
            <li><a className="btn btn--primary" href={links.email} data-magnetic><FaEnvelope aria-hidden="true" /> Email</a></li>
            <li><a className="btn" href={links.github} target="_blank" rel="noopener noreferrer" data-magnetic><FaGithub aria-hidden="true" /> GitHub</a></li>
            <li><a className="btn" href={links.linkedin} target="_blank" rel="noopener noreferrer" data-magnetic><FaLinkedin aria-hidden="true" /> LinkedIn</a></li>
          </ul>
        </div>
      </Tile>
    </Section>
  );
}
