import { StrictMode } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { VisitorCounter } from "./VisitorCounter";
import { fetchVisitorStatus, registerVisit } from "../api";

vi.mock("../api", async original => ({ ...await original<typeof import("../api")>(), fetchVisitorStatus: vi.fn(), registerVisit: vi.fn() }));
const UUID = "123e4567-e89b-42d3-a456-426614174000";
const NOTICE_KEY = "jeysibn.visitor-notice.v1";
beforeEach(() => {
  vi.stubEnv("VITE_API_BASE_URL", "https://example.test");
  vi.stubGlobal("crypto", { randomUUID: () => UUID });
  window.localStorage.clear();
  vi.mocked(registerVisit).mockResolvedValue({ counted: true, count: 43, returning: false });
  vi.mocked(fetchVisitorStatus).mockResolvedValue({ count: 42, supportsBrowserRegistration: true });
});
afterEach(() => { cleanup(); vi.resetAllMocks(); vi.restoreAllMocks(); vi.unstubAllEnvs(); vi.unstubAllGlobals(); });

it("shows the notice on first visit and registers without asking", async () => {
  render(<VisitorCounter />);
  expect(screen.getByRole("dialog", { name: "Visitor privacy" })).toBeVisible();
  expect(screen.queryByRole("radio")).not.toBeInTheDocument();
  await screen.findByText("43 recorded visits");
  expect(registerVisit).toHaveBeenCalledWith(UUID, expect.any(AbortSignal));
  expect(window.localStorage.getItem("jeysibn.visitor-id.v1")).toBe(UUID);
});

it("remembers the acknowledged notice", async () => {
  const view = render(<VisitorCounter />);
  fireEvent.click(screen.getByRole("button", { name: "Got it" }));
  await vi.waitFor(() => expect(window.localStorage.getItem(NOTICE_KEY)).toBe("seen"));
  view.unmount();
  render(<VisitorCounter />);
  await screen.findByText("43 recorded visits");
  expect(screen.queryByRole("dialog", { name: "Visitor privacy" })).not.toBeInTheDocument();
});

it("deduplicates StrictMode replay but registers again after a later remount", async () => {
  window.localStorage.setItem(NOTICE_KEY, "seen");
  const first = render(<StrictMode><VisitorCounter /></StrictMode>);
  await screen.findByText("43 recorded visits");
  expect(registerVisit).toHaveBeenCalledTimes(1);
  first.unmount();
  render(<VisitorCounter />);
  await vi.waitFor(() => expect(registerVisit).toHaveBeenCalledTimes(2));
});

it("replaces an invalid stored UUID with a canonical UUID v4", async () => {
  window.localStorage.setItem("jeysibn.visitor-id.v1", "not-a-uuid");
  render(<VisitorCounter />);
  await screen.findByText("43 recorded visits");
  expect(window.localStorage.getItem("jeysibn.visitor-id.v1")).toBe(UUID);
  expect(registerVisit).toHaveBeenNthCalledWith(1, UUID, expect.any(AbortSignal));
});

it("does not track when localStorage is blocked", async () => {
  vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => { throw new Error("blocked"); });
  render(<VisitorCounter />);
  await screen.findByText("42 recorded visits");
  expect(registerVisit).not.toHaveBeenCalled();
});

it("uses legacy backend capability detection for display only", async () => {
  vi.mocked(fetchVisitorStatus).mockResolvedValue({ count: 77, supportsBrowserRegistration: false });
  render(<VisitorCounter />);
  await screen.findByText("77 recorded visits");
  expect(registerVisit).not.toHaveBeenCalled();
});

it("keeps a successful GET count visible when POST fails", async () => {
  vi.mocked(registerVisit).mockRejectedValue(new Error("offline"));
  render(<VisitorCounter />);
  await screen.findByText("42 recorded visits");
  await vi.waitFor(() => expect(registerVisit).toHaveBeenCalledTimes(1));
});

it("registers when Retry recovers API support", async () => {
  vi.mocked(fetchVisitorStatus).mockRejectedValueOnce(new Error("offline"));
  render(<VisitorCounter />);
  fireEvent.click(await screen.findByRole("button", { name: "Retry" }));
  await screen.findByText("43 recorded visits");
  expect(registerVisit).toHaveBeenCalledTimes(1);
  expect(fetchVisitorStatus).toHaveBeenCalledTimes(2);
});
