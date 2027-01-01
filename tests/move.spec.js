const { test, expect } = require("@playwright/test");

test("move the last card, reload, then move it back using the keyboard", async ({ page }) => {
  await page.goto("/");
  const active = page.locator("#in-progress-list li");
  const done = page.locator("#done-list li");
  const column = page.getByLabel("Kolumna", { exact: true });
  const title = await active.locator("span").textContent();

  await active.locator(".edit-task").click();
  await expect(column).toHaveValue("in-progress-list");
  await column.selectOption({ label: "Gotowe" });
  await page.getByRole("button", { name: "Zapisz zmiany" }).click();
  await expect(active).toHaveCount(0);
  await expect(done).toHaveCount(3);
  await expect(done.first().locator("span")).toHaveText(title);
  await expect(done.first().locator(".edit-task")).toBeFocused();

  await page.reload();
  await expect(active).toHaveCount(0);
  await expect(done.first().locator("span")).toHaveText(title);
  await done.first().locator(".edit-task").press("Enter");
  await expect(column).toHaveValue("done-list");
  await page.keyboard.press("Tab");
  await expect(column).toBeFocused();
  await column.press("ArrowUp");
  await expect(column).toHaveValue("in-progress-list");
  await page.keyboard.press("Tab");
  const position = page.getByLabel("Pozycja");
  await expect(position).toBeFocused();
  await expect(position.locator("option")).toHaveText(["1 z 1"]);
  await page.keyboard.press("Tab");
  await expect(page.getByLabel("Priorytet", { exact: true })).toBeFocused();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Enter");
  await expect(active.locator("span")).toHaveText(title);
  await expect(done).toHaveCount(2);
});

test("only the chosen duplicate moves and its new title survives reload", async ({ page }) => {
  await page.goto("/");
  const input = page.locator("#task-title");
  const column = page.locator("#task-column");
  for (let i = 0; i < 2; i++) {
    await page.locator("#open-task").click();
    await expect(column).toBeHidden();
    await expect(page.locator("#task-position")).toBeHidden();
    await input.fill("Zakupy");
    await input.press("Enter");
  }
  const duplicates = page.getByRole("button", { name: "Edytuj zadanie „Zakupy”" });
  await duplicates.nth(1).click();
  await input.fill("Zakupy na jutro");
  await column.selectOption({ label: "W trakcie" });
  await input.press("Enter");
  await expect(duplicates).toHaveCount(1);
  await page.reload();
  await expect(page.locator("#todo-list li span").first()).toHaveText("Zakupy");
  await expect(page.locator("#in-progress-list li span").first()).toHaveText("Zakupy na jutro");
  await expect(page.locator("main li")).toHaveCount(7);
});

test("cancelling or submitting an empty title never moves the card", async ({ page }) => {
  await page.goto("/");
  const edit = page.locator("#done-list .edit-task").last();
  const original = await page.locator("main li span").allTextContents();
  for (const cancel of ["Escape", "Anuluj"]) {
    await edit.click();
    await expect(page.locator("#task-column")).toHaveValue("done-list");
    await page.locator("#task-column").selectOption({ label: "Do zrobienia" });
    await page.locator("#task-title").fill("   ");
    await page.locator("#task-title").press("Enter");
    await expect(page.locator("#title-error")).toBeVisible();
    if (cancel === "Escape") await page.keyboard.press("Escape");
    else await page.locator("#cancel-task").click();
    await expect(page.locator("main li span")).toHaveText(original);
    await expect(edit).toBeFocused();
  }
});
