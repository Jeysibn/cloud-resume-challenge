import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

type PublicApiStub = {
  methods: string[];
  failNextPost: boolean;
};

const publicApiStubs = new WeakMap<import("@playwright/test").Page, PublicApiStub>();

async function stubPublicApi(page: import("@playwright/test").Page) {
  const stub: PublicApiStub = { methods: [], failNextPost: false };
  publicApiStubs.set(page, stub);
  await page.route("**/visits", async (route) => {
    const method = route.request().method();
    stub.methods.push(method);
    if (method === "POST" && stub.failNextPost) {
      stub.failNextPost = false;
      await route.fulfill({
        status: 503,
        contentType: "application/json",
        body: JSON.stringify({ error: "Mock registration failure" }),
      });
      return;
    }

    const body = method === "POST"
      ? { counted: true, count: 42, returning: false }
      : { count: 42, registrationSupported: true };
    await route.fulfill({ contentType: "application/json", body: JSON.stringify(body) });
  });
}

async function expectNoHorizontalOverflow(page: import("@playwright/test").Page) {
  const overflow = await page.evaluate(() => ({
    documentWidth: document.documentElement.scrollWidth,
    viewportWidth: window.innerWidth,
  }));
  expect(overflow.documentWidth).toBeLessThanOrEqual(overflow.viewportWidth + 1);
}

async function settleAnimations(page: import("@playwright/test").Page) {
  await page.waitForFunction(() =>
    document.getAnimations().every((animation) => animation.playState !== "running"),
  );
}

test.beforeEach(async ({ page }, testInfo) => {
  if (!testInfo.tags.includes("@visitor-privacy")) {
    await page.addInitScript(() => {
      const key = "jeysibn.visitor-counting-consent.v2";
      if (localStorage.getItem(key) === null) localStorage.setItem(key, "declined");
    });
  }
});

test.describe("portfolio release browser gate", () => {
  test.beforeEach(async ({ page }) => {
    await stubPublicApi(page);
    await page.goto("/", { waitUntil: "domcontentloaded" });
  });

  test("keeps the desktop composition readable and contained", async ({ page }, testInfo) => {
    test.skip(!testInfo.project.name.startsWith("desktop"), "Desktop layout coverage only");

    await expect(page).toHaveTitle(/Jerome Christian Ibon \| Cloud & DevOps Engineer/);
    await expect(page.getByRole("heading", { name: "Jerome Christian Ibon" })).toBeVisible();
    await expect(
      page.getByRole("heading", { level: 3, name: "DevOps Platform Engineer (Technical Support Assignment)" }),
    ).toBeAttached();
    await expect(page.getByRole("navigation", { name: "Primary navigation" })).toBeVisible();
    await expect(page.locator("#projects")).toBeVisible();
    await expect(page.locator("#skills")).toBeAttached();
    await expect(page.locator("#contact")).toBeAttached();
    await expectNoHorizontalOverflow(page);

    for (const title of ["Homelab GitOps Environment", "AWS Cloud Resume Challenge", "MoniKey", "NOC Operations Hub"]) {
      await expect(page.getByRole("heading", { name: title })).toBeVisible();
    }
  });

  test("shows the approved experience and credentials in the timeline and printable résumé", async ({ page }) => {
    const roles = [
      "NOC Engineer L1",
      "DevOps Platform Engineer (Technical Support Assignment)",
      "IT Helpdesk Intern",
    ];
    for (const role of roles) {
      await expect(page.locator("#experience").getByRole("heading", { level: 3, name: role })).toBeAttached();
      await expect(page.locator(".print-resume section h3").filter({ hasText: role })).toHaveCount(1);
    }
    const roleMarkers = ["NOC Engineer L1", "DevOps Platform Engineer", "IT Helpdesk Intern"];
    for (const content of [page.locator("#experience"), page.locator(".print-resume")]) {
      const text = await content.innerText();
      expect(text.indexOf(roleMarkers[0])).toBeLessThan(text.indexOf(roleMarkers[1]));
      expect(text.indexOf(roleMarkers[1])).toBeLessThan(text.indexOf(roleMarkers[2]));
    }
    await expect(page.locator("#experience .role-scope")).toHaveText("Technical Support Assignment");
    await expect(page.locator("#experience .experience-now")).toHaveText("Current");

    const credentials = [
      "Oracle Cloud Infrastructure (OCI) Foundations Associate",
      "Trend Vision One Server and Workload Protection Professional",
      "GitHub Foundations",
    ];
    await expect(page.locator("#credentials .cert")).toHaveCount(3);
    for (const credential of credentials) {
      await expect(page.locator("#credentials")).toContainText(credential);
      await expect(page.locator(".print-resume")).toContainText(credential);
    }
  });

  test("keeps the Experience timeline readable at desktop and mobile widths", async ({ page }) => {
    await page.locator("#experience").scrollIntoViewIfNeeded();
    await expect(page.locator("#experience .experience-list > li")).toHaveCount(3);
    await expectNoHorizontalOverflow(page);

    const timeline = page.locator("#experience .experience-list");
    const timelineBox = await timeline.boundingBox();
    expect(timelineBox).not.toBeNull();
    expect(timelineBox!.width).toBeGreaterThan(0);
    for (const article of await page.locator("#experience article").all()) {
      const box = await article.boundingBox();
      expect(box).not.toBeNull();
      expect(box!.width).toBeGreaterThan(0);
      expect(box!.x + box!.width).toBeLessThanOrEqual(page.viewportSize()!.width + 1);
    }
  });

  test("has no continuous decorative animation by default", async ({ page }, testInfo) => {
    test.skip(!testInfo.project.name.startsWith("desktop"), "Desktop motion coverage only");

    await page.waitForTimeout(500);
    const infinite = await page.evaluate(
      () =>
        document.getAnimations().filter((animation) => animation.effect?.getComputedTiming().iterations === Infinity)
          .length,
    );
    expect(infinite).toBe(0);
  });

  test("captures the stable 1920px hero anchor", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "desktop-1920", "Stable visual anchor only");

    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.reload({ waitUntil: "networkidle" });
    await expect(page).toHaveScreenshot("hero-1920.png", {
      animations: "disabled",
      mask: [page.locator(".system-status")],
    });
  });

  test("opens a case study page from the project index and passes axe", async ({ page }) => {
    const link = page.getByRole("link", { name: "Project overview: Homelab GitOps Environment" });
    await link.focus();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/projects\/homelab-gitops$/);
    const heading = page.getByRole("heading", { level: 1, name: "Homelab GitOps Environment" });
    await expect(heading).toBeFocused();
    await expect(page).toHaveTitle(/^Homelab GitOps Environment \|/);
    await settleAnimations(page);
    const axe = await new AxeBuilder({ page }).analyze();
    expect(axe.violations).toEqual([]);

    await page.goBack();
    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByRole("heading", { name: "Selected work" })).toBeVisible();
    await page.goForward();
    await expect(heading).toBeVisible();
  });

  test("opens a skill inspection state with keyboard and passes axe", async ({ page }) => {
    await page.locator("#skills").scrollIntoViewIfNeeded();
    const skill = page.getByRole("button", { name: "Azure — inspect Cloud & virtualization" });
    await skill.focus();
    await page.keyboard.press("Enter");
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await expect(dialog).toHaveAccessibleName(/Cloud & virtualization/);
    const dialogAxe = await new AxeBuilder({ page }).include("dialog").analyze();
    expect(dialogAxe.violations).toEqual([]);
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(skill).toBeFocused();
  });

  test("keeps the project page a short overview with the draw.io diagram", async ({ page }) => {
    await page.goto("/projects/aws-cloud-resume-challenge", { waitUntil: "domcontentloaded" });
    await expect(page.locator(".case-study h2")).toHaveText(["Highlights", "Engineering challenge"]);
    await expect(page.locator(".case-showcase img:visible")).toHaveAttribute("src", "/architecture/portfolio/runtime.svg");
    await page.getByRole("tab", { name: "AWS delivery architecture" }).click();
    await expect(page.locator(".case-showcase img:visible")).toHaveAttribute("src", "/architecture/portfolio/delivery.svg");
    await page.getByRole("link", { name: "All projects" }).click();
    await expect(page).toHaveURL(/\/#projects$/);
  });

  test("opens the opt-in explore page from a project page and tours it by keyboard", async ({ page }) => {
    await page.goto("/projects/homelab-gitops", { waitUntil: "domcontentloaded" });
    await page.getByRole("link", { name: /Explore how it works/ }).click();
    await expect(page).toHaveURL(/\/projects\/homelab-gitops\/explore$/);
    const heading = page.getByRole("heading", { level: 1, name: "How Homelab GitOps works" });
    await expect(heading).toBeFocused();
    await expect(page).toHaveTitle(/How Homelab GitOps works/);
    await page.getByRole("button", { name: "Start" }).click();
    await expect(page.getByText("Step 1 of 6")).toBeVisible();
    await page.evaluate(() => (document.activeElement as HTMLElement).blur());
    await page.keyboard.press("ArrowRight");
    await expect(page.getByText("Step 2 of 6")).toBeVisible();
    const tourAxe = await new AxeBuilder({ page }).analyze();
    expect(tourAxe.violations).toEqual([]);
    await page.getByRole("button", { name: "Free explore" }).click();
    await expect(page.locator(".scene")).toBeVisible();
    await expectNoHorizontalOverflow(page);
    await page.getByRole("link", { name: /Back to the project/ }).click();
    await expect(page).toHaveURL(/\/projects\/homelab-gitops$/);
  });

  test("shows all connected NOC architecture views", async ({ page }) => {
    await page.goto("/projects/noc-operations-hub");
    for (const title of ["Overview", "Log analysis", "Knowledge & AI", "Reports", "Automation", "Runtime"]) {
      const tab = page.getByRole("tab", { name: title, exact: true });
      await tab.click();
      const panel = page.getByRole("tabpanel", { name: title });
      await expect(panel.locator("img:visible")).toHaveJSProperty("naturalWidth", 1570);
      await expectNoHorizontalOverflow(page);
    }
  });

  test("opens NOC Operations Hub from a retired tour link and counts repeat uploads once", async ({ page }) => {
    await page.goto("/projects/noc-report/explore");
    await expect(page).toHaveURL(/\/projects\/noc-operations-hub\/explore$/);
    await page.getByRole("button", { name: "Free explore" }).click();
    await page.getByRole("switch", { name: "Upload the same file again" }).click();
    await page.getByRole("button", { name: /Preserve the upload history/ }).click();
    await expect(page.getByText("2 uploads · 3 observations")).toBeVisible();
    await expectNoHorizontalOverflow(page);
  });

  test("answers an explore URL directly and rejects unknown projects", async ({ page }) => {
    await page.goto("/projects/aws-cloud-resume-challenge/explore", { waitUntil: "domcontentloaded" });
    await expect(page.getByRole("heading", { level: 1, name: "How AWS Cloud Resume works" })).toBeVisible();
    await page.getByRole("button", { name: "Free explore" }).click();
    await page.getByRole("button", { name: "Register a visit" }).first().click();
    await expect(page.locator(".sim")).toBeVisible();
    await page.goto("/projects/not-a-project/explore", { waitUntil: "domcontentloaded" });
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(/not-a-project/);
  });

  test("keeps the explore page free of running animations under reduced motion", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/projects/monikey/explore", { waitUntil: "domcontentloaded" });
    await expect(page.getByRole("heading", { level: 1, name: "How MoniKey works" })).toBeVisible();
    await page.getByRole("button", { name: "Start" }).click();
    await page.evaluate(() => (document.activeElement as HTMLElement).blur());
    await page.keyboard.press("ArrowRight");
    await expect(page.getByText("Step 2 of 8")).toBeVisible();
    expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
  });

  test("spreads the new theme from the switch like a drop and cleans up after", async ({ page }) => {
    await settleAnimations(page);
    const glyph = await page.locator(".theme-switch span").boundingBox();
    await page.evaluate(() => {
      const start = document.startViewTransition.bind(document);
      document.startViewTransition = (update) => {
        const root = document.documentElement.style;
        (window as unknown as { dropOrigin: string[] }).dropOrigin = [
          root.getPropertyValue("--theme-x"),
          root.getPropertyValue("--theme-y"),
        ];
        return start(update);
      };
    });
    await page.getByRole("button", { name: /Switch to dark theme/ }).click();
    const origin = await page.evaluate(() => (window as unknown as { dropOrigin?: string[] }).dropOrigin);
    expect(origin).toBeDefined();
    expect(Math.abs(parseFloat(origin![0]) - (glyph!.x + glyph!.width / 2))).toBeLessThan(1);
    expect(Math.abs(parseFloat(origin![1]) - (glyph!.y + glyph!.height / 2))).toBeLessThan(1);

    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await expect(page.locator("html")).not.toHaveClass(/theme-switching/);
    await expect.poll(() => page.evaluate(() => document.documentElement.style.getPropertyValue("--theme-x"))).toBe("");
  });

  test("swaps theme instantly without a view transition under reduced motion", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.reload({ waitUntil: "domcontentloaded" });
    await page.evaluate(() => {
      (window as unknown as { transitions: number }).transitions = 0;
      const start = document.startViewTransition.bind(document);
      document.startViewTransition = (update) => {
        (window as unknown as { transitions: number }).transitions += 1;
        return start(update);
      };
    });
    await page.getByRole("button", { name: /Switch to dark theme/ }).click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    expect(await page.evaluate(() => (window as unknown as { transitions: number }).transitions)).toBe(0);
  });

  test("loads the toolkit logos from the sprite and colours a logo on hover", async ({ page }, testInfo) => {
    test.skip(!testInfo.project.name.startsWith("desktop"), "Pointer hover coverage is desktop only");
    const sprite = page.waitForResponse((response) => response.url().endsWith("/skill-icons.svg"));
    await page.locator("#skills").scrollIntoViewIfNeeded();
    expect((await sprite).status()).toBe(200);

    const terraform = page.getByRole("button", { name: "Terraform — inspect Infrastructure & delivery" });
    const logo = terraform.locator("svg.skill-mark");
    await expect(logo).toBeVisible();
    const resting = await logo.evaluate((node) => getComputedStyle(node).color);
    await terraform.hover();
    await expect.poll(() => logo.evaluate((node) => getComputedStyle(node).color)).not.toBe(resting);
  });

  test("switches theme and persists the choice", async ({ page }) => {
    const themeButton = page.getByRole("button", { name: /Switch to dark theme/ });
    await themeButton.click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await page.reload({ waitUntil: "domcontentloaded" });
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  });

  test("passes the initial page accessibility scan", async ({ page }) => {
    await settleAnimations(page);
    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations).toEqual([]);
  });
});

test.describe("quiet motion", () => {
  test.beforeEach(async ({ page }) => {
    await stubPublicApi(page);
  });

  test("plays the hero entrance once and ends fully visible", async ({ page }) => {
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await settleAnimations(page);

    const hero = await page.locator(".hero > *").evaluateAll((nodes) =>
      nodes.map((node) => {
        const style = getComputedStyle(node);
        return { opacity: style.opacity, transform: style.transform };
      }),
    );
    expect(hero.length).toBeGreaterThanOrEqual(5);
    for (const item of hero) expect(item).toEqual({ opacity: "1", transform: "none" });

    const repeating = await page.evaluate(
      () => document.getAnimations().filter((a) => a.effect?.getComputedTiming().iterations !== 1).length,
    );
    expect(repeating).toBe(0);
  });

  test("centres the monogram stage and lets the reflection run once", async ({ page }) => {
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await settleAnimations(page);

    const monogram = page.locator(".hero .monogram");
    await expect(monogram).toBeVisible();
    await expect(monogram).toHaveAttribute("aria-hidden", "true");
    const sweep = await page.evaluate(() =>
      document.getAnimations().filter((a) => (a as CSSAnimation).animationName?.startsWith("mono-sweep")).length,
    );
    expect(sweep).toBe(0); // finished, nothing left looping

    const centres = await page.evaluate(() =>
      [".monogram", ".hero-name", ".hero-statement", ".hero-actions"].map((selector) => {
        const rect = document.querySelector(`.hero ${selector}`)!.getBoundingClientRect();
        return Math.round(rect.left + rect.width / 2);
      }),
    );
    for (const centre of centres) expect(Math.abs(centre - centres[0])).toBeLessThanOrEqual(2);

    const header = await page.locator(".site-header").boundingBox();
    const art = await monogram.boundingBox();
    expect(art!.y).toBeGreaterThanOrEqual(header!.y + header!.height);
  });

  test("pulls the primary hero action a few pixels toward a fine pointer and springs back", async ({ page }, testInfo) => {
    test.skip(!testInfo.project.name.startsWith("desktop"), "Fine-pointer coverage is desktop only");
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await settleAnimations(page);
    const primary = page.locator(".hero .action-primary");
    const box = await primary.boundingBox();
    if (!box) throw new Error("primary action not rendered");
    const offset = () =>
      page.locator(".hero .magnet-inner").evaluate((node) => {
        const { m41, m42 } = new DOMMatrix(getComputedStyle(node).transform);
        return Math.hypot(m41, m42);
      });

    await page.mouse.move(box.x + box.width + 24, box.y, { steps: 6 });
    await expect.poll(offset).toBeGreaterThan(1);
    expect(await offset()).toBeLessThanOrEqual(4.5);

    await page.mouse.move(4, 4, { steps: 4 });
    await expect.poll(offset).toBe(0);
    await expect(primary).toHaveAttribute("href", "#projects");
  });

  test("keeps the monogram and magnet still with reduced motion", async ({ page }, testInfo) => {
    test.skip(!testInfo.project.name.startsWith("desktop"), "Fine-pointer coverage is desktop only");
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await expect(page.locator(".hero .monogram")).toHaveCSS("animation-name", "none");
    await expect(page.locator(".hero .monogram-sweep")).toHaveCSS("animation-name", "none");
    const box = await page.locator(".hero .action-primary").boundingBox();
    if (!box) throw new Error("primary action not rendered");
    await page.mouse.move(box.x + box.width / 2 + 20, box.y + 4, { steps: 6 });
    await page.waitForTimeout(300);
    await expect(page.locator(".hero .magnet-inner")).toHaveCSS("transform", "none");
  });

  test("reveals sections on scroll and never leaves content hidden", async ({ page }) => {
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await expect(page.locator("html")).toHaveClass(/reveal-on/);
    await expect(page.locator("#experience article").first()).toHaveCSS("opacity", "0");

    // Each marked element must become fully visible once it is brought into view.
    const targets = await page.locator("[data-reveal]").all();
    expect(targets.length).toBeGreaterThanOrEqual(8);
    for (const target of targets) {
      await target.scrollIntoViewIfNeeded();
      await expect(target).toHaveClass(/is-revealed/);
      await expect(target).toHaveCSS("opacity", "1");
      await expect(target).toHaveCSS("transform", "none");
    }
  });

  test("keeps all content visible and static with reduced motion", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/projects/homelab-gitops", { waitUntil: "domcontentloaded" });

    await expect(page.locator("html")).not.toHaveClass(/reveal-on/);
    const state = await page.evaluate(() => {
      const moving = (selector: string) =>
        Array.from(document.querySelectorAll(selector)).filter((node) => {
          const style = getComputedStyle(node);
          return style.opacity !== "1" || style.transform !== "none" || style.animationName !== "none";
        }).length;
      return {
        hero: moving(".case-intro > *"),
        reveal: moving("[data-reveal]"),
        diagrams: document.querySelectorAll(".project-visual img").length,
        running: document.getAnimations().filter((a) => a.playState === "running").length,
      };
    });
    expect(state).toMatchObject({ hero: 0, reveal: 0, running: 0 });
    expect(state.diagrams).toBeGreaterThan(0);
  });

  test("keeps project previews still while actions remain usable", async ({ page }, testInfo) => {
    test.skip(!testInfo.project.name.startsWith("desktop"), "Pointer hover coverage is desktop only");
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await page.locator("#projects").scrollIntoViewIfNeeded();
    await settleAnimations(page);

    const card = page.locator(".project-card").first();
    await expect(card).toHaveCSS("transform", "none");
    await card.hover();
    await expect(card).toHaveCSS("transform", "none");
    await page.mouse.move(2, 2);
    await expect(card).toHaveCSS("transform", "none");

    const button = card.getByRole("link", { name: /Project overview/ });
    await button.focus();
    await page.keyboard.press("Shift+Tab");
    await page.keyboard.press("Tab");
    await expect(button).toBeFocused();
    await expect(card).toHaveCSS("transform", "none");

    await card.hover();
    await button.click();
    await expect(page).toHaveURL(/\/projects\//);
  });

  test("does not move project cards under reduced motion", async ({ page }, testInfo) => {
    test.skip(!testInfo.project.name.startsWith("desktop"), "Pointer hover coverage is desktop only");
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/", { waitUntil: "domcontentloaded" });
    const card = page.locator(".project-card").first();
    await card.scrollIntoViewIfNeeded();
    await card.hover();
    await expect(card).toHaveCSS("transform", "none");
  });

  test("has no resume section and offers the PDF from the hero and contact only", async ({ page }) => {
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await expect(page.locator("#resume")).toHaveCount(0);

    const downloads = page.locator('a[href="./resume.pdf"]');
    await expect(downloads.first()).toHaveAttribute("download", "Jerome-Ibon-Resume.pdf");
    await expect(page.locator(".site-header").locator('a[href="./resume.pdf"]')).toHaveCount(0);
    await expect(page.locator(".hero").locator('a[href="./resume.pdf"]')).toHaveCount(1);
    await expect(page.locator("#contact").locator('a[href="./resume.pdf"]')).toHaveCount(1);
  });

  test("redirects the removed #resume anchor to Contact", async ({ page }) => {
    await page.goto("/#resume", { waitUntil: "domcontentloaded" });
    await expect(page).toHaveURL(/\/#contact$/);
  });

  test("redirects the removed #about anchor to the top of the page", async ({ page }) => {
    await page.goto("/#about", { waitUntil: "domcontentloaded" });
    await expect(page).toHaveURL(/\/#top$/);
    expect(await page.evaluate(() => window.scrollY)).toBeLessThan(40);
  });
});

test.describe("mobile portfolio interactions", () => {
  test.beforeEach(async ({ page }, testInfo) => {
    test.skip(!testInfo.project.name.includes("mobile") && !testInfo.tags.includes("@visitor-privacy"), "Mobile project coverage only");
    await stubPublicApi(page);
    await page.goto("/", { waitUntil: "domcontentloaded" });
  });

  test("supports navigation, static skills, contact, and no page overflow", async ({ page }) => {
    const menu = page.getByRole("button", { name: "Menu" });
    await menu.click();
    await expect(page.getByRole("navigation", { name: "Primary navigation" })).toBeVisible();
    const navAxe = await new AxeBuilder({ page }).include("#primary-nav").analyze();
    expect(navAxe.violations).toEqual([]);

    await page.getByRole("link", { name: "Toolkit", exact: true }).click();
    await expect(page.locator(".skill-group")).toHaveCount(6);
    await expect(page.locator(".skill-group").first()).toBeVisible();
    await page.locator("#contact").scrollIntoViewIfNeeded();
    await expect(page.getByRole("link", { name: "Email jeysibn@gmail.com" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Send email" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Copy email" })).toBeVisible();
    await expectNoHorizontalOverflow(page);
  });

  test("keeps legacy project links working and handles invalid ones", async ({ page }) => {
    await page.goto("/?project=monikey", { waitUntil: "domcontentloaded" });
    await expect(page).toHaveURL(/\/projects\/monikey$/);
    await expect(page.getByRole("heading", { level: 1, name: "MoniKey" })).toBeVisible();
    await expect(page.locator(".case-shot img").first()).toHaveAttribute("alt", /fictional/);
    await expectNoHorizontalOverflow(page);

    await page.goto("/?project=cloud-portfolio", { waitUntil: "domcontentloaded" });
    await expect(page).toHaveURL(/\/projects\/aws-cloud-resume-challenge$/);
    await page.reload({ waitUntil: "domcontentloaded" });
    await expect(page.getByRole("heading", { level: 1, name: "AWS Cloud Resume Challenge" })).toBeVisible();

    await page.goto("/projects/not-a-project", { waitUntil: "domcontentloaded" });
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(/not-a-project/);
    await expect(page).toHaveTitle(/Project not found/);

    await page.goto("/?project=not-a-project", { waitUntil: "domcontentloaded" });
    await expect(page.getByRole("heading", { name: "Jerome Christian Ibon" })).toBeVisible();
    await expectNoHorizontalOverflow(page);
  });

  test("asks on the first visit with Allow selected and remembers a decline", { tag: "@visitor-privacy" }, async ({ page }) => {
    const counter = page.locator(".site-footer .visitor-counter");
    const privacy = page.getByRole("dialog", { name: "Visitor privacy" });
    await expect(privacy).toBeVisible();
    await expect(privacy.getByRole("radio", { name: "Allow" })).toBeChecked();
    await expect(privacy.getByText(/Allow this portfolio to count/)).toHaveCSS("text-transform", "none");
    const retention = privacy.getByText(/90 days after your last recorded visit/);
    await expect(retention).toBeHidden();
    await privacy.getByText("What we store", { exact: true }).click();
    await expect(retention).toBeVisible();
    await expectNoHorizontalOverflow(page);
    await expect.poll(() => publicApiStubs.get(page)?.methods).toEqual(["GET"]);
    expect((await new AxeBuilder({ page }).include(".visitor-privacy-dialog").analyze()).violations).toEqual([]);
    await privacy.getByRole("radio", { name: "Keep off" }).check();
    await privacy.getByRole("button", { name: "Save choice" }).click();
    await expect(counter.getByRole("status")).toHaveText("42 recorded visits");
    await page.reload({ waitUntil: "domcontentloaded" });
    await expect(counter.getByRole("status")).toHaveText("42 recorded visits");
    await expect(privacy).toBeHidden();
    await expect.poll(() => publicApiStubs.get(page)?.methods).toEqual(["GET", "GET"]);
  });

  test("keeps the footer counter readable and contained at representative widths", async ({ page }, testInfo) => {
    test.skip(!testInfo.project.name.includes("mobile"), "Viewport sweep runs in one browser project");
    for (const width of [320, 390, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 844 });
      const counter = page.locator(".visitor-counter");
      await expect(counter).toBeVisible();
      await counter.scrollIntoViewIfNeeded();
      await expect(counter).toBeInViewport();
      await expect(counter.getByRole("status")).toBeVisible();
      await expectNoHorizontalOverflow(page);
      await expect(page.locator(".site-footer .visitor-counter")).toHaveCount(1);
    }
  });

  test("registers after saving Allow and reuses a stable UUID", { tag: "@visitor-privacy" }, async ({ page }) => {
    await page.getByRole("button", { name: "Save choice" }).click();
    await expect.poll(() => page.evaluate(() => localStorage.getItem("jeysibn.visitor-id.v1"))).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i,
    );
    const visitorId = await page.evaluate(() => localStorage.getItem("jeysibn.visitor-id.v1"));
    expect(visitorId).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i);
    await expect.poll(() => publicApiStubs.get(page)?.methods).toEqual(["GET", "POST"]);
    await page.reload({ waitUntil: "domcontentloaded" });
    await expect.poll(() => publicApiStubs.get(page)?.methods).toEqual(["GET", "POST", "GET", "POST"]);
    expect(await page.evaluate(() => localStorage.getItem("jeysibn.visitor-id.v1"))).toBe(visitorId);
    await page.getByRole("button", { name: "Visitor privacy settings" }).click();
    await page.getByRole("radio", { name: "Keep off" }).check();
    await page.getByRole("button", { name: "Save choice" }).click();
    await page.reload({ waitUntil: "domcontentloaded" });
    await expect(page.locator(".visitor-counter").getByRole("status")).toHaveText("42 recorded visits");
    await expect.poll(() => publicApiStubs.get(page)?.methods).toEqual(["GET", "POST", "GET", "POST", "GET"]);
    expect(await page.evaluate(() => localStorage.getItem("jeysibn.visitor-id.v1"))).toBeNull();
  });

  test("keeps the GET count visible when registration fails", { tag: "@visitor-privacy" }, async ({ page }) => {
    const stub = publicApiStubs.get(page)!;
    stub.failNextPost = true;
    const counter = page.locator(".visitor-counter");
    await page.getByRole("button", { name: "Save choice" }).click();
    await expect(counter.getByRole("status")).toHaveText("42 recorded visits");
    await expect.poll(() => stub.methods).toEqual(["GET", "POST"]);
    expect((await new AxeBuilder({ page }).include(".visitor-counter").analyze()).violations).toEqual([]);
  });

  test("keeps skills content readable with reduced motion", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.reload({ waitUntil: "domcontentloaded" });
    await expect(page.locator(".skill-group")).toHaveCount(6);
    await expect(page.getByText(/Select any skill/)).toBeVisible();
  });
});

test("NOC workflows share the sample and fit the viewport", async ({ page }) => {
  await stubPublicApi(page);
  await page.goto("/projects/noc-operations-hub/explore");
  await page.getByRole("button", { name: "Free explore" }).click();
  for (const name of ["Log intake", "Error history", "Knowledge & AI", "Shift report", "Daily risk", "Period reports", "Automation"]) {
    await page.getByRole("button", { name, exact: true }).click();
    if (name === "Shift report") await page.getByRole("switch", { name: "Evening report finalized" }).click();
    if (name === "Daily risk") await expect(page.getByText("Provisional", { exact: true })).toBeVisible();
    if (name === "Period reports") await expect(page.getByText("Inconclusive", { exact: true })).toBeVisible();
    await expectNoHorizontalOverflow(page);
  }
  await expect(page.getByText("0 jobs", { exact: true })).toBeVisible();
});

test("NOC case study loads three full-size application screenshots", async ({ page }) => {
  await stubPublicApi(page);
  await page.goto("/projects/noc-operations-hub");
  const links = page.getByRole("link", { name: /Open full-size screenshot/ });
  await expect(links).toHaveCount(3);
  for (const link of await links.all()) {
    await link.scrollIntoViewIfNeeded();
    const image = link.locator("img");
    await expect(image).toHaveJSProperty("naturalWidth", 1280);
    await expect(link).toHaveAttribute("href", (await image.getAttribute("src"))!);
  }
  await expectNoHorizontalOverflow(page);
});
