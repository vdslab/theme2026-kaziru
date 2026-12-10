import { useLayoutEffect, useRef, useState } from "react";

export default function NodeLabel({ x, y, text }) {
  const PADDING_X = 4;
  const PADDING_Y = 2;
  // テキストベースラインをラベル矩形内部に配置するためのオフセット（フォントサイズ相当）。
  const TEXT_BASELINE_OFFSET = 11;

  const textRef = useRef(null);
  const [bbox, setBBox] = useState(null);

  useLayoutEffect(() => {
    if (textRef.current) {
      setBBox(textRef.current.getBBox());
    }
  }, [text]);

  // y は PieBeeswarm / beeswarm 側と整合した「ラベル背景矩形の上端」。
  // テキストベースラインは矩形内部（y + PADDING_Y + TEXT_BASELINE_OFFSET）に配置する。
  return (
    <g transform={`translate(${x}, ${y})`}>
      {bbox && (
        <rect
          x={bbox.x - PADDING_X}
          y={bbox.y - PADDING_Y}
          width={bbox.width + PADDING_X * 2}
          height={bbox.height + PADDING_Y * 2}
          className="node-label-background"
          rx="4"
        />
      )}

      <text
        className="node-label-text"
        ref={textRef}
        x="0"
        y={PADDING_Y + TEXT_BASELINE_OFFSET}
        textAnchor="middle"
      >
        {text}
      </text>
    </g>
  );
}
