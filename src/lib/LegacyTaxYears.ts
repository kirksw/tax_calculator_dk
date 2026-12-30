import { AnnualTaxRule, MunicipalityTax } from "./Calculator";

// Unchanged compatibility data for the original calculator.
export const defaultTaxYear = "2025";
export const legacyTaxYears = ["2025", "2024", "2023", "2022"] as const;

const annualRules: Record<string, AnnualTaxRule> = {
    "2022": new AnnualTaxRule(8, 43500, 10.65, 2700, 4.5, 46600, 12.09, 552500, 15, 27, 70400, 12, 9072),
    "2023": new AnnualTaxRule(8, 45600, 10.65, 2700, 4.5, 48000, 12.09, 568900, 14.18, 27, 72500, 12, 9348),
    "2024": new AnnualTaxRule(8, 45100, 10.65, 2800, 4.5, 49700, 12.01, 588900, 14.26, 27, 75100, 12, 9672),
    "2025": new AnnualTaxRule(8, 49700, 10.65, 2900, 4.5, 51600, 12.01, 611800, 15, 27, 78000, 12, 10056),
};

export function getLegacyRule(year: string): AnnualTaxRule | undefined {
    return legacyTaxYears.some(candidate => candidate === year) ? annualRules[year] : undefined;
}

export const legacyMunicipalities: Record<string, MunicipalityTax> = {
    Expensive: new MunicipalityTax(25.5, 1.0),
    Mid: new MunicipalityTax(24.5, 0.5),
    Cheap: new MunicipalityTax(23.5, 0.8),
};
