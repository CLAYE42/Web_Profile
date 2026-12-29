import React, { useRef } from "react";
import { createPortal } from "react-dom";

// Desktop opens a pop-up viewer. Phones can't embed PDFs well, so they get a new tab.
export default function DocViewer({ file, title = "Dissertation" }) {
  const ref = useRef(null);
  const href = process.env.PUBLIC_URL + file;
  const open = (e) => {
    if (window.matchMedia && window.matchMedia("(min-width: 900px)").matches) {
      e.preventDefault();
      ref.current.showModal();
    }
  };
  return (
    <>
      <a className="btn btn--primary" href={href} target="_blank" rel="noopener noreferrer" onClick={open}>
        Read dissertation
      </a>
      {createPortal(
        <dialog ref={ref} className="dialog dialog--doc" aria-label={title}>
          <div className="dialog__head">
            <a href={href} download>Download PDF</a>
            <button type="button" className="btn" onClick={() => ref.current.close()}>Close</button>
          </div>
          <iframe src={href} title={title} loading="lazy" />
        </dialog>,
        document.body
      )}
    </>
  );
}
