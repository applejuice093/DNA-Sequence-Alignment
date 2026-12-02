// The UI caps each sequence at 20 characters so the DP table stays readable;
// the API itself accepts up to 100.
export const MAX_LEN = 20;
const VALID_PATTERN = /^[ATGCU]*$/;

/**
 * Normalise textarea input: upper-case, drop all whitespace (so a sequence
 * pasted from a FASTA file or wrapped across lines still fits), then cap the
 * length. Whitespace is removed *before* truncating so it doesn't eat into
 * the 20-character budget.
 */
export function cleanSequence(value) {
  return String(value || "").toUpperCase().replace(/\s+/g, "").slice(0, MAX_LEN);
}

/** True if the sequence only uses A, C, G, T or U (empty counts as valid). */
export function isValidSequence(value) {
  return VALID_PATTERN.test(value);
}
