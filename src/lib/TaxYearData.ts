// Sources, checked date and scope: docs/tax-years.md.
// Percentages are in percentage points; monetary values are DKK.
export const modernTaxYears = ["2027", "2026"] as const;
export type ModernTaxYear = typeof modernTaxYears[number];

export function isModernTaxYear(year: string): year is ModernTaxYear {
    return modernTaxYears.some(candidate => candidate === year);
}

// Enacted rates (PSL §§ 6–8, 19; AMBL § 1; LL §§ 9 J–L; KSL § 48 F).
// The pension rate here is for more than 15 years until state pension age.
export const enactedRates = {
    labour: 8,
    bottom: 12.01,
    middle: 7.5,
    top: 7.5,
    topTop: 5,
    middleCeiling: 44.57,
    employment: 12.75,
    job: 4.5,
    extraPension: 12,
    expat: 27,
} as const;

type IndexedAmounts = {
    personalAllowance: number;
    middleStart: number;
    topStart: number;
    topTopStart: number;
    employmentMax: number;
    jobStart: number;
    jobMax: number;
    extraPensionBaseMax: number;
    expatMonthlyMinimum: number;
};

// Published § 20 amounts, not projections from the statutory base amounts.
export const indexedAmounts: Readonly<Record<ModernTaxYear, IndexedAmounts | undefined>> = {
    "2026": {
        personalAllowance: 54100, middleStart: 641200, topStart: 777900, topTopStart: 2592700,
        employmentMax: 63300, jobStart: 235200, jobMax: 3100, extraPensionBaseMax: 87800,
        expatMonthlyMinimum: 65400,
    },
    "2027": {
        personalAllowance: 55700, middleStart: 659900, topStart: 800500, topTopStart: 2668200,
        employmentMax: 65200, jobStart: 242100, jobMax: 3200, extraPensionBaseMax: 90300,
        expatMonthlyMinimum: 67300,
    },
};

export const modernMunicipalities = {
    Copenhagen: "København",
    Aarhus: "Aarhus",
    Frederiksberg: "Frederiksberg",
    Aalborg: "Aalborg",
    Ballerup: "Ballerup",
} as const;

type LocalRates = { municipality: number; church: number };
type ModernMunicipality = keyof typeof modernMunicipalities;

// Separate year-specific official municipal workbook rows (columns F and G).
export const localRates: Readonly<Partial<Record<ModernTaxYear,
    Partial<Record<ModernMunicipality, LocalRates>>>>> = {
    "2026": {
        Copenhagen: { municipality: 23.39, church: 0.80 },
        Aarhus: { municipality: 24.52, church: 0.74 },
        Frederiksberg: { municipality: 24.50, church: 0.50 },
        Aalborg: { municipality: 25.60, church: 0.98 },
        Ballerup: { municipality: 25.50, church: 0.75 },
    },
    "2027": {
        Copenhagen: { municipality: 23.39, church: 0.80 },
        Aarhus: { municipality: 24.52, church: 0.74 },
        Frederiksberg: { municipality: 24.50, church: 0.50 },
        Aalborg: { municipality: 25.60, church: 0.98 },
        Ballerup: { municipality: 25.50, church: 0.80 },
    },
};

export function getLocalRates(year: ModernTaxYear, municipality: string): LocalRates | undefined {
    return Object.prototype.hasOwnProperty.call(modernMunicipalities, municipality)
        ? localRates[year]?.[municipality as ModernMunicipality]
        : undefined;
}
