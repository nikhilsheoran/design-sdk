import { execFile } from "node:child_process";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);

const MAX_FULL_FILE_CHARS = 8_000;

/**
 * For small/medium files (<8KB), returns the full file so the decision model has
 * complete context. For large files in a git repo, extracts only the unified diff
 * with generous context so latency stays <450ms and payload stays tiny.
 */
export async function extractLintPayload(
  filePath: string,
  fullCode: string,
  cwd: string,
): Promise<{ content: string; isDiff: boolean }> {
  if (fullCode.length <= MAX_FULL_FILE_CHARS) {
    return { content: fullCode, isDiff: false };
  }

  try {
    const { stdout } = await execFileAsync(
      "git",
      ["diff", "-U12", "--", filePath],
      { cwd, maxBuffer: 256 * 1024 },
    );
    if (stdout.trim().length > 0 && stdout.length <= 14_000) {
      return { content: stdout, isDiff: true };
    }
  } catch {
    // Not a git repo or untracked file; fall back to truncated file
  }

  return {
    content: fullCode.slice(0, 14_000) + "\n// ...truncated",
    isDiff: false,
  };
}
