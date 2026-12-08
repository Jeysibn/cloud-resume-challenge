import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { SiteFooter } from "./components/SiteChrome";
import { fetchVisitorStatus, registerVisit } from "./api";

vi.mock("./api", async original => ({ ...await original<typeof import("./api")>(), fetchVisitorStatus: vi.fn(), registerVisit: vi.fn() }));
beforeEach(() => {
 vi.stubEnv("VITE_API_BASE_URL", "https://example.test");
 window.localStorage.clear();
 window.localStorage.setItem("jeysibn.visitor-counting-consent.v2", "declined");
 vi.mocked(fetchVisitorStatus).mockResolvedValue({ count: 8, supportsBrowserRegistration: true });
 vi.mocked(registerVisit).mockResolvedValue({ counted: true, count: 9, returning: false });
});
afterEach(()=>{cleanup();vi.resetAllMocks();vi.unstubAllEnvs();});

it("shows the count and visitor privacy settings without registering by default", async () => {
 render(<SiteFooter/>);
 expect(await screen.findByText("8 recorded visits")).toBeInTheDocument();
 expect(screen.getByRole("button", { name: "Visitor privacy settings" })).toBeInTheDocument();
 expect(registerVisit).not.toHaveBeenCalled();
});
