import { cancelClipboardAutoClear, copyToClipboard } from "@/lib/clipboard";

let mockClipboardValue = "";
let mockShouldThrowOnRead = false;

jest.mock("expo-clipboard", () => ({
  setStringAsync: async (value: string) => {
    mockClipboardValue = value;
    return true;
  },
  getStringAsync: async () => {
    if (mockShouldThrowOnRead) {
      throw new Error("Clipboard unavailable");
    }
    return mockClipboardValue;
  },
}));

describe("clipboard helper", () => {
  afterEach(() => {
    cancelClipboardAutoClear();
    mockClipboardValue = "";
    mockShouldThrowOnRead = false;
  });

  it("clears clipboard after timeout if contents still match", async () => {
    await copyToClipboard("my-secret-password", { autoClearMs: 25 });
    expect(mockClipboardValue).toBe("my-secret-password");

    await new Promise((resolve) => setTimeout(resolve, 60));
    expect(mockClipboardValue).toBe("");
  });

  it("preserves clipboard if user copied something else before timeout", async () => {
    await copyToClipboard("old-secret", { autoClearMs: 25 });
    mockClipboardValue = "something-else";

    await new Promise((resolve) => setTimeout(resolve, 60));
    expect(mockClipboardValue).toBe("something-else");
  });

  it("does not schedule auto-clear when autoClearMs is 0", async () => {
    await copyToClipboard("persistent-email@example.com", { autoClearMs: 0 });
    await new Promise((resolve) => setTimeout(resolve, 40));
    expect(mockClipboardValue).toBe("persistent-email@example.com");
  });

  it("cancels the previous timer when copying a second value", async () => {
    await copyToClipboard("first-secret", { autoClearMs: 25 });
    await copyToClipboard("second-secret", { autoClearMs: 80 });

    // After first timer would have fired, second value must still be intact
    await new Promise((resolve) => setTimeout(resolve, 40));
    expect(mockClipboardValue).toBe("second-secret");

    // After second timer fires, clipboard is cleared
    await new Promise((resolve) => setTimeout(resolve, 65));
    expect(mockClipboardValue).toBe("");
  });

  it("swallows clipboard read errors silently on timeout", async () => {
    await copyToClipboard("secret", { autoClearMs: 20 });
    mockShouldThrowOnRead = true;

    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(mockClipboardValue).toBe("secret");
  });
});
