# Danish salary tax: 2026 and 2027

Sources checked live **2026-12-30 UTC**. The official tables already publish both years' inputs for the scope below. 2027 is an estimate using published 2027 amounts and local rates, not a 2026 carry-over, inflation projection, policy announcement, or final tax assessment.

## Enacted rules

| In both years | Rule | Sources |
| --- | --- | --- |
| Labour-market contribution (AM-bidrag) | 8% | [AMBL §§ 1–2](https://www.retsinformation.dk/eli/lta/2020/121), [ministry AM table](https://svmn.dk/tal-og-metode/satser/satser-og-beloebsgraenser-i-lovgivningen/arbejdsmarkedsbidragsloven) |
| Bottom tax (bundskat) | 12.01% | [PSL § 6](https://www.retsinformation.dk/eli/lta/2021/1284), [ministry PSL table](https://svmn.dk/tal-og-metode/satser/satser-og-beloebsgraenser-i-lovgivningen/personskatteloven) |
| Middle, top and top-top tax | Add 7.5%, 7.5% and 5% respectively on the **excess over each** threshold in personal income after AM. | [Act No. 482 of 22 May 2024, § 1 and § 10(4)](https://www.retsinformation.dk/eli/lta/2024/482) (enacted reform, applies from income year 2026); [ministry PSL table](https://svmn.dk/tal-og-metode/satser/satser-og-beloebsgraenser-i-lovgivningen/personskatteloven) |
| Personal-income ceiling (skatteloft) | Under PSL § 19, reduce the middle rate by any excess of bottom + municipal + middle rates above 44.57%. Do not include AM, church, top or top-top rates in that ceiling. | [Act No. 482 § 1, no. 15](https://www.retsinformation.dk/eli/lta/2024/482), [ministry PSL table](https://svmn.dk/tal-og-metode/satser/satser-og-beloebsgraenser-i-lovgivningen/personskatteloven) |
| Employment and job deductions | 12.75% of qualifying employment income, capped; 4.5% of qualifying income **above** the job threshold, separately capped. Both reduce taxable income, not personal income for state brackets. | [LL §§ 9 J–K](https://www.retsinformation.dk/eli/lta/2025/1500), [Skat examples and tables](https://skat.dk/borger/fradrag/arbejdsrelaterede-fradrag/beskaeftigelses-og-jobfradrag) |
| Personal allowance | Apply any § 13 deficit credit first. Value the allowance at the bottom, municipal and (if applicable) church rates. Any unused local value offsets remaining state income tax in bottom, middle, top, then top-top order for this model; credits cannot reduce AM or change bracket thresholds or the ceiling. | [PSL §§ 9–13](https://www.retsinformation.dk/eli/lta/2021/1284) as amended by [Act No. 482](https://www.retsinformation.dk/eli/lta/2024/482) |
| Extra pension deduction | 12% of the eligible contribution after pension AM, up to the annual contribution base cap, for those more than 15 years from state pension age. | [LL § 9 L](https://www.retsinformation.dk/eli/lta/2025/1500), [PBL § 19](https://www.retsinformation.dk/eli/lta/2024/1243), [ministry LL table](https://svmn.dk/tal-og-metode/satser/satser-og-beloebsgraenser-i-lovgivningen/ligningsloven) |
| Expat scheme (eligible high earners) | 27% after AM; combined cash tax rate 32.84%. Replaces ordinary tax on this salary, with no ordinary deductions. | [KSL §§ 48 E–F](https://www.retsinformation.dk/eli/lta/2024/460), [Skat scheme guidance](https://skat.dk/en-us/businesses/employees-and-pay/non-danish-labour/tax-scheme-for-researchers) |

## Published indexed amounts (DKK)

| Input | 2026 | 2027 | Official tables |
| --- | ---: | ---: | --- |
| Middle tax threshold | 641,200 | 659,900 | [PSL](https://svmn.dk/tal-og-metode/satser/satser-og-beloebsgraenser-i-lovgivningen/personskatteloven) |
| Top tax threshold | 777,900 | 800,500 | PSL |
| Top-top tax threshold | 2,592,700 | 2,668,200 | PSL |
| Personal allowance | 54,100 | 55,700 | PSL |
| Employment deduction cap | 63,300 | 65,200 | [LL](https://svmn.dk/tal-og-metode/satser/satser-og-beloebsgraenser-i-lovgivningen/ligningsloven) and Skat |
| Job deduction threshold (before AM) | 235,200 | 242,100 | LL and Skat |
| Job deduction cap | 3,100 | 3,200 | LL and Skat |
| Extra pension deduction contribution base cap | 87,800 | 90,300 | LL |
| Expat scheme monthly salary minimum (before AM) | 65,400 | 67,300 | [KSL ministry table](https://svmn.dk/tal-og-metode/satser/satser-og-beloebsgraenser-i-lovgivningen/kildeskatteloven) and Skat |

The threshold columns are published nominal amounts, not computed from [the § 20 indices or base amounts](https://svmn.dk/tal-og-metode/satser/regulering-af-beloebsgraenser/beloebsgraenser-i-skattelovgivningen-der-reguleres-efter-personskattelovens-20-2026-2027). All entries are annual except the expat scheme minimum.

## Published local rates (%)

[Ministry municipal index](https://svmn.dk/tal-og-metode/satser/statistik-i-kommunerne/kommuneskatteprocenter-siden-1977): [2026 workbook](https://svmn.dk/media/0oia30i5/kommuneskattesatser_2026.xlsx) and [2027 workbook](https://svmn.dk/media/edpptjbc/kommuneskattesatser_2027.xlsx), columns F/G. Column H independently shows the rate reduction from the ceiling (e.g. 0.54 points in Aalborg, leaving 6.96% middle tax).

| Municipality | 2026 municipal / church | 2027 municipal / church |
| --- | --- | --- |
| København | 23.39 / 0.80 | 23.39 / 0.80 |
| Aarhus | 24.52 / 0.74 | 24.52 / 0.74 |
| Frederiksberg | 24.50 / 0.50 | 24.50 / 0.50 |
| Aalborg | 25.60 / 0.98 | 25.60 / 0.98 |
| Ballerup | 25.50 / 0.75 | 25.50 / 0.80 |

## Model scope and validation

- A single fully tax-resident adult employee, more than 15 years from state pension age, paid the same monthly cash salary all year. No spouse transfers, benefits in kind, other income (including capital, share or business income), children/single-parent or senior deductions, other credits, ATP, or withholding/assessment rounding. Payout is annual estimated cash net divided by 12, not an actual payslip. Church tax applies only when selected.
- Employer pension is an employer-administered lifelong annuity (PBL § 19) **on top of** the entered cash salary, with the full contribution excluded from taxable salary. It counts before AM for employment/job deductions and after its own AM for the extra pension deduction. Its AM is withheld from the pension, not cash payout. No salary sacrifice, employee contributions, pension payouts, other pension types or plan-specific caps are modeled.
- Expat mode assumes the **highly paid employee** meets non-salary conditions. The entered amount must be the qualifying cash salary before AM, after any employee ATP, and excluding exempt pension. An approved researcher may have different eligibility; this is not an eligibility check for that group. Below the supported salary minimum or without verified year/local inputs the calculator displays an error, never a partial total or a prior-year fallback.
- A blank salary shows an error rather than a zero estimate; explicit zero still calculates. The 2022–2025 calculations and default year (2025) remain as before, including the legacy municipal presets and calculation quirks. The unused `src/assets/tax_data.yaml` is not a runtime source for any year.
- Copenhagen annual gross salaries of DKK 50,000, 65,000 and 900,000, with no church tax, pension or other adjustments, yield annual taxes of DKK 4,000.00 / 5,279.35 / 348,197.14 in 2026 and DKK 4,000.00 / 5,200.00 / 344,065.44 in 2027. At DKK 670,000 post-AM in 2027, middle tax is DKK 757.50 before the ceiling (no reduction in Copenhagen; DKK 702.96 in Aalborg).
- `npm test` checks the legacy default and totals, new bracket boundaries and annual totals, local church rates and ceiling, allowances and deduction caps, pension and expat modes, and missing annual/local data. `npm run check` type-checks Svelte, and `npm run build` bundles the application.
- `npx playwright install chromium` then `npm run test:browser` checks the clear/zero/restore salary interaction in all six years. To use an existing local Chromium instead, set `CHROMIUM_EXECUTABLE_PATH` to its executable.
