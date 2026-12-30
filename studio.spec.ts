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
  await expect(page.locator(".plan [data-room]").last()).toContainText("m²");
  await expect(page.getByText("Plat Map")).toHaveCount(0);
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
});
test("view controls and exports", async ({ page }) => {
  await page.goto("http://localhost:3150");
  await page.getByLabel("Camera").click();
  await page.getByRole("option", { name: "Aerial" }).click();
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
    floors.forEach((f, level) =>
      expect(
        floorRooms(p, level, false).reduce((a, r) => a + r.w * r.d, 0),
      ).toBeCloseTo(calc(p).foot * (i === 8 && level >= 5 ? 0.75 : 1)),
    );
    p.rooms.forEach((n, j) =>
      expect(floors.flat().filter((r) => r.type === j)).toHaveLength(
        n * (i >= 4 && i <= 9 ? p.floors * p.units : 1),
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
  await page.getByLabel("View floor").click();
  await page.getByRole("option", { name: "Floor 9" }).click();
  await page.getByText("AI prompt builder").click();
  await expect(page.locator("textarea")).toHaveValue(/18 in total.*3 Bedroom/);
});
test("custom menus and room editing", async ({ page }) => {
  await page.goto("http://localhost:3150");
  await expect(page.locator("header")).not.toContainText("Lot 1750");
  await page.getByLabel("Floors", { exact: true }).click();
  await page.getByRole("option", { name: "3 floors (G+2)" }).click();
  await page.getByLabel("Exterior finish").click();
  await page.getByRole("option", { name: "Slate & oak" }).click();
  await page.getByText("2D Plan").click();
  const room = page.locator(".plan [data-room]").first();
  await room.click();
  await page.getByLabel("Room name").fill("Family lounge");
  await page.getByLabel("Use #ffd9d6").click();
  await page.getByText("Save room").click();
  await expect(room).toHaveAttribute("data-color", "#ffd9d6");
  const b = (await room.boundingBox())!;
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
  await page.mouse.down();
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2 + 55, {
    steps: 6,
  });
  await page.mouse.up();
  expect((await room.boundingBox())!.y).toBeGreaterThan(b.y + 40);
  await page.getByLabel("View floor").click();
  await page.getByRole("option", { name: "Floor 2" }).click();
  await expect(page.getByText("Family lounge")).toHaveCount(0);
  await page.reload();
  await page.getByText("2D Plan").click();
  await page.locator('[data-name="Family lounge"]').click();
  await page.getByText("Delete room").click();
  await expect(page.getByText("Family lounge")).toHaveCount(0);
  await page.getByTitle("Undo").click();
  await expect(page.getByText("Family lounge")).toBeVisible();
  await page.setViewportSize({ width: 375, height: 812 });
  await page.getByText("Room", { exact: true }).click();
  const svg = (await page.locator(".plan").boundingBox())!;
  await page.mouse.click(svg.x + 120, svg.y + 200);
  await page.mouse.click(svg.x + 170, svg.y + 260);
  await page.getByText("Select", { exact: true }).click();
  const hand = page.locator('[data-index="0"]');
  await hand.click();
  await page.getByLabel("Room name").fill("Garden");
  await page.getByText("Save room").click();
  await expect(hand).toContainText("Garden");
  await page.getByText("Erase", { exact: true }).click();
  await hand.click();
  await expect(hand).toHaveCount(0);
});
import { floorRooms, interior } from "./lib/interior";
test("doors connect neighboring rooms within a home", () => {
  const rooms = floorRooms(initial, 0, false);
  const { mesh, canWalk } = interior(rooms, 0);
  const a = rooms[0];
  expect(canWalk(a.x + a.w, a.z + a.d / 2)).toBeTruthy();
  expect(canWalk(a.x + a.w, a.z + 0.4)).toBeFalsy();
  mesh.geometry.dispose();
  mesh.material.dispose();
  const custom = floorRooms(
    {
      ...initial,
      drawings: [{ kind: "Room", a: [1, 1], b: [3, 4], name: "Store" }],
    },
    0,
    false,
  );
  expect(custom.at(-1)?.name).toBe("Store");
});
test("walk through both towers and enter another apartment", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("http://localhost:3150");
  for (const name of ["Dahab Tower", "Cadani Tower 2"]) {
    await page.getByText("Choose a design").click();
    await page.locator(".catalog").getByText(name, { exact: true }).click();
    await expect(page.locator("canvas")).toBeVisible();
    await page.getByText("Walk inside").click();
    await expect(page.locator(".walk canvas")).toBeVisible();
    await page.getByLabel("View floor").click();
    await page
      .getByRole("option", {
        name: name === "Dahab Tower" ? "Floor 25" : "Floor 12",
        exact: true,
      })
      .click();
    await page.getByLabel("Enter room").click();
    await page
      .getByRole("option", { name: "B · Bedroom 2", exact: true })
      .click();
    await expect(page.getByLabel("Enter room")).toContainText("Bedroom 2");
    const marker = page.locator(".walkmap [data-walker]");
    const before = await marker.getAttribute("transform");
    await page.keyboard.down("w");
    await expect(marker).not.toHaveAttribute("transform", before!);
    await page.keyboard.up("w");
    await page.locator(".walkmap rect").first().click();
    await expect(page.getByLabel("Enter room")).toContainText(
      "A · Living room",
    );
  }
  await page.setViewportSize({ width: 375, height: 812 });
  const b = await page.getByLabel("Forward").boundingBox();
  await page.mouse.move(b!.x + 10, b!.y + 10);
  const marker = page.locator(".walkmap [data-walker]"),
    before = await marker.getAttribute("transform");
  await page.mouse.down();
  await expect(marker).not.toHaveAttribute("transform", before!);
  await page.mouse.up();
  expect(errors).toEqual([]);
});
import { balanceRoom } from "./lib/designs";
test("balance both axes without moving an adjacent apartment", () => {
  const p = { ...initial, ...preset(5) };
  const first = layout(p, 0)[0];
  const custom = balanceRoom(p, first.key, 3, 4)!.custom;
  const result = layout({ ...p, custom }, 0);
  expect(result[0].w).toBeCloseTo(3);
  expect(result[0].d).toBeCloseTo(4);
  expect(result.filter((r) => r.unit === 1)).toEqual(
    layout(p, 0).filter((r) => r.unit === 1),
  );
  expect(
    floorRooms({ ...p, custom }, 0, false).reduce((n, r) => n + r.w * r.d, 0),
  ).toBeCloseTo(calc(p).foot);
  expect(
    calc({
      ...p,
      gaps: { North: 0, South: 0, West: 0, East: 0 },
      roads: [],
      coverage: 100,
    }),
  ).toMatchObject({ foot: 300, blocks: 0, walls: [] });
});
test("full plot, custom room dimensions and detailed layers", async ({
  page,
}) => {
  await page.goto("http://localhost:3150");
  const button = (name: string) =>
    page.getByRole("button", { name, exact: true });
  await page.getByText("Choose a design").click();
  await page.getByText("Garden villa").click();
  await button("No streets").click();
  await button("Use full plot").click();
  await expect(page.locator("footer")).toContainText("Footprint300");
  await button("2D Plan").click();
  await expect(page.locator(".plan")).not.toContainText("road");
  await button("Layers").click();
  await page.locator(".object").first().click();
  await page.getByLabel("Room width (m)").fill("6");
  await page.getByLabel("Room depth (m)").fill("5");
  await button("Save room").click();
  await expect(page.locator(".object").first()).toContainText("30 m²");
  await expect(page.locator(".plan [data-room]").first()).toContainText(
    "30 m²",
  );
  await button("Wall").click();
  await page.mouse.click(650, 350);
  await page.mouse.click(760, 350);
  await page.locator(".inspector .object").last().click();
  await page.getByLabel("End south").fill("9");
  await button("Save drawing").click();
  await expect(page.locator("[data-line] line").last()).toHaveAttribute(
    "y2",
    "9",
  );
  await button("Select").click();
  const line = page.locator("[data-line]").first();
  const b = await line.boundingBox();
  await page.mouse.move(b!.x + b!.width / 2, b!.y + b!.height / 2);
  await page.mouse.down();
  await page.mouse.move(b!.x + b!.width / 2, b!.y + b!.height / 2 + 32);
  await page.mouse.up();
  await expect(page.locator("[data-line] line").last()).not.toHaveAttribute(
    "y2",
    "9",
  );
});
test("tower presets, prior plot restoration and custom finishes", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  await page.goto("http://localhost:3150");
  await page.getByText("Choose a design").click();
  await page.getByText("Dahab Tower", { exact: true }).click();
  await expect(page.getByLabel("Length")).toHaveValue("68");
  await expect(page.locator(".towerNote")).toContainText("64000");
  await page.getByText("Choose a design").click();
  await page.getByText("Palm villa", { exact: true }).click();
  await expect(page.getByLabel("Length")).toHaveValue("20");
  await page.getByLabel("Wall material").click();
  await page.getByRole("option", { name: "Face brick" }).click();
  await page.getByLabel("glass color").fill("#115588");
  await page.reload();
  await expect(page.getByLabel("glass color")).toHaveValue("#115588");
  await expect(page.getByLabel("Wall material")).toContainText("Face brick");
  expect(errors).toEqual([]);
});
test("installable shell, portfolio and offline editing", async ({
  page,
  context,
}) => {
  await page.goto("http://localhost:3150");
  await expect(page.getByRole("link", { name: "Yasin Ahmed" })).toHaveAttribute(
    "href",
    "https://yasinahmed.xyz",
  );
  const manifest = await page.evaluate(
    async () =>
      await (
        await fetch(
          document.querySelector<HTMLLinkElement>("link[rel=manifest]")!.href,
        )
      ).json(),
  );
  expect(manifest.display).toBe("standalone");
  expect(manifest.icons.map((i: { sizes: string }) => i.sizes)).toContain(
    "512x512",
  );
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  await page.getByLabel("Length").fill("28");
  await expect(page.locator("footer")).toContainText("420");
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByLabel("Length")).toHaveValue("28");
  await page.getByText("Choose a design").click();
  await expect(page.locator(".catalog img")).toHaveCount(designs.length);
  await page.waitForFunction(() =>
    Array.from(
      document.querySelectorAll<HTMLImageElement>(".catalog img"),
    ).every((i) => i.naturalWidth > 0),
  );
  await page.getByText("Palm villa").click();
  await page.getByText("2D Plan").click();
  await expect(page.locator("[data-room]").first()).toBeVisible();
});

test("plot metrics are read-only and project details remain editable", async ({
  page,
}) => {
  await page.goto("http://localhost:3150");
  await expect(page.locator("footer .metric")).toHaveCount(5);
  await expect(page.locator("footer button")).toHaveCount(0);
  await expect(page.getByText(/Land analysis|Falanqaynta dhulka/i)).toHaveCount(
    0,
  );
  await page.getByText("Plot area", { exact: false }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.getByText("Edit project details").click();
  await page.getByLabel("Lot", { exact: true }).fill("Lot 42");
  await page.getByText("Save project details").click();
  await page.getByText("AI prompt builder").click();
  await expect(page.locator("textarea")).toHaveValue(/Lot 42/);
});
test("Villa Somalia supports editable finishes and upstairs walkthrough", async ({
  page,
}) => {
  await page.goto("http://localhost:3150");
  await page.getByText("Choose a design").click();
  await page.locator(".catalog").getByText("Villa Somalia").click();
  await expect(page.getByLabel("Wall material")).toContainText("Limestone");
  await page.getByLabel("roof color").fill("#456789");
  await page.reload();
  await expect(page.getByLabel("roof color")).toHaveValue("#456789");
  await page.getByText("Walk inside").click();
  await page.getByLabel("View floor").click();
  await page.getByRole("option", { name: "Floor 2", exact: true }).click();
  await expect(page.locator(".walk canvas")).toBeVisible();
});
test("custom floors validate, persist and reach the top apartment", async ({
  page,
}) => {
  await page.goto("http://localhost:3150");
  await page.getByText("Choose a design").click();
  await page.getByText("Ocean apartments").click();
  const floors = page.getByLabel("Floors", { exact: true });
  await floors.click();
  await page.getByRole("option", { name: /Custom/ }).click();
  const count = page.getByLabel(/Total floors/);
  for (const n of ["0", "101", "2.5"]) {
    await count.fill(n);
    await count.press("Enter");
    await expect(count).toBeVisible();
  }
  await count.fill("100");
  await page.getByRole("button", { name: "Apply", exact: true }).click();
  await expect(floors).toContainText("100 floors (G+99)");
  await page.reload();
  await expect(floors).toContainText("100 floors (G+99)");
  await expect(page.locator("canvas")).toBeVisible();
  for (const view of ["2D Plan", "Walk inside"]) {
    await page.getByText(view, { exact: true }).click();
    await page.getByLabel("View floor").click();
    await page.getByRole("option", { name: "Floor 100", exact: true }).click();
    await expect(page.getByLabel("View floor")).toContainText("Floor 100");
  }
  await floors.click();
  await page.getByRole("option", { name: "3 floors (G+2)" }).click();
  await expect(page.getByLabel("View floor")).toContainText("Floor 3");
});
import { doors } from "./lib/spaces";
import { sitePreset } from "./lib/designs";
test("all generated rooms connect through halls to a common landing", () => {
  for (const [i] of designs.entries()) {
    const p = { ...initial, ...preset(i), ...sitePreset(initial, i) };
    for (const level of new Set([0, p.floors - 1])) {
      const rooms = floorRooms(p, level, false);
      const paths = doors(rooms);
      const found = new Set([rooms.find((r) => r.key === "core") ?? rooms[0]]);
      for (const r of found)
        for (const { room, other } of paths) {
          if (room === r) found.add(other);
          if (other === r) found.add(room);
        }
      expect(found.size, designs[i].name).toBe(rooms.length);
      const { mesh, canWalk } = interior(rooms, level);
      for (const { a, b, fixed, axis, room, other } of paths) {
        const t = (a + b) / 2;
        expect(
          canWalk(axis ? fixed : t, axis ? t : fixed),
          room.key + " to " + other.key,
        ).toBeTruthy();
      }
      mesh.geometry.dispose();
      mesh.material.dispose();
    }
  }
});
test("elevator and stairs lead to another landing", async ({ page }) => {
  await page.goto("http://localhost:3150");
  for (const name of ["Stairs", "Elevator"]) {
    if (name === "Elevator") {
      await page.getByText("Choose a design").click();
      await page.getByText("Ocean apartments").click();
    }
    await page.getByText("2D Plan").click();
    await expect(page.locator('[data-space="hall"]').first()).toBeVisible();
    await expect(
      page.locator(".plan").getByText(name, { exact: true }),
    ).toBeVisible();
    await page.getByText("Walk inside").click();
    await page.getByRole("button", { name, exact: true }).click();
    await page.getByLabel("Floor up").click();
    await expect(page.getByLabel("View floor")).toContainText("Floor 2");
    await expect(page.getByLabel("Enter room")).toContainText("Corridor");
    await page.getByLabel("Floor down").click();
    await expect(page.getByLabel("View floor")).toContainText("Ground");
  }
});
test("walk from a private hall into the shared corridor", async ({ page }) => {
  await page.goto("http://localhost:3150");
  await page.getByText("Choose a design").click();
  await page.getByText("Ocean apartments").click();
  await page.getByText("Walk inside").click();
  await page.getByRole("button", { name: "Hall", exact: true }).click();
  await page.keyboard.down("w");
  await expect(page.getByLabel("Enter room")).toContainText("Corridor", {
    timeout: 7500,
  });
  await page.keyboard.up("w");
});
test("independent apartment plans, optional stairs and editing doors from inside", async ({
  page,
}) => {
  await page.goto("http://localhost:3150");
  await page.getByText("Choose a design").click();
  await page.getByText("Ocean apartments").click();
  const choose = async (label: string, name: string) => {
    await page.getByLabel(label, { exact: true }).click();
    await page.getByRole("option", { name, exact: true }).click();
  };
  await page.getByText("Plan rooms").click();
  await choose("Edit layout for", "Apartment B · Floor 1");
  await page.getByLabel("Add Bedroom").click();
  await page.getByLabel("Hall width", { exact: true }).press("ArrowRight");
  await choose("Between floors", "Stairs");
  await page.getByText("Show my 2D plan").click();
  await expect(
    page.locator(".plan").getByText("Bedroom", { exact: true }),
  ).toHaveCount(5);
  await expect(page.locator(".plan").getByText("Stairs")).toBeVisible();
  await choose("View floor", "Floor 2");
  await expect(
    page.locator(".plan").getByText("Bedroom", { exact: true }),
  ).toHaveCount(4);
  await page.getByText("Walk inside").click();
  await page.getByLabel("Edit this room").click();
  await page.getByLabel("Door width", { exact: true }).press("ArrowLeft");
  await page
    .getByLabel("Door position along hall", { exact: true })
    .press("Home");
  await page.getByText("Save room").click();
  await page.getByText("Plan rooms").click();
  await choose("Between floors", "None");
  await page.getByText("Show my 2D plan").click();
  await expect(
    page.locator("[data-space=stairs],[data-space=lift]"),
  ).toHaveCount(0);
  await page.reload();
  const data = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("boos-v1")!),
  );
  expect(data.plans["0-1"].hallWidth).toBeCloseTo(1.4);
  expect(data.custom["1-0-3-0"]).toMatchObject({
    doorWidth: 1.01,
    doorPosition: 0,
  });
  expect(data.access).toBe("none");
});
test("custom door width and position change both wall collision and plan opening", () => {
  const p = { ...initial, ...preset(5) };
  const first = layout(p, 0)[0];
  const rooms = floorRooms(
    { ...p, custom: { [first.key]: { doorWidth: 0.8, doorPosition: 0 } } },
    0,
    false,
  );
  const door = doors(rooms).find((d) => d.room.key === first.key)!;
  expect(door.b - door.a).toBeCloseTo(0.8);
  expect(door.a - first.z).toBeCloseTo(0.1);
  const { mesh, canWalk } = interior(rooms, 0);
  expect(canWalk(door.fixed, (door.a + door.b) / 2)).toBe(true);
  expect(canWalk(door.fixed, first.z + first.d / 2)).toBe(false);
  mesh.geometry.dispose();
  mesh.material.dispose();
});
test("Villa and Dahab have different furnished rooms and scoped overrides", () => {
  const tower = { ...initial, ...preset(8), ...sitePreset(initial, 8) };
  const villa = { ...initial, ...preset(11) };
  expect(floorRooms(tower, 0, false)[0].decor.furniture).toBe("Media lounge");
  expect(floorRooms(villa, 0, false)[0].decor.furniture).toBe("Majlis");
  const p = {
    ...tower,
    interiors: {
      all: { suite: 1 },
      "floor-1": { suite: 8 },
      "unit-1-0": { suite: 11 },
      "1-0-3-0": { wall: "#334455" },
    },
  };
  const rooms = floorRooms(p, 1, false);
  expect(rooms[0].decor).toMatchObject({ wall: "#334455", suite: 11 });
  expect(rooms[1].decor.wall).not.toBe("#334455");
  expect(rooms.find((r) => r.unit === 1)?.decor.suite).toBe(8);
  expect(floorRooms(p, 0, false)[0].decor.suite).toBe(1);
});
test("design furniture and materials in the current room", async ({ page }) => {
  await page.goto("http://localhost:3150");
  await page.getByText("Choose a design").click();
  await page.getByText("Villa Somalia", { exact: true }).click();
  await page.getByText("Walk inside").click();
  const panel = page.getByLabel("Design interior");
  await panel.click();
  const furniture = page.getByLabel("Furniture", { exact: true });
  await expect(furniture).toContainText("Majlis");
  await furniture.click();
  await page.getByRole("option", { name: "Office", exact: true }).click();
  await page.getByLabel("Interior wall", { exact: true }).fill("#667799");
  await page.reload();
  await page.getByText("Walk inside").click();
  await panel.click();
  await expect(furniture).toContainText("Office");
  await expect(page.getByLabel("Interior wall", { exact: true })).toHaveValue(
    "#667799",
  );
  await page.getByText("Reset selection").click();
  await expect(furniture).toContainText("Majlis");
});
