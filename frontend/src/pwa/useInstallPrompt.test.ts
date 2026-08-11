// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { INSTALL_DISMISSED_KEY, useInstallPrompt } from "./useInstallPrompt";

afterEach(() => {
  window.localStorage.clear();
});

/** Stand-in for Chromium's BeforeInstallPromptEvent, which jsdom does not implement. */
function fireBeforeInstallPrompt() {
  const event = new Event("beforeinstallprompt", { cancelable: true });
  Object.assign(event, {
    prompt: vi.fn().mockResolvedValue(undefined),
    userChoice: Promise.resolve({ outcome: "accepted", platform: "web" }),
  });
  act(() => {
    window.dispatchEvent(event);
  });
  return event as Event & { prompt: ReturnType<typeof vi.fn> };
}

describe("useInstallPrompt", () => {
  it("stays idle until the browser offers an install prompt", () => {
    const { result } = renderHook(() => useInstallPrompt());
    expect(result.current.canInstall).toBe(false);
  });

  it("captures the deferred prompt and suppresses the browser's own banner", () => {
    const { result } = renderHook(() => useInstallPrompt());
    const event = fireBeforeInstallPrompt();

    expect(event.defaultPrevented).toBe(true);
    expect(result.current.canInstall).toBe(true);
  });

  it("triggers the prompt once and clears it afterwards", async () => {
    const { result } = renderHook(() => useInstallPrompt());
    const event = fireBeforeInstallPrompt();

    await act(async () => {
      await result.current.install();
    });

    expect(event.prompt).toHaveBeenCalledTimes(1);
    expect(result.current.canInstall).toBe(false);
  });

  it("hides the prompt once the app reports itself installed", () => {
    const { result } = renderHook(() => useInstallPrompt());
    fireBeforeInstallPrompt();

    act(() => {
      window.dispatchEvent(new Event("appinstalled"));
    });

    expect(result.current.canInstall).toBe(false);
  });

  it("does not re-offer the prompt after a dismissal is stored", () => {
    const first = renderHook(() => useInstallPrompt());
    fireBeforeInstallPrompt();
    act(() => {
      first.result.current.dismiss();
    });
    expect(first.result.current.canInstall).toBe(false);
    expect(window.localStorage.getItem(INSTALL_DISMISSED_KEY)).toBe("true");

    // A later visit: the event fires again but the stored dismissal keeps the pill hidden.
    const second = renderHook(() => useInstallPrompt());
    fireBeforeInstallPrompt();
    expect(second.result.current.canInstall).toBe(false);
  });
});
