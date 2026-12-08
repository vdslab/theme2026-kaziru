import { useState, useRef, useCallback, useId } from "react";
import { createPortal } from "react-dom";
import { BAND_COLORS } from "../../utils/diffColors";

const TOOLTIP_DELAY_MS = 200;

export default function DiffCircle({ difficulty, diffBand }) {
  const hasDifficulty = difficulty != null && diffBand;
  const [showTooltip, setShowTooltip] = useState(false);
  const [tooltipStyle, setTooltipStyle] = useState({});
  const timerRef = useRef(null);
  const wrapperRef = useRef(null);

  const handleMouseEnter = useCallback(() => {
    if (!hasDifficulty) return;
    timerRef.current = setTimeout(() => {
      const rect = wrapperRef.current?.getBoundingClientRect();
      if (!rect) return;
      setTooltipStyle({
        position: "fixed",
        left: `${rect.left + rect.width / 2}px`,
        top: `${rect.bottom + 6}px`,
        transform: "translate(-50%, 0)",
      });
      setShowTooltip(true);
    }, TOOLTIP_DELAY_MS);
  }, [hasDifficulty]);

  const handleMouseLeave = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setShowTooltip(false);
  }, []);

  let ratio = 0;
  let color = "#ccc";
  if (hasDifficulty) {
    const [low, high] = diffBand.split("-").map(Number);
    const bandRange = high - low;
    const clamped = Math.max(low, Math.min(high, difficulty));
    ratio = bandRange > 0 ? (clamped - low) / bandRange : 0;
    color = BAND_COLORS[diffBand] || "#808080";
  }

  const size = 14;
  const cx = size / 2;
  const cy = size / 2;
  const r = size / 2 - 1;
  const clipId = `diff-clip-${useId()}`;

  const filledHeight = ratio * size;
  const fillY = size - filledHeight;

  return (
    <span
      ref={wrapperRef}
      className="diff-circle-wrapper"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="diff-circle"
        style={{ flexShrink: 0, display: "block" }}
      >
        <defs>
          <clipPath id={clipId}>
            <circle cx={cx} cy={cy} r={r} />
          </clipPath>
        </defs>
        <g>
          <circle
            cx={cx}
            cy={cy}
            r={r}
            fill="transparent"
            stroke={hasDifficulty ? color : "#d0d0d0"}
            strokeWidth="1"
          />
          {hasDifficulty && (
            <rect
              x={0}
              y={fillY}
              width={size}
              height={filledHeight}
              fill={color}
              clipPath={`url(#${clipId})`}
            />
          )}
        </g>
      </svg>
      {showTooltip &&
        createPortal(
          <span
            className="diff-circle-tooltip"
            style={tooltipStyle}
          >{`Difficulty: ${difficulty}`}</span>,
          document.body,
        )}
    </span>
  );
}
