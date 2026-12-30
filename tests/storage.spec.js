const { test, expect } = require("@playwright/test");

const key = "taskflow.board.v1";

async function submitTitle(page, title) {
  const field = page.locator("#task-title");
  await field.fill(title);
  await field.press("Enter");
}

async function addTask(page, title) {
  await page.locator("#open-task").click();
  await submitTitle(page, title);
}

async function readSave(page) {
  return page.evaluate((key) => localStorage.getItem(key), key);
}

test("duplicate cards stay independent and restored titles are plain text", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("main li")).toHaveCount(5);
  await addTask(page, "Zakupy");
  await addTask(page, "Zakupy");
  await page.reload();

  const cards = page.locator("#todo-list li");
  await expect(cards).toHaveCount(4);
  await cards.nth(1).locator(".edit-task").click();
  await submitTitle(page, "<b>Chleb</b>");
  await page.reload();
  await expect(cards.first().locator("span")).toHaveText("Zakupy");
  await expect(cards.nth(1).locator("span")).toHaveText("<b>Chleb</b>");
  await expect(cards.locator("b")).toHaveCount(0);
  await cards.first().locator(".delete-task").click();
  await page.locator("#confirm-delete").click();
  await page.reload();
  await expect(cards).toHaveCount(3);
  await expect(cards.first().locator("span")).toHaveText("<b>Chleb</b>");
  await expect(page.locator("#in-progress-list li")).toHaveCount(1);
  await expect(page.locator("#done-list li")).toHaveCount(2);
});

test("clearing all columns does not bring back the sample cards", async ({ page }) => {
  await page.goto("/");
  for (let i = 0; i < 5; i++) {
    await page.locator(".delete-task").first().click();
    await page.locator("#confirm-delete").click();
  }
  await page.reload();
  await expect(page.locator("main li")).toHaveCount(0);
  await addTask(page, "Nowy początek");
  await page.reload();
  await expect(page.locator("main li span")).toHaveText(["Nowy początek"]);
});

test("invalid submissions and cancellation leave the saved board intact", async ({ page }) => {
  await page.goto("/");
  await addTask(page, "Zadanie");
  const saved = await readSave(page);
  expect(saved).not.toBeNull();
  await page.locator(".edit-task").first().click();
  await submitTitle(page, "  ");
  await expect(page.locator("#title-error")).toBeVisible();
  await page.keyboard.press("Escape");
  await page.locator(".delete-task").first().click();
  await page.locator("#cancel-delete").click();
  expect(await readSave(page)).toBe(saved);
});

for (const invalid of ["{", '{"todo":[],"in-progress":[],"done":[null]}']) {
  test("invalid save stays intact until explicitly replaced: " + invalid, async ({ page }) => {
    await page.goto("/");
    await page.evaluate(([key, value]) => localStorage.setItem(key, value), [key, invalid]);
    await page.reload();
    await expect(page.locator("#storage-warning")).toBeVisible();
    await expect(page.locator("main li")).toHaveCount(5);
    await addTask(page, "Odzyskane");
    expect(await readSave(page)).toBe(invalid);
    await page.locator("#replace-save").click();
    await page.reload();
    await expect(page.locator("#storage-warning")).toBeHidden();
    await expect(page.locator("main li")).toHaveCount(6);
  });
}

test("the board remains usable when the browser blocks storage", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", {
      get() { throw new DOMException("Blocked", "SecurityError"); }
    });
  });
  await page.goto("/");
  await expect(page.locator("#storage-warning")).toBeVisible();
  await expect(page.locator("#replace-save")).toBeHidden();
  await addTask(page, "Bez zapisu");
  await expect(page.locator("main li")).toHaveCount(6);
});

test("a failed write shows a warning until a change saves successfully", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => {
    const original = Storage.prototype.setItem;
    Storage.prototype.setItem = () => {
      Storage.prototype.setItem = original;
      throw new DOMException("Full", "QuotaExceededError");
    };
  });
  await addTask(page, "Pierwsze");
  await expect(page.locator("#storage-warning")).toBeVisible();
  expect(await readSave(page)).toBeNull();
  await addTask(page, "Drugie");
  await expect(page.locator("#storage-warning")).toBeHidden();
  await page.reload();
  await expect(page.locator("main li")).toHaveCount(7);
});
