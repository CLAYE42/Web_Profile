import React from "react";
import { FaEnvelope, FaGithub, FaLinkedin } from "react-icons/fa";
import Tile from "./Tile";
import { links } from "../data/content";

export default function Contact() {
  return (
    <Tile id="contact" className="t-contact">
      <div className="contact">
        <div>
          <p className="eyebrow">Get in touch</p>
          <h2>Contact</h2>
          <p>Email me to talk about legal tech, or to ask for a copy of my CV.</p>
          <a className="contact__email" href={links.email}>
            {links.email.replace("mailto:", "")}
          </a>
        </div>
        <ul className="links">
          <li>
            <a className="btn btn--primary" href={links.email} data-magnetic>
              <FaEnvelope aria-hidden="true" /> Email
            </a>
          </li>
          <li>
            <a className="btn" href={links.github} target="_blank" rel="noopener noreferrer" data-magnetic>
              <FaGithub aria-hidden="true" /> GitHub
            </a>
          </li>
          <li>
            <a className="btn" href={links.linkedin} target="_blank" rel="noopener noreferrer" data-magnetic>
              <FaLinkedin aria-hidden="true" /> LinkedIn
            </a>
          </li>
        </ul>
      </div>
    </Tile>
  );
}
