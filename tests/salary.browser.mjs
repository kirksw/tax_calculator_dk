import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { chromium } from "playwright";
import { createServer } from "vite";

let server, browser, url;
before(async () => {
    server = await createServer({ server: { host: "127.0.0.1", port: 0 } });
    await server.listen();
    url = server.resolvedUrls.local[0];
    const executablePath = process.env.CHROMIUM_EXECUTABLE_PATH;
    browser = await chromium.launch({ executablePath });
});
after(async () => {
    try {
        await browser?.close();
    } finally {
        await server?.close();
    }
});

const legacyMonthlyTax = { 2022: 28987, 2023: 28560, 2024: 28245, 2025: 27924 };
for (const year of ["2022", "2023", "2024", "2025", "2026", "2027"]) {
    test(`${year}: clearing salary shows an error; typing zero and restoring salary both recalculate`, async () => {
        const page = await browser.newPage();
        try {
            await page.goto(url);
            await page.getByLabel("Tax year", { exact: true }).selectOption(year);
            const salary = page.locator("#salary");
            const status = page.getByRole("status");
            const valueFor = label => page.locator(".field")
                .filter({ has: page.getByText(label, { exact: true }) }).locator(".value");
            const annual = valueFor("Annual salary");
            const tax = valueFor("Tax");
            await annual.waitFor();
            assert.equal(await annual.textContent(), "840000kr");

            await salary.clear();
            await status.waitFor();
            assert.equal(await status.textContent(), "Enter a monthly salary.");
            assert.equal(await tax.count(), 0);

            await salary.press("0");
            await status.waitFor({ state: "hidden" });
            assert.equal(await salary.inputValue(), "0");
            assert.equal(await annual.textContent(), "0kr");
            assert.equal(await tax.textContent(), "0kr");

            await salary.fill("70000");
            assert.equal(await annual.textContent(), "840000kr");
            if (year in legacyMonthlyTax) {
                assert.equal(await tax.textContent(), `${legacyMonthlyTax[year]}kr`);
            }
        } finally {
            await page.close();
        }
    });
}
