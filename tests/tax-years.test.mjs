import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, test } from "node:test";
import { fileURLToPath } from "node:url";

// Compile only the calculator modules with the existing TypeScript dependency.
const compiled = mkdtempSync(join(tmpdir(), "dk-tax-test-"));
const require = createRequire(import.meta.url);
after(() => rmSync(compiled, { recursive: true, force: true }));
execFileSync(process.execPath, [require.resolve("typescript/bin/tsc"), "--outDir", compiled,
    "--target", "es2021", "--module", "commonjs", "--skipLibCheck",
    "src/lib/LegacyTaxYears.ts", "src/lib/ModernTaxCalculator.ts"], {
    cwd: fileURLToPath(new URL("../", import.meta.url)), stdio: "inherit",
});
const { TaxCalculator } = require(join(compiled, "Calculator.js"));
const { defaultTaxYear, getLegacyRule, legacyMunicipalities } = require(join(compiled, "LegacyTaxYears.js"));
const { estimateModernTax } = require(join(compiled, "ModernTaxCalculator.js"));
const { getLocalRates, modernTaxYears, indexedAmounts, localRates } = require(join(compiled, "TaxYearData.js"));

const near = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-7, `${actual} != ${expected}`);
const calculate = (input = {}) => estimateModernTax({
    year: "2026", monthlySalary: 70000, municipality: "Copenhagen", employerPensionPct: 0,
    churchTax: false, expatTax: false, ...input,
});
function estimate(input) {
    const result = calculate(input);
    assert.ok(result.estimate, result.error);
    return result.estimate;
}
const monthlyForPersonalIncome = amount => amount / 0.92 / 12;

test("legacy year routing and default tax totals are unchanged", () => {
    assert.equal(defaultTaxYear, "2025");
    for (const [year, total] of Object.entries({
        2022: 347842.519292, 2023: 342718.780276, 2024: 338940.390276, 2025: 335087.059388,
    })) {
        near(new TaxCalculator(70000, legacyMunicipalities.Cheap, getLegacyRule(year), 0, false, false).total_tax, total);
    }
    assert.deepEqual(modernTaxYears, ["2027", "2026"]);
    assert.equal(getLegacyRule("2027"), undefined);
});

const examples = {
    2026: { thresholds: [641200, 777900, 2592700], person: 54100, employmentMax: 63300,
        jobStart: 235200, jobMax: 3100, pensionCap: 10536, expatMinimum: 65400,
        lowGross: { noChurch65k: "5279.35", church65k: "5258.65" },
        at70k: 321177.24, at900k: 348197.14, at300k: 1877630.14 },
    2027: { thresholds: [659900, 800500, 2668200], person: 55700, employmentMax: 65200,
        jobStart: 242100, jobMax: 3200, pensionCap: 10836, expatMinimum: 67300,
        lowGross: { noChurch65k: "5200.00", church65k: "5200.00" },
        at70k: 318711.74, at900k: 344065.44, at300k: 1869694.64 },
};

for (const [year, fixture] of Object.entries(examples)) {
    test(`${year}: annual post-AM bracket boundaries and stacking`, () => {
        const fields = ["mellemskat", "topskat", "toptopskat"];
        const tiers = x => fields.reduce((sum, field) => sum + x[field], 0);
        for (const [i, threshold] of fixture.thresholds.entries()) {
            const at = delta => estimate({ year, monthlySalary: monthlyForPersonalIncome(threshold + delta) });
            near(at(-1)[fields[i]], 0);
            near(at(0)[fields[i]], 0);
            near(at(1)[fields[i]], i === 2 ? 0.05 : 0.075);
            near(tiers(at(1)) - tiers(at(0)), [0.075, 0.15, 0.20][i]);
        }
        const high = estimate({ year, monthlySalary: 300000, churchTax: true });
        near(high.total_tax, fixture.at300k);
        near(high.net_salary, 3600000 - fixture.at300k);
        near(high.tax_pct, fixture.at300k / 3600000);
    });

    test(`${year}: allowance, employment cap and job deduction thresholds`, () => {
        const at = annual => estimate({ year, monthlySalary: annual / 12, churchTax: true });
        near(at(fixture.person / .92).bundskat, 0);
        near(at(100000).bfradrag, 12750);
        near(at(100000).churchskat, (92000 - 12750 - fixture.person) * 0.008);
        near(at(100000).kommuneskat, (92000 - 12750 - fixture.person) * 0.2339);
        const employmentCapStarts = fixture.employmentMax / .1275;
        near(at(employmentCapStarts - 100).bfradrag, fixture.employmentMax - 12.75);
        near(at(employmentCapStarts + 100).bfradrag, fixture.employmentMax);
        near(at(fixture.jobStart - 100).jobfradrag, 0);
        near(at(fixture.jobStart).jobfradrag, 0);
        near(at(fixture.jobStart + 100).jobfradrag, 4.5);
        const jobCapStarts = fixture.jobStart + fixture.jobMax / .045;
        near(at(jobCapStarts - 100).jobfradrag, fixture.jobMax - 4.5);
        near(at(jobCapStarts + 100).jobfradrag, fixture.jobMax);
        assert.equal(at(840000).personfradrag, fixture.person);
        near(at(840000).total_tax, fixture.at70k);
    });

    test(`${year}: full personal allowance offsets ordinary income tax but not AM`, () => {
        const at = (gross, churchTax) => estimate({ year, monthlySalary: gross / 12, churchTax });
        for (const [churchTax, golden] of [[false, fixture.lowGross.noChurch65k],
            [true, fixture.lowGross.church65k]]) {
            near(at(50000, churchTax).ambidrag, 4000);
            near(at(50000, churchTax).total_tax, 4000);
            const partial = at(65000, churchTax);
            near(partial.ambidrag, 5200);
            near(partial.kommuneskat, 0);
            near(partial.churchskat, 0);
            assert.equal(partial.total_tax.toFixed(2), golden);

            // Move across the point where taxable income, after employment deduction,
            // fully absorbs the local allowance. Below it, the spare value offsets bottom tax.
            const localAllowanceBoundary = fixture.person / (.92 - .1275);
            const below = at(localAllowanceBoundary - 1, churchTax);
            const above = at(localAllowanceBoundary + 1, churchTax);
            const rawBottomBelow = ((localAllowanceBoundary - 1) * .92 - fixture.person) * .1201;
            near(below.bundskat, rawBottomBelow - .7925 * (.2339 + (churchTax ? .008 : 0)));
            near(below.kommuneskat, 0);
            near(above.bundskat, ((localAllowanceBoundary + 1) * .92 - fixture.person) * .1201);
            near(above.kommuneskat, .7925 * .2339);
            near(above.churchskat, churchTax ? .7925 * .008 : 0);
        }
        near(at(900000, false).total_tax, fixture.at900k);
    });

    test(`${year}: the local ceiling applies to middle tax, independent of church choice`, () => {
        const at = { year, monthlySalary: 300000, municipality: "Aalborg" };
        const notMember = estimate(at);
        const member = estimate({ ...at, churchTax: true });
        const beforeCeiling = estimate({ ...at, municipality: "Copenhagen" });
        near(member.mellemskat, (3312000 - fixture.thresholds[0]) * .0696);
        near(member.kommuneskat, (3312000 - fixture.employmentMax - fixture.jobMax - fixture.person) * .256);
        near(member.topskat, beforeCeiling.topskat);
        near(member.toptopskat, beforeCeiling.toptopskat);
        near(member.mellemskat, notMember.mellemskat);
        near(member.total_tax - notMember.total_tax, member.churchskat);
        near(notMember.churchskat, 0);
    });

    test(`${year}: employer pension on top, net contribution and extra deduction cap`, () => {
        const at = { year, monthlySalary: 20000, churchTax: true };
        const noPension = estimate(at);
        const pension = estimate({ ...at, employerPensionPct: 10 });
        near(pension.ambidrag, noPension.ambidrag);
        near(pension.bundskat, noPension.bundskat);
        near(pension.extraPensionDeduction, 24000 * .92 * .12);
        near(pension.bfradrag, 264000 * .1275);
        near(pension.jobfradrag, (264000 - fixture.jobStart) * .045);
        near(estimate({ year, employerPensionPct: 15 }).extraPensionDeduction, fixture.pensionCap);
    });

    test(`${year}: expat minimum is inclusive, with 27% after AM and no ordinary deductions`, () => {
        const at = { year, monthlySalary: fixture.expatMinimum, expatTax: true,
            churchTax: true, employerPensionPct: 10 };
        assert.match(calculate({ ...at, monthlySalary: at.monthlySalary - 1 }).error, /Cannot calculate/);
        for (const monthlySalary of [at.monthlySalary, at.monthlySalary + 1]) {
            const result = estimate({ ...at, monthlySalary });
            near(result.askat, monthlySalary * 12 * .92 * .27);
            near(result.tax_pct, .3284);
            for (const field of ["bundskat", "mellemskat", "topskat", "toptopskat", "kommuneskat",
                "churchskat", "bfradrag", "jobfradrag", "personfradrag", "extraPensionDeduction"]) {
                near(result[field], 0);
            }
        }
    });
}

test("2027: 670,000 post-AM yields 757.50 middle tax before the ceiling and 702.96 in Aalborg", () => {
    const at = { year: "2027", monthlySalary: monthlyForPersonalIncome(670000) };
    near(estimate(at).mellemskat, 757.50);
    near(estimate({ ...at, municipality: "Aalborg", churchTax: true }).mellemskat, 702.96);
});

test("published municipality selection is year-specific (including changed Ballerup church rate)", () => {
    const fixtures = { Copenhagen: [23.39, .8, .8], Aarhus: [24.52, .74, .74],
        Frederiksberg: [24.50, .50, .50], Aalborg: [25.60, .98, .98], Ballerup: [25.50, .75, .80] };
    for (const [municipality, [municipal, church26, church27]] of Object.entries(fixtures)) {
        for (const [year, church] of [["2026", church26], ["2027", church27]]) {
            assert.deepEqual(getLocalRates(year, municipality), { municipality: municipal, church });
            const taxableAfterAllowance = 772800 - examples[year].person - examples[year].jobMax - examples[year].employmentMax;
            const result = estimate({ year, municipality, churchTax: true });
            near(result.kommuneskat, taxableAfterAllowance * municipal / 100);
            near(result.churchskat, taxableAfterAllowance * church / 100);
        }
    }
});

test("2027 does not fall back or emit any tax estimate if annual or local data are missing", () => {
    const annual = indexedAmounts["2027"];
    try {
        indexedAmounts["2027"] = undefined;
        assert.deepEqual(calculate({ year: "2027" }), {
            error: "Cannot calculate 2027: verified annual tax inputs are unavailable.",
        });
    } finally {
        indexedAmounts["2027"] = annual;
    }
    const noLocalRates = { error: "Cannot calculate 2027: no verified rates for this municipality." };
    assert.deepEqual(calculate({ year: "2027", municipality: "Cheap" }), noLocalRates);
    const local = localRates["2027"];
    try {
        localRates["2027"] = { ...local, Copenhagen: undefined };
        assert.deepEqual(calculate({ year: "2027" }), noLocalRates);
        delete localRates["2027"];
        assert.deepEqual(calculate({ year: "2027" }), noLocalRates);
    } finally {
        localRates["2027"] = local;
    }
});

test("zero and invalid input do not produce NaN tax or a misleading estimate", () => {
    near(estimate({ monthlySalary: 0 }).tax_pct, 0);
    near(estimate({ monthlySalary: 0 }).total_tax, 0);
    for (const monthlySalary of [undefined, null, "", NaN, -1]) {
        assert.match(calculate({ monthlySalary }).error, /valid/);
    }
    assert.match(calculate({ employerPensionPct: -1 }).error, /valid/);
});
