<script lang="ts">
    import { TaxCalculator } from "./Calculator";
    import { defaultTaxYear, getLegacyRule, legacyMunicipalities } from "./LegacyTaxYears";
    import { estimateModernTax } from "./ModernTaxCalculator";
    import { isModernTaxYear } from "./TaxYearData";
    import DisplayField from "./DisplayField.svelte";
    import InputField from "./InputField.svelte";

    let salary: number | null = 70000;
    let tax_year: string = defaultTaxYear;
    let kommune = "Cheap";
    let modernKommune = "Copenhagen";
    let pension_pct = 0.0;
    let churchtax = false;
    let expattax = false;

    $: legacyRule = getLegacyRule(tax_year);
    $: expatminimum = legacyRule?.expattax_min;
    // Keep the original legacy checkbox behaviour.
    $: if (legacyRule && (salary === null || salary < legacyRule.expattax_min)) expattax = false;

    $: result = salary === null
        ? { estimate: undefined, error: "Enter a monthly salary." }
        : isModernTaxYear(tax_year)
            ? estimateModernTax({
                year: tax_year, monthlySalary: salary, municipality: modernKommune,
                employerPensionPct: pension_pct, churchTax: churchtax, expatTax: expattax,
            })
            : legacyRule
                ? { estimate: new TaxCalculator(salary, legacyMunicipalities[kommune], legacyRule,
                    pension_pct, churchtax, expattax && salary >= legacyRule.expattax_min), error: undefined }
                : { estimate: undefined, error: "No tax rules are available for this year." };
    $: tax_calc = result.estimate;
</script>

<div class="container">
    <InputField
        bind:salary
        bind:tax_year
        bind:pension_pct
        bind:kommune
        bind:modernKommune
        bind:churchtax
        bind:expattax
        {expatminimum}
    />

    {#if isModernTaxYear(tax_year)}
        <p class="scope">
            Salary-only estimate for a single adult more than 15 years from state pension age.
            Employer pension is on top of cash salary. ATP and personal adjustments are not included.
        </p>
    {/if}

    {#if result.error}
        <p class="scope" role="status">{result.error}</p>
    {:else if tax_calc}
        <DisplayField
            desc="Annual salary"
            value={tax_calc.annual_salary.toFixed(0)}
            add="Per annum"
        />

        {#if !tax_calc.pay_expattax}
            <DisplayField
                desc="Employment deduction"
                value={(tax_calc.bfradrag / 12).toFixed(1)}
            />
            <DisplayField
                desc="Job deduction"
                value={(tax_calc.jobfradrag / 12).toFixed(1)}
            />
            <DisplayField
                desc={"extraPensionDeduction" in tax_calc ? "Personal allowance" : "Personal deduction"}
                value={(tax_calc.personfradrag / 12).toFixed(1)}
            />
            {#if "extraPensionDeduction" in tax_calc && pension_pct > 0}
                <DisplayField
                    desc="Extra pension deduction"
                    value={(tax_calc.extraPensionDeduction / 12).toFixed(1)}
                />
            {/if}
        {/if}

        <DisplayField
            desc="Labour market contribution"
            value={(tax_calc.ambidrag / 12).toFixed(1)}
        />

        {#if !tax_calc.pay_expattax}
            <DisplayField
                desc="Bottom tax"
                value={(tax_calc.bundskat / 12).toFixed(1)}
            />
            {#if "mellemskat" in tax_calc}
                <DisplayField
                    desc="Middle tax (mellemskat)"
                    value={(tax_calc.mellemskat / 12).toFixed(1)}
                />
            {/if}
            <DisplayField
                desc="Top tax"
                value={(tax_calc.topskat / 12).toFixed(1)}
            />
            {#if "toptopskat" in tax_calc}
                <DisplayField
                    desc="Top-top tax (toptopskat)"
                    value={(tax_calc.toptopskat / 12).toFixed(1)}
                />
            {/if}
            <DisplayField
                desc="Municipality tax"
                value={(tax_calc.kommuneskat / 12).toFixed(1)}
            />
            <DisplayField
                desc="Church tax"
                value={(tax_calc.churchskat / 12).toFixed(1)}
            />
        {/if}

        {#if tax_calc.pay_expattax}
            <DisplayField
                desc="A tax"
                value={(tax_calc.askat / 12).toFixed(1)}
            />
        {/if}

        <DisplayField
            desc="Tax rate"
            value={(tax_calc.tax_pct * 100).toFixed(1)}
            add=""
            unit="%"
        />
        <DisplayField desc="Tax" value={(tax_calc.total_tax / 12).toFixed(0)} />
        <DisplayField
            desc="Payout"
            value={(tax_calc.net_salary / 12).toFixed(0)}
        />
    {/if}
</div>

<style>
    .scope {
        flex-basis: 100%;
        margin: 0;
        padding: 8px;
        background: #eee;
    }

    .container {
        padding: 10px;
        display: flex;
        flex-direction: row;
        flex-wrap: wrap;
        justify-content: center;
        gap: 10px 10px;
        background-color: rgba(120, 120, 120, 0.85);
    }
</style>
