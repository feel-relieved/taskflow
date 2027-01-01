const { expect } = require("@playwright/test");

async function saveFromPosition(page) {
  await page.keyboard.press("Tab");
  await expect(page.getByLabel("Priorytet", { exact: true })).toBeFocused();
  await page.keyboard.press("Tab");
  const date = page.getByLabel("Termin (opcjonalnie)");
  await expect(date).toBeFocused();

  // Browsers can expose separate tab stops for the day, month, year and picker.
  for (let i = 0; i < 5; i++) {
    await page.keyboard.press("Tab");
    if (!await date.evaluate(input => input === document.activeElement)) break;
  }
  await expect(page.getByRole("button", { name: "Anuluj" })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "Zapisz zmiany" })).toBeFocused();
  await page.keyboard.press("Enter");
}

module.exports = { saveFromPosition };
