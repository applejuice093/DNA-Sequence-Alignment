/**
 * Middle row of the alignment display: "|" for a match, "X" for a mismatch and
 * a space for a gap column. If the strings differ in length (they should not),
 * the overhang is treated as gaps rather than mismatches.
 */
export function buildMatchLine(alignmentA = "", alignmentB = "") {
  const len = Math.max(alignmentA.length, alignmentB.length);
  let line = "";
  for (let i = 0; i < len; i += 1) {
    const a = alignmentA[i] || "-";
    const b = alignmentB[i] || "-";
    if (a === "-" || b === "-") line += " ";
    else if (a === b) line += "|";
    else line += "X";
  }
  return line;
}

/** Background colour for a DP cell, bucketed by where `value` sits in [min, max]. */
export function getHeatmapColor(value, min, max) {
  // NaN / Infinity would fall through every bucket and render as the top colour.
  if (!Number.isFinite(value)) return "#131827";
  if (!Number.isFinite(min) || !Number.isFinite(max) || min === max) return "#00ff9d66";
  const ratio = (value - min) / (max - min);
  if (ratio < 0.2) return "#1e3a8a99";
  if (ratio < 0.4) return "#1d4ed899";
  if (ratio < 0.6) return "#0891b299";
  if (ratio < 0.8) return "#05966999";
  return "#10b98199";
}

/** Percentage with one decimal; anything non-numeric shows as 0.0% instead of "NaN%". */
export function formatSimilarity(value) {
  const n = Number(value);
  return `${(Number.isFinite(n) ? n : 0).toFixed(1)}%`;
}

/** "just now", "5 minutes ago", ... for a history timestamp; "" if it can't be parsed. */
export function relativeTime(isoString) {
  const date = new Date(isoString);
  const now = new Date();
  const diffSec = Math.floor((now.getTime() - date.getTime()) / 1000);
  if (!Number.isFinite(diffSec)) return "";
  // A timestamp slightly in the future (clock skew between server and browser)
  // is still "just now" rather than a negative age.
  if (diffSec < 0) return diffSec > -60 ? "just now" : "";
  if (diffSec < 60) return "just now";
  const units = [
    { label: "year", secs: 31536000 },
    { label: "month", secs: 2592000 },
    { label: "day", secs: 86400 },
    { label: "hour", secs: 3600 },
    { label: "minute", secs: 60 },
  ];
  for (const unit of units) {
    const value = Math.floor(diffSec / unit.secs);
    if (value >= 1) {
      return `${value} ${unit.label}${value > 1 ? "s" : ""} ago`;
    }
  }
  return "just now";
}
