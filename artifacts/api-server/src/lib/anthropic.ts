import { anthropic } from "@workspace/integrations-anthropic-ai";

export function getAnthropic() {
  return anthropic;
}

// claude-sonnet-4-6 is the latest Claude Sonnet model (released 2026)
export const CLAUDE_MODEL = "claude-sonnet-4-6";
