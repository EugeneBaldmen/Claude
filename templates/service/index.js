// {{service}} service. One concern, one directory (CLAUDE.md architecture).
// Keep deterministic work here. Route any latent (LLM) work through services/llm via its contract.

export function handle(input) {
  // TODO: implement {{service}}.
  return { ok: true, service: "{{service}}", echo: input };
}
