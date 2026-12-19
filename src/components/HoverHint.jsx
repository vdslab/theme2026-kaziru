import { useState } from "react";
import { createPortal } from "react-dom";

const VIEWPORT_MARGIN = 8;
const HINT_GAP = 6;

export default function HoverHint({ message, children }) {
  const [anchor, setAnchor] = useState(null);

  const positionHint = (element) => {
    if (!element) return;

    const anchorRect = anchor.getBoundingClientRect();
    const { width, height } = element.getBoundingClientRect();
    const centeredLeft = anchorRect.left + (anchorRect.width - width) / 2;
    const left = Math.max(
      VIEWPORT_MARGIN,
      Math.min(centeredLeft, window.innerWidth - width - VIEWPORT_MARGIN),
    );
    const below = anchorRect.bottom + HINT_GAP;
    const top =
      below + height <= window.innerHeight - VIEWPORT_MARGIN
        ? below
        : Math.max(VIEWPORT_MARGIN, anchorRect.top - height - HINT_GAP);

    element.style.left = `${left}px`;
    element.style.top = `${top}px`;
  };

  return (
    <div
      className="hover-hint-anchor"
      data-has-hint={message ? "true" : undefined}
      onMouseEnter={message ? (event) => setAnchor(event.currentTarget) : undefined}
      onMouseLeave={() => setAnchor(null)}
    >
      {children}
      {message &&
        anchor &&
        createPortal(
          <span className="hover-hint-tooltip" role="tooltip" ref={positionHint}>
            {message}
          </span>,
          document.body,
        )}
    </div>
  );
}
