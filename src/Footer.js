// src/Footer.jsx
import React from "react";
import { FaLinkedin, FaGithub, FaEnvelope, FaDownload } from "react-icons/fa";

function Footer() {
    return (
        <footer
            style={{
                marginTop: "40px",
                padding: "20px",
                textAlign: "center",
                borderTop: "1px solid #ddd",
                fontSize: "14px",
                color: "#555",
            }}
        >
            {/* CV Buttons */}
            <div style={{ marginBottom: "20px" }}>
                <a
                    href="https://claye42.github.io/Web_Profile/ErlendClay_CV_Retail.pdf"
                    download
                    style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "8px",
                        margin: "0 10px",
                        padding: "10px 18px",
                        background: "#040F16",
                        color: "white",
                        borderRadius: "8px",
                        textDecoration: "none",
                        fontWeight: "bold",
                        transition: "background 0.3s ease",
                    }}
                    onMouseOver={(e) => (e.currentTarget.style.background = "#1a1a1a")}
                    onMouseOut={(e) => (e.currentTarget.style.background = "#040F16")}
                >
                    CV <FaDownload />
                </a>

                <a
                    href="https://claye42.github.io/Web_Profile/CV_ErlendClay.pdf"
                    download
                    style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "8px",
                        margin: "0 10px",
                        padding: "10px 18px",
                        background: "#0077B5",
                        color: "white",
                        borderRadius: "8px",
                        textDecoration: "none",
                        fontWeight: "bold",
                        transition: "background 0.3s ease",
                    }}
                    onMouseOver={(e) => (e.currentTarget.style.background = "#005f8a")}
                    onMouseOut={(e) => (e.currentTarget.style.background = "#0077B5")}
                >
                    Tech CV <FaDownload />
                </a>
            </div>

            {/* Social Links */}
            <div style={{ marginBottom: "10px" }}>
                <a
                    href="https://www.linkedin.com/in/erlend-clay-1735a5310/"
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ margin: "0 10px", color: "#0077B5" }}
                >
                    <FaLinkedin size={30} />
                </a>
                <a
                    href="https://github.com/CLAYE42"
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ margin: "0 10px", color: "#000" }}
                >
                    <FaGithub size={30} />
                </a>
                <a
                    href="mailto:erlendclay@gmail.com"
                    style={{ margin: "0 10px", color: "#040F16" }}
                >
                    <FaEnvelope size={30} />
                </a>
            </div>

            {/* Copyright */}
            <div>© {new Date().getFullYear()} Erlend Clay — All rights reserved.</div>
        </footer>
    );
}

export default Footer;