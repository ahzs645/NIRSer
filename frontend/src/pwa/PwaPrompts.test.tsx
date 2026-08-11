// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PwaPrompts } from "./PwaPrompts";

afterEach(() => {
  cleanup();
});

const noop = () => {};

const idleProps = {
  canInstall: false,
  onInstall: noop,
  onDismissInstall: noop,
  needRefresh: false,
  onRefresh: noop,
  onDismissRefresh: noop,
  offlineReady: false,
  onDismissOfflineReady: noop,
};

describe("PwaPrompts", () => {
  it("renders nothing when there is no install, update, or offline notice", () => {
    const { container } = render(<PwaPrompts {...idleProps} />);
    expect(container).toBeEmptyDOMElement();
  });

  it("offers the install prompt and remembers a dismissal", () => {
    const onInstall = vi.fn();
    const onDismissInstall = vi.fn();
    render(<PwaPrompts {...idleProps} canInstall onInstall={onInstall} onDismissInstall={onDismissInstall} />);

    fireEvent.click(screen.getByRole("button", { name: /Install app/i }));
    expect(onInstall).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole("button", { name: "Dismiss install prompt" }));
    expect(onDismissInstall).toHaveBeenCalledTimes(1);
  });

  it("asks before reloading onto a new version", () => {
    const onRefresh = vi.fn();
    const onDismissRefresh = vi.fn();
    render(<PwaPrompts {...idleProps} needRefresh onRefresh={onRefresh} onDismissRefresh={onDismissRefresh} />);

    expect(screen.getByText("Update available")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Later" }));
    expect(onDismissRefresh).toHaveBeenCalledTimes(1);
    expect(onRefresh).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: "Reload" }));
    expect(onRefresh).toHaveBeenCalledTimes(1);
  });

  it("confirms once when the app is precached for offline use", () => {
    const onDismissOfflineReady = vi.fn();
    render(<PwaPrompts {...idleProps} offlineReady onDismissOfflineReady={onDismissOfflineReady} />);

    expect(screen.getByRole("status", { name: "Ready to work offline" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Dismiss offline notice" }));
    expect(onDismissOfflineReady).toHaveBeenCalledTimes(1);
  });
});
