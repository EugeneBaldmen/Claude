// Local contract for {{service}}. If another service calls this one, move the shared shape
// into /contracts and import it from both sides (never reach into internals).

/** @param {unknown} input @returns {string|null} error message, or null if valid */
export function validateInput(input) {
  if (input === undefined || input === null) return "input is required";
  return null;
}
