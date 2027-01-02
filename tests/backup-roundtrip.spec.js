const { test: base, expect } = require("@playwright/test");
const { readFile, writeFile } = require("node:fs/promises");

const key = "taskflow.board.v1";
const empty = { todo: [], "in-progress": [], done: [] };
const board = {
  todo: [
    { title: "Przegląd", lang: "pl", priority: "high", dueDate: "2028-02-29" },
    { title: "Review", lang: "en", priority: "medium" },
    { title: "Przegląd", lang: "pl", priority: "low", dueDate: "2028-03-01" }
  ],
  "in-progress": [{ title: "Draft", lang: "en", priority: "low", dueDate: "2028-03-01" }],
  done: [{ title: "Plan", lang: "pl", priority: "medium", dueDate: "2028-02-28" }]
};

// Playwright's page fixture is the source. A second context has its own localStorage.
const test = base.extend({
  destination: async ({ browser, baseURL }, use) => {
    const context = await browser.newContext({ baseURL, timezoneId: "Europe/Warsaw" });
    try {
      await use(await context.newPage());
    } finally {
      await context.close();
    }
  }
});

test.use({ timezoneId: "America/New_York" });
test.beforeEach(async ({ page, destination }) => {
  // At this instant it is February 29 in New York and March 1 in Warsaw.
  for (const profile of [page, destination]) {
    await profile.clock.setFixedTime(new Date("2028-02-29T23:15:00Z"));
    await profile.goto("/");
  }
});

async function seed(page, data) {
  await page.evaluate(([key, data]) => localStorage.setItem(key, JSON.stringify(data)), [key, data]);
  await page.reload();
}

async function expectBoard(page, expected) {
  const saved = await page.evaluate(key => JSON.parse(localStorage.getItem(key)), key);
  expect(saved).toEqual(expected);
  for (const [column, tasks] of Object.entries(expected)) {
    const cards = page.locator(`#${column}-list li`);
    await expect(cards).toHaveCount(tasks.length);
    const rendered = await cards.evaluateAll(items => items.map(card => ({
      title: card.querySelector("span").textContent,
      lang: card.lang,
      priority: card.dataset.priority,
      dueDate: card.querySelector("time").dateTime || undefined
    })));
    expect(rendered).toEqual(tasks);
  }
}

async function exportBackup(page, testInfo) {
  const pending = page.waitForEvent("download");
  await page.getByRole("button", { name: "Eksportuj JSON" }).click();
  const download = await pending;
  const path = testInfo.outputPath(download.suggestedFilename());
  await download.saveAs(path);
  return path;
}

async function chooseBackup(page, path) {
  const pending = page.waitForEvent("filechooser");
  await page.getByRole("button", { name: "Importuj JSON" }).click();
  await (await pending).setFiles(path);
}

async function confirmAndReload(page) {
  await page.getByRole("button", { name: "Zastąp tablicę" }).click();
  await expect(page.locator("#import-status")).toContainText("Przywrócono");
  await page.reload();
}

test("a filtered export restores every card in a fresh profile with local due labels", async ({ page, destination }, testInfo) => {
  await seed(page, board);
  await page.getByRole("searchbox").fill("przegląd");
  await page.locator("#priority-filter").selectOption("high");
  await page.locator("#due-filter").selectOption("today");
  await expect(page.locator("#search-status")).toHaveText("1 z 5");
  await expect(page.locator("main li:visible .due-status")).toHaveText("Dzisiaj");

  const path = await exportBackup(page, testInfo);
  expect(await destination.evaluate(key => localStorage.getItem(key), key)).toBeNull();
  await chooseBackup(destination, path);
  await confirmAndReload(destination);
  await expectBoard(destination, board);
  await expect(destination.locator("main li:visible")).toHaveCount(5);
  await expect(destination.locator("#todo-list time").first()).toHaveText("29.02.2028");
  await expect(destination.locator("#todo-list .due-status:visible")).toHaveText(["Po terminie", "Dzisiaj"]);
  await expect(destination.locator("#in-progress-list .due-status")).toHaveText("Dzisiaj");
  await expect(destination.locator("#done-list .due-status")).toBeHidden();

  await expectBoard(page, board);
  await expect(page.getByRole("searchbox")).toHaveValue("przegląd");
  await expect(page.locator("#priority-filter")).toHaveValue("high");
  await expect(page.locator("#due-filter")).toHaveValue("today");
  await expect(page.locator("#search-status")).toHaveText("1 z 5");
  await expect(page.locator("main li:visible .due-status")).toHaveText("Dzisiaj");
});

test("an empty export replaces a populated board and stays empty after reload", async ({ page, destination }, testInfo) => {
  await seed(page, empty);
  await seed(destination, board);
  await expectBoard(destination, board);
  const path = await exportBackup(page, testInfo);
  await chooseBackup(destination, path);
  await expect(destination.locator("#import-message")).toContainText("0 zadań");
  await confirmAndReload(destination);
  await expectBoard(destination, empty);
  await expectBoard(page, empty);
});

test("a damaged last card leaves the destination intact after reload", async ({ page, destination }, testInfo) => {
  await seed(page, board);
  const previous = { ...empty, todo: [{ title: "Zachowaj", lang: "pl", priority: "low" }] };
  await seed(destination, previous);
  const path = await exportBackup(page, testInfo);
  const backup = JSON.parse(await readFile(path, "utf8"));
  backup.board.done[0].dueDate = "2028-02-30";
  await writeFile(path, JSON.stringify(backup));

  await chooseBackup(destination, path);
  await expect(destination.locator("#import-error")).toContainText("nieprawidłowe");
  await expect(destination.locator("#confirm-import")).toBeHidden();
  await destination.keyboard.press("Escape");
  await expectBoard(destination, previous);
  await destination.reload();
  await expectBoard(destination, previous);
  await expectBoard(page, board);
});
