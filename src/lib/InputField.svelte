<script lang="ts">
    import { legacyTaxYears } from "./LegacyTaxYears";
    import { isModernTaxYear, modernMunicipalities, modernTaxYears } from "./TaxYearData";

    // Svelte's numeric binding supplies null when the input is cleared.
    export let salary: number | null;
    export let kommune: string;
    export let modernKommune: string;
    export let tax_year: string;
    export let pension_pct: number;
    export let churchtax: boolean;
    export let expattax: boolean;
    export let expatminimum: number | undefined;

    $: modern = isModernTaxYear(tax_year);
</script>

<form class="row gy-2 gx-3 align-items-center">
    <div class="form-floating col-sm-4">
        <input
            class="form-control"
            type="number"
            id="salary"
            name="salary"
            step="500"
            min={modern ? 0 : 10000}
            bind:value={salary}
        />
        <label for="salary">{modern ? "Monthly cash salary [kr]" : "Monthly salary [kr]"}</label>
    </div>

    <div class="form-floating col-sm-4">
        <select
            class="form-control"
            id="tax_year"
            name="tax_year"
            bind:value={tax_year}
        >
            {#each [...modernTaxYears, ...legacyTaxYears] as year}
                <option value={year}>{year}</option>
            {/each}
        </select>
        <label for="tax_year">Tax year</label>
    </div>

    <div class="form-floating col-sm-4">
        {#if modern}
            <select class="form-control" id="kommune" name="kommune" bind:value={modernKommune}>
                {#each Object.entries(modernMunicipalities) as [key, name]}
                    <option value={key}>{name}</option>
                {/each}
            </select>
        {:else}
            <select class="form-control" id="kommune" name="kommune" bind:value={kommune}>
                <option value="Expensive">[~25.5%] Aalborg, etc</option>
                <option value="Mid">[~24.5%] Aarhus, Frederiksberg, etc</option>
                <option value="Cheap">[~23.5%] Copenhagen, etc</option>
            </select>
        {/if}
        <label for="kommune">Municipality</label>
    </div>

    <div class="form-floating col-sm-4">
        <input
            class="form-control"
            type="number"
            id="pension_pct"
            name="pension_pct"
            step="0.5"
            min="0"
            bind:value={pension_pct}
        />
        <label for="pension_pct">{modern ? "Employer pension on top [%]" : "Pension (Company) [%]"}</label>
    </div>

    <div class="component col-auto">
        <input
            class="form-check-input"
            type="checkbox"
            id="churchtax"
            name="churchtax"
            bind:checked={churchtax}
        />
        <label for="churchtax" class="form-check-label">Pay churchtax</label>
    </div>

    <div class="component col-auto">
        <input
            class="form-check-input"
            type="checkbox"
            id="expattax"
            name="expattax"
            bind:checked={expattax}
            disabled={!modern && expatminimum !== undefined && (salary === null || salary < expatminimum)}
        />
        <label for="expattax" class="form-check-label">{modern ? "Expat scheme (eligible high earners)" : "Pay expattax"}</label>
    </div>
</form>

<style>
    label {
        font-size: 0.8rem;
    }
</style>
