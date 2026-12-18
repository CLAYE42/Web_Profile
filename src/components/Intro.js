import React from "react";
import { FaEnvelope, FaGithub, FaLinkedin } from "react-icons/fa";
import Tile from "./Tile";
import { links, profile } from "../data/content";

export default function Intro() {
  return (
    <Tile id="about" className="t-intro">
      <div className="intro">
        <img
          className="intro__photo"
          src={process.env.PUBLIC_URL + profile.avatar}
          alt={`Portrait of ${profile.name}`}
          width="150"
          height="188"
        />
        <div>
          <p className="eyebrow">{profile.location}</p>
          <h1>{profile.name}</h1>
          <p className="intro__role">
            {profile.title} at {profile.employer}
          </p>
          <p>{profile.bio}</p>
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
      </div>
    </Tile>
  );
}
