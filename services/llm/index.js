import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { validateRequest, DEFAULT_MODEL } from "../../contracts/llm.contract.js";
import { resolveClaudeBin } from "./lib/claude-bin.js";

const execFileAsync = promisify(execFile);

// The one place the app talks to an LLM. Routes through local Claude Code, never a hosted API
// (CLAUDE.md rule). callClaude is injectable so gate tests stay deterministic and free.
/**
 * @param {import("../../contracts/llm.contract.js").LlmRequest} req
 * @returns {Promise<import("../../contracts/llm.contract.js").LlmResponse>}
 */
export async function complete(req, { callClaude = defaultCallClaude } = {}) {
  const err = validateRequest(req);
  if (err) return { ok: false, error: err };
  const model = req.model || DEFAULT_MODEL;
  try {
    const text = await callClaude({ prompt: req.prompt, system: req.system, model });
    return { ok: true, text, model };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : String(e) };
  }
}

async function defaultCallClaude({ prompt, system, model }) {
  const bin = resolveClaudeBin();
  if (!bin) throw new Error("local Claude Code CLI not found; set CLAUDE_BIN to its path");
  const args = ["-p", prompt, "--model", model, "--output-format", "text"];
  if (system) args.push("--append-system-prompt", system);
  const { stdout } = await execFileAsync(bin, args, { maxBuffer: 64 * 1024 * 1024 });
  return stdout.trim();
}
