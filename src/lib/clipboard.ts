import * as Clipboard from "expo-clipboard";

export const CLIPBOARD_AUTO_CLEAR_MS = 30_000;

let pendingClearTimer: ReturnType<typeof setTimeout> | null = null;

export function cancelClipboardAutoClear(): void {
  if (pendingClearTimer !== null) {
    clearTimeout(pendingClearTimer);
    pendingClearTimer = null;
  }
}

export interface CopyToClipboardOptions {
  /**
   * Milliseconds after which the clipboard is cleared if it still holds `value`.
   * Defaults to `CLIPBOARD_AUTO_CLEAR_MS` (30s). Pass `0` to disable auto-clear.
   */
  autoClearMs?: number;
}

/**
 * Copies `value` to the system clipboard and optionally schedules an auto-clear
 * that only wipes the clipboard if its contents still match `value`.
 */
export async function copyToClipboard(
  value: string,
  options?: CopyToClipboardOptions,
): Promise<void> {
  const autoClearMs = options?.autoClearMs ?? CLIPBOARD_AUTO_CLEAR_MS;

  cancelClipboardAutoClear();
  await Clipboard.setStringAsync(value);

  if (autoClearMs > 0) {
    pendingClearTimer = setTimeout(() => {
      pendingClearTimer = null;
      void (async () => {
        try {
          const current = await Clipboard.getStringAsync();
          if (current === value) {
            await Clipboard.setStringAsync("");
          }
        } catch {
          // Ignore clipboard read/write failures if app is backgrounded or restricted.
        }
      })();
    }, autoClearMs);
  }
}
