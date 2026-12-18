import React from "react";

// Grade pill. The band (first letter) only changes the colour; the text always shows the grade.
export default function Grade({ value }) {
  return (
    <span className="grade" data-band={value.charAt(0)}>
      {value}
    </span>
  );
}
