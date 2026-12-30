import { enactedRates as rates, getLocalRates, indexedAmounts } from "./TaxYearData";
import type { ModernTaxYear } from "./TaxYearData";

export type ModernTaxInput = {
    year: ModernTaxYear;
    monthlySalary: number;
    municipality: string;
    employerPensionPct: number;
    churchTax: boolean;
    expatTax: boolean;
};

type ModernEstimate = {
    pay_expattax: boolean;
    annual_salary: number;
    ambidrag: number;
    bfradrag: number;
    jobfradrag: number;
    personfradrag: number;
    extraPensionDeduction: number;
    bundskat: number;
    mellemskat: number;
    topskat: number;
    toptopskat: number;
    kommuneskat: number;
    churchskat: number;
    askat: number;
    total_tax: number;
    tax_pct: number;
    net_salary: number;
};

type ModernTaxResult = { estimate: ModernEstimate; error?: never }
    | { estimate?: never; error: string };

const positive = (amount: number) => Math.max(0, amount);
const percent = (amount: number, rate: number) => amount * rate / 100;

export function estimateModernTax(input: ModernTaxInput): ModernTaxResult {
    const { year, monthlySalary, municipality, employerPensionPct, churchTax, expatTax } = input;
    const amounts = indexedAmounts[year];
    if (!amounts) {
        return { error: `Cannot calculate ${year}: verified annual tax inputs are unavailable.` };
    }
    const local = getLocalRates(year, municipality);
    if (!local) {
        return { error: `Cannot calculate ${year}: no verified rates for this municipality.` };
    }
    const annual_salary = monthlySalary * 12;
    const employerPension = percent(annual_salary, employerPensionPct);
    if (!Number.isFinite(annual_salary) || annual_salary < 0 ||
        !Number.isFinite(employerPension) || !(employerPensionPct >= 0)) {
        return { error: "Enter a valid non-negative salary and employer pension percentage." };
    }
    if (expatTax && monthlySalary < amounts.expatMonthlyMinimum) {
        return { error: `Cannot calculate the high-earner scheme: ${year} requires at least DKK ${amounts.expatMonthlyMinimum.toLocaleString("en-DK")} per month, before AM contribution and excluding exempt pension and employee ATP.` };
    }

    // The payout and effective tax rate refer to cash salary, not pension.
    // AM on the separate employer pension is withheld from the pension itself.
    const ambidrag = percent(annual_salary, rates.labour);
    const personalIncome = annual_salary - ambidrag;
    let bundskat = 0, mellemskat = 0, topskat = 0, toptopskat = 0;
    let kommuneskat = 0, churchskat = 0, askat = 0;
    let bfradrag = 0, jobfradrag = 0, personfradrag = 0, extraPensionDeduction = 0;

    if (expatTax) {
        askat = percent(personalIncome, rates.expat);
    } else {
        const employmentBase = annual_salary + employerPension;
        bfradrag = Math.min(amounts.employmentMax, percent(employmentBase, rates.employment));
        jobfradrag = Math.min(amounts.jobMax, percent(positive(employmentBase - amounts.jobStart), rates.job));
        extraPensionDeduction = percent(
            Math.min(amounts.extraPensionBaseMax, employerPension - percent(employerPension, rates.labour)),
            rates.extraPension
        );
        personfradrag = amounts.personalAllowance;
        const taxableIncome = personalIncome - bfradrag - jobfradrag - extraPensionDeduction;
        const localBase = positive(taxableIncome - personfradrag);
        const churchRate = churchTax ? local.church : 0;
        kommuneskat = percent(localBase, local.municipality);
        churchskat = percent(localBase, churchRate);

        // § 19 reduces only mellemskat; neither higher bracket nor church tax is in the ceiling.
        const middleReduction = positive(rates.bottom + rates.middle + local.municipality - rates.middleCeiling);
        const stateTaxes = [
            percent(personalIncome, rates.bottom),
            percent(positive(personalIncome - amounts.middleStart), rates.middle - middleReduction),
            percent(positive(personalIncome - amounts.topStart), rates.top),
            percent(positive(personalIncome - amounts.topTopStart), rates.topTop),
        ];
        // For this single salary-only taxpayer, apply the § 13 deficit credit (if any)
        // and the §§ 9/12 state value of the personal allowance in bracket order.
        let stateCredit = percent(positive(-taxableIncome), local.municipality + churchRate)
            + percent(personfradrag, rates.bottom);
        [bundskat, mellemskat, topskat, toptopskat] = stateTaxes.map(tax => {
            const creditUsed = Math.min(tax, stateCredit);
            stateCredit -= creditUsed;
            return tax - creditUsed;
        });
    }

    const total_tax = ambidrag + bundskat + mellemskat + topskat + toptopskat + kommuneskat + churchskat + askat;
    return {
        estimate: {
            pay_expattax: expatTax, annual_salary, ambidrag, bfradrag, jobfradrag,
            personfradrag, extraPensionDeduction, bundskat, mellemskat, topskat, toptopskat,
            kommuneskat, churchskat, askat, total_tax,
            tax_pct: annual_salary === 0 ? 0 : total_tax / annual_salary,
            net_salary: annual_salary - total_tax,
        },
    };
}
