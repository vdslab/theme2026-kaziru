export const GAP = 16;

// ラベルテキストの概算幅を抽象座標系で計算する。
export function estimateLabelWidth(text) {
  let width = 0;
  for (const ch of text) {
    const code = ch.codePointAt(0);
    const isWide =
      (code >= 0x3040 && code <= 0x30ff) ||
      (code >= 0x3400 && code <= 0x9fff) ||
      (code >= 0xf900 && code <= 0xfaff);
    width += isWide ? 11 : 11 * 0.6;
  }
  return Math.max(width, 16) + 8; // パディング込み
}

// ラベル矩形（ノード下端から開始）を取得する。
function getLabelRect(item, x, y) {
  const labelTop = y + item.r + 6;
  const labelBottom = labelTop + item.labelH;
  const halfW = item.labelW / 2;
  return {
    left: x - halfW,
    right: x + halfW,
    top: labelTop,
    bottom: labelBottom,
  };
}

// 円と矩形が重なるか（矩形を gap 分拡大して判定）。
function circleRectOverlap(cx, cy, r, rect, gap) {
  const closestX = Math.max(rect.left, Math.min(cx, rect.right));
  const closestY = Math.max(rect.top, Math.min(cy, rect.bottom));
  const dx = cx - closestX;
  const dy = cy - closestY;
  return dx * dx + dy * dy < (r + gap) * (r + gap);
}

// 2つの矩形が gap を含めて重なるか。
function rectsOverlap(a, b, gap) {
  return !(
    a.right + gap < b.left ||
    b.right + gap < a.left ||
    a.bottom + gap < b.top ||
    b.bottom + gap < a.top
  );
}

// パーツ（ノード円＋ラベル矩形）同士が重なるか。
function partsOverlap(a, b, gap) {
  // ノード円 vs ノード円
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  const minDist = a.r + b.r + gap;
  if (dx * dx + dy * dy < minDist * minDist) return true;

  const aRect = getLabelRect(a, a.x, a.y);
  const bRect = getLabelRect(b, b.x, b.y);

  // a のノード円 vs b のラベル矩形
  if (circleRectOverlap(a.x, a.y, a.r, bRect, gap)) return true;
  // b のノード円 vs a のラベル矩形
  if (circleRectOverlap(b.x, b.y, b.r, aRect, gap)) return true;
  // ラベル矩形 vs ラベル矩形
  if (rectsOverlap(aRect, bRect, gap)) return true;

  return false;
}

// 円の重なり判定（ノード円＋ラベル矩形の合体パーツで判定）
export function hasOverlap(y, x, item, placed) {
  const testItem = { ...item, x, y };
  for (const p of placed) {
    if (partsOverlap(testItem, p, GAP)) {
      return true;
    }
  }

  return false;
}

// 1つの点を配置
export function placeOne(x, r, item, placed) {
  const candidates = [0];

  for (const p of placed) {
    const dx = Math.abs(x - p.x);
    const minDist = item.r + p.r + GAP;

    if (dx < minDist) {
      const dy = Math.sqrt(minDist * minDist - dx * dx);

      candidates.push(p.y + dy);
      candidates.push(p.y - dy);
    }
  }

  candidates.sort((a, b) => Math.abs(a) - Math.abs(b));

  for (const y of candidates) {
    if (!hasOverlap(y, x, item, placed)) {
      return y;
    }
  }

  for (let k = 1; k < 5000; k++) {
    for (const y of [k * 6, -k * 6]) {
      if (!hasOverlap(y, x, item, placed)) {
        return y;
      }
    }
  }

  return 0;
}

// summaryにx座標と半径を追加
export function computeBeeswarm(summary) {
  const placed = [];

  const sorted = [...summary].sort((a, b) => a.x - b.x);

  for (const item of sorted) {
    const y = placeOne(item.x, item.r, item, placed);

    placed.push({
      ...item,
      y,
    });
  }

  return placed;
}
