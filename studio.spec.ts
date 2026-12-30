import { test, expect } from "@playwright/test";
test.use({
  channel: "chrome",
  viewport: { width: 1360, height: 850 },
  launchOptions: { args: ["--enable-unsafe-swiftshader"] },
});
test("studio", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") console.log(m.text());
  });
  await page.goto("http://localhost:3150");
  await expect(page.locator("canvas")).toBeVisible();
  await page.screenshot({ path: "/tmp/boos.png" });
  const click = (name: string) =>
    page.getByRole("button", { name, exact: true }).click();
  await expect(page.locator("footer")).toContainText("300");
  await page.getByLabel("Length").fill("24");
  await click("2D Plan");
  await click("Room");
  await page.mouse.click(660, 380);
  await page.mouse.click(810, 460);
  await expect(page.locator(".plan g").last()).toContainText("m²");
  await click("Plat Map");
  await click("3D View");
  await click("Layers");
  await click("House");
  await page.reload();
  await expect(page.locator("canvas")).toBeVisible();
  await expect(page.getByLabel("Length")).toHaveValue("24");
  await click("AI prompt builder");
  await expect(page.locator("textarea")).toHaveValue(/Room/);
  await click("Close");
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: "/tmp/boosm.png" });
  expect(errors).toEqual([]);
});
import { initial } from "./types/land";
import { calc } from "./lib/calc";
test("land calculations and setback cap", () => {
  expect(calc(initial)).toMatchObject({
    area: 300,
    perimeter: 70,
    boos: 0.75,
    blocks: 1569,
    gate: "South",
  });
  expect(calc(initial).foot).toBeCloseTo(120);
  expect(calc({ ...initial, coverage: 95 }).foot).toBe(136);
  expect(calc({ ...initial, price: 100, low: 0, high: 10 })).toMatchObject({
    low: 30000,
    high: 48315,
  });
});
test("view controls and exports", async ({ page }) => {
  await page.goto("http://localhost:3150");
  await page.getByLabel("Camera").selectOption("Aerial");
  await page.getByTitle("Toggle lighting").click();
  await page.getByTitle("Export").click();
  const dl = page.waitForEvent("download");
  await page.getByText("Full 3D Setup Prompt").click();
  const path = await (await dl).path();
  const fs = await import("node:fs");
  expect(fs.readFileSync(path, "utf8")).toContain("Twilight. Camera Aerial");
  await page.getByTitle("Close").click();
  await page.getByText("2D Plan").click();
  await expect(page.getByText("Yard · 5.26 m")).toBeVisible();
  await page.screenshot({ path: "/tmp/boosplan.png", animations: "disabled" });
  await page.getByTitle("English / Soomaali").click();
  await expect(page.getByText("Bedka", { exact: false })).toBeVisible();
});
import { designs, layout, preset } from "./lib/designs";
test("room layouts fill every footprint and preserve totals", () => {
  designs.forEach((_, i) => {
    const p = { ...initial, ...preset(i) };
    const floors = Array.from({ length: p.floors }, (_, level) =>
      layout(p, level),
    );
    floors.forEach((f) =>
      expect(f.reduce((a, r) => a + r.w * r.d, 0)).toBeCloseTo(calc(p).foot),
    );
    p.rooms.forEach((n, j) =>
      expect(floors.flat().filter((r) => r.type === j)).toHaveLength(
        n * (i >= 4 ? p.floors * p.units : 1),
      ),
    );
  });
});
test("choose apartments and edit bedroom count", async ({ page }) => {
  await page.goto("http://localhost:3150");
  await page.getByText("Choose a design").click();
  await page.getByText("Ocean apartments").click();
  await page.getByText("Plan rooms").click();
  await page.getByLabel("Add Bedroom").click();
  await page.getByText("Show my 2D plan").click();
  await expect(page.locator(".plan").getByText("Bedroom")).toHaveCount(6);
  await page.getByLabel("View floor").selectOption("8");
  await page.getByText("AI prompt builder").click();
  await expect(page.locator("textarea")).toHaveValue(/18 in total.*3 Bedroom/);
});
