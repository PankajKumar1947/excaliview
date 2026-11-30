export const MAX_INPUT_URL_LENGTH = 2048;

export function validatePreviewUrlInput(input: unknown):
  | { ok: true; url: string }
  | { ok: false; message: string; hint: string } {
  if (typeof input !== "string" || input.trim().length === 0) {
    return {
      ok: false,
      message: "Enter a GitHub URL to preview a diagram.",
      hint: "Paste a link like https://github.com/owner/repo/blob/main/diagram.excalidraw",
    };
  }

  const trimmed = input.trim();
  if (trimmed.length > MAX_INPUT_URL_LENGTH) {
    return {
      ok: false,
      message: "The URL is too long.",
      hint: "Use a standard GitHub file URL under 2,048 characters.",
    };
  }

  return { ok: true, url: trimmed };
}
