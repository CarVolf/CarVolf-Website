"use client";

import { Combobox as ComboboxPrimitive } from "@base-ui/react";
import { useId, useMemo, useState } from "react";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox";
import { OTHER_CITY, STATES, tierCities } from "@/lib/locations";
import { cn } from "@/lib/utils";

type Option = { value: string; label: string; hint?: string };

const STATE_OPTIONS: Option[] = STATES.map((s) => ({ value: s, label: s }));

/** Searchable single choice, the dashboard's ComboboxInput (src/components/forms/fields.tsx). */
function SearchSelect({
  id,
  value,
  onChange,
  options,
  placeholder,
  emptyText,
  disabled,
  invalid,
  describedBy,
}: {
  id: string;
  value: string;
  onChange: (value: string) => void;
  options: Option[];
  placeholder: string;
  emptyText: string;
  disabled?: boolean;
  invalid?: boolean;
  describedBy?: string;
}) {
  const items = useMemo(
    () => ComboboxPrimitive.createItems(options, { getValue: (o) => o.value, getLabel: (o) => o.label }),
    [options],
  );
  return (
    <Combobox
      items={items}
      value={value || null}
      onValueChange={(v) => onChange(v == null ? "" : String(v))}
      disabled={disabled}
      autoHighlight // Enter picks the first match while typing
    >
      <ComboboxInput
        // Enter in a search box picks an option; it must never submit the whole form.
        onKeyDown={(e) => {
          if (e.key === "Enter") e.preventDefault();
        }}
        id={id}
        placeholder={placeholder}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        showClear={Boolean(value)}
        disabled={disabled}
        className="w-full"
      />
      <ComboboxContent className="rounded-menu p-1 shadow-elevation-flyout">
        <ComboboxEmpty className="px-3 py-2 txt-compact-small text-ui-fg-muted">{emptyText}</ComboboxEmpty>
        <ComboboxList className="max-h-72">
          {(o: Option) => (
            <ComboboxItem key={o.value} value={o.value} className="txt-compact-medium">
              <span className="flex-1">{o.label}</span>
              {o.hint ? <span className="txt-compact-xsmall text-ui-fg-muted">{o.hint}</span> : null}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  );
}

function Label({ htmlFor, children }: { htmlFor: string; children: React.ReactNode }) {
  return (
    <label htmlFor={htmlFor} className="txt-compact-small-plus text-ui-fg-base">
      {children}
    </label>
  );
}

function FieldMessage({ id, message }: { id: string; message?: string }) {
  return message ? (
    <p id={id} className="txt-compact-xsmall text-ui-fg-error">
      {message}
    </p>
  ) : null;
}

/**
 * State, then City. City lists only the chosen state's Tier 1 and Tier 2 cities; "Other City"
 * reveals a text box for anything else. Values travel in hidden inputs named state / city /
 * cityOther, which the server re-checks (src/lib/enquiry.ts).
 */
export function LocationFields({
  defaults,
  errors,
  inputClass,
}: {
  defaults: { state?: string; city?: string; cityOther?: string };
  errors: { state?: string; city?: string; cityOther?: string };
  inputClass: string;
}) {
  const id = useId();
  const [state, setState] = useState(defaults.state ?? "");
  const [city, setCity] = useState(defaults.city ?? "");
  const [cityOther, setCityOther] = useState(defaults.cityOther ?? "");

  const cityOptions = useMemo<Option[]>(() => {
    const listed = tierCities(state).map((c) => ({ value: c.name, label: c.name, hint: `Tier ${c.tier}` }));
    return [...listed, { value: OTHER_CITY, label: "Other City", hint: "Type the name" }];
  }, [state]);

  const ids = { state: `${id}-state`, city: `${id}-city`, other: `${id}-other` };

  return (
    <>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor={ids.state}>State</Label>
        <SearchSelect
          id={ids.state}
          value={state}
          onChange={(v) => {
            setState(v);
            setCity("");
            setCityOther("");
          }}
          options={STATE_OPTIONS}
          placeholder="Search states"
          emptyText="No state matches."
          invalid={Boolean(errors.state)}
          describedBy={errors.state ? `${ids.state}-error` : undefined}
        />
        <FieldMessage id={`${ids.state}-error`} message={errors.state} />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor={ids.city}>City</Label>
        <SearchSelect
          // Remount on state change so the typed search text clears with the old city.
          key={state}
          id={ids.city}
          value={city}
          onChange={setCity}
          options={cityOptions}
          placeholder={state ? "Search cities" : "Choose the state first"}
          emptyText="Not listed. Choose Other City."
          disabled={!state}
          invalid={Boolean(errors.city)}
          describedBy={errors.city ? `${ids.city}-error` : undefined}
        />
        <FieldMessage id={`${ids.city}-error`} message={errors.city} />
      </div>

      {city === OTHER_CITY ? (
        <div className="flex flex-col gap-1.5 sm:col-span-2">
          <Label htmlFor={ids.other}>City Name</Label>
          <input
            id={ids.other}
            value={cityOther}
            onChange={(e) => setCityOther(e.target.value)}
            maxLength={60}
            autoComplete="address-level2"
            autoFocus
            aria-invalid={errors.cityOther ? true : undefined}
            aria-describedby={errors.cityOther ? `${ids.other}-error` : undefined}
            className={cn(inputClass, "h-10")}
          />
          <FieldMessage id={`${ids.other}-error`} message={errors.cityOther} />
        </div>
      ) : null}

      <input type="hidden" name="state" value={state} />
      <input type="hidden" name="city" value={city} />
      <input type="hidden" name="cityOther" value={city === OTHER_CITY ? cityOther : ""} />
    </>
  );
}
