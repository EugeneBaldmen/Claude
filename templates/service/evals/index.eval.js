// Periodic eval for {{service}}. If it calls the LLM it is paid; must have a pass threshold.
// Return shape: { skipped, reason } or { skipped:false, score, threshold, passed, results }.

export async function run() {
  // TODO: real quality cases for {{service}}.
  return { skipped: true, reason: "no eval cases defined for {{service}} yet" };
}
