const { test, expect } = require("@playwright/test");

const key = "taskflow.board.v1";
const empty = { todo: [], "in-progress": [], done: [] };
const original = JSON.stringify({
  ...empty,
  todo: [{ title: "Obecne", lang: "pl", priority: "low", dueDate: "2028-03-01" }],
  done: [{ title: "Ukryte", lang: "pl", priority: "medium" }]
});
const today = { title: "<b>Łódź</b>", lang: "pl", priority: "high", dueDate: "2028-03-01" };
const backup = {
  format: "taskflow",
  version: 1,
  board: {
    todo: [today, { title: "Review", lang: "en", priority: "low" }, today],
    "in-progress": [{ ...today, dueDate: "2028-02-29" }],
    done: [today]
  }
};

test.use({ timezoneId: "Europe/Warsaw" });
test.beforeEach(async ({ page }) => {
  // Already March 1 in Warsaw, still February 29 in UTC.
  await page.clock.setFixedTime(new Date("2028-02-29T23:15:00Z"));
  await page.goto("/");
  await page.evaluate(([key, raw]) => localStorage.setItem(key, raw), [key, original]);
  await page.reload();
  await page.getByRole("searchbox").fill("obec");
  await page.locator("#priority-filter").selectOption("low");
  await page.locator("#due-filter").selectOption("today");
});

async function choose(page, data = backup) {
  const chooser = page.waitForEvent("filechooser");
  await page.getByRole("button", { name: "Importuj JSON" }).press("Enter");
  await (await chooser).setFiles({
    name: "kopia.json", mimeType: "application/json",
    buffer: Buffer.from(typeof data === "string" ? data : JSON.stringify(data))
  });
}

function saved(page) {
  return page.evaluate(key => localStorage.getItem(key), key);
}

async function expectUnchanged(page) {
  expect(await saved(page)).toBe(original);
  await expect(page.locator("main li > span")).toHaveText(["Obecne", "Ukryte"]);
  await expect(page.locator("main li:visible > span")).toHaveText(["Obecne"]);
  await expect(page.locator("#search-title")).toHaveValue("obec");
  await expect(page.locator("#priority-filter")).toHaveValue("low");
  await expect(page.locator("#due-filter")).toHaveValue("today");
}

test("keyboard confirmation restores every card in order and recomputes local labels", async ({ page }) => {
  await choose(page);
  await expect(page.locator("#import-message")).toHaveText("Liczba zadań w kopii: 5");
  await expect(page.locator("#import-warning")).toContainText("zastąpi całą tablicę");
  await expectUnchanged(page);
  await expect(page.locator("#cancel-import")).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.locator("#confirm-import")).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("#import-status")).toContainText("Przywrócono");
  await expect(page.locator("#import-board")).toBeFocused();
  for (const id of ["search-title", "priority-filter", "due-filter"]) {
    await expect(page.locator("#" + id)).toHaveValue("");
  }
  expect(JSON.parse(await saved(page))).toEqual(backup.board);

  async function expectRestored() {
    await expect(page.locator("#todo-list li:visible > span")).toHaveText([today.title, "Review", today.title]);
    await expect(page.locator("main li b")).toHaveCount(0);
    await expect(page.locator("#todo-list .due-status:visible")).toHaveText(["Dzisiaj", "Dzisiaj"]);
    await expect(page.locator("#in-progress-list .due-status")).toHaveText("Po terminie");
    await expect(page.locator("#done-list .due-status")).toBeHidden();
    await expect(page.locator("main li:visible")).toHaveCount(5);
  }
  await expectRestored();
  await page.reload();
  await expectRestored();
});

test("Escape and Anuluj keep filters and allow reselecting the same backup", async ({ page }) => {
  for (const key of ["Escape", "Enter"]) {
    await choose(page);
    await expect(page.locator("#confirm-import")).toBeVisible();
    await expect(page.locator("#cancel-import")).toBeFocused();
    await page.keyboard.press(key);
    await expect(page.locator("#import-board")).toBeFocused();
    await expect(page.locator("#import-file")).toHaveValue("");
    await expectUnchanged(page);
  }
});

test("rejects malformed, unsupported and partially invalid backups before confirmation", async ({ page }) => {
  const invalidCard = card => ({ ...backup, board: { ...backup.board, done: [card] } });
  for (const [data, error] of [
    ["{", "odczytać pliku"],
    [{ ...backup, format: "other" }, "Nieobsługiwany"],
    [{ ...backup, version: 2 }, "Nieobsługiwany"],
    [{ ...backup, board: { todo: [], done: [] } }, "kolumny"],
    [{ ...backup, board: { ...empty, extra: [] } }, "kolumny"],
    [invalidCard(null), "zadania"],
    [invalidCard({ ...today, title: " " }), "zadania"],
    [invalidCard({ ...today, lang: "xx" }), "zadania"],
    [invalidCard({ ...today, priority: undefined }), "zadania"],
    [invalidCard({ ...today, priority: "urgent" }), "zadania"],
    [invalidCard({ ...today, dueDate: "2027-02-29" }), "zadania"]
  ]) {
    await choose(page, data);
    await expect(page.locator("#import-error")).toContainText(error);
    await expect(page.locator("#confirm-import")).toBeHidden();
    await page.getByRole("button", { name: "Zamknij", exact: true }).click();
    await expect(page.locator("#import-board")).toBeFocused();
    await expectUnchanged(page);
  }
});

test("even an empty backup requires confirmation on a narrow screen", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await choose(page, { ...backup, board: empty });
  await expect(page.locator("#import-message")).toContainText("0 zadań");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await expectUnchanged(page);
  await page.getByRole("button", { name: "Zastąp tablicę" }).click();
  await expect(page.locator("main li")).toHaveCount(0);
  expect(JSON.parse(await saved(page))).toEqual(empty);
  await page.reload();
  await expect(page.locator("main li")).toHaveCount(0);
});

for (const failure of ["quota exceeded", "blocked storage"]) {
  test("a failed restore preserves the board and save with " + failure, async ({ page }) => {
    await choose(page);
    await page.evaluate(failure => {
      if (failure === "quota exceeded") {
        Storage.prototype.setItem = () => { throw new DOMException("Full", "QuotaExceededError"); };
      } else {
        window.originalStorage = Object.getOwnPropertyDescriptor(window, "localStorage");
        Object.defineProperty(window, "localStorage", {
          configurable: true,
          get() { throw new DOMException("Blocked", "SecurityError"); }
        });
      }
    }, failure);
    await page.locator("#confirm-import").click();
    await expect(page.locator("#import-error")).toContainText("Tablica pozostała bez zmian");
    await expect(page.locator("#confirm-import")).toBeHidden();
    if (failure === "blocked storage") {
      await page.evaluate(() => Object.defineProperty(window, "localStorage", window.originalStorage));
    }
    await expectUnchanged(page);
  });
}
