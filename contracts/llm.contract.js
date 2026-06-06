// Contract v1 for the LLM service (services/llm).
// Both the service and every caller import this. Do not reach into service internals.

/** @typedef {{ prompt: string, system?: string, model?: string }} LlmRequest */
/** @typedef {{ ok: true, text: string, model: string } | { ok: false, error: string }} LlmResponse */

// Best available model by default (CLAUDE.md: no silent downgrades for cost).
export const DEFAULT_MODEL = "claude-opus-4-8";

/** @param {unknown} req @returns {string|null} error message, or null if valid */
export function validateRequest(req) {
  if (!req || typeof req !== "object") return "request must be an object";
  const r = /** @type {Record<string, unknown>} */ (req);
  if (typeof r.prompt !== "string" || r.prompt.length === 0) return "prompt must be a non-empty string";
  if (r.system !== undefined && typeof r.system !== "string") return "system must be a string";
  if (r.model !== undefined && typeof r.model !== "string") return "model must be a string";
  return null;
}
