"use client";

import { CircleCheck, LoaderCircle } from "lucide-react";
import { useActionState, useEffect, useId, useRef, useSyncExternalStore } from "react";
import { preloadEnquiryForm, submitEnquiry } from "@/lib/submit-enquiry";
import { LocationFields } from "@/components/landing/location-fields";
import { Button } from "@/components/ui/button";
import {
  BRANCH_OPTIONS,
  PLAN_OPTIONS,
  TIME_OPTIONS,
  VOLUME_OPTIONS,
  type EnquiryField,
  type EnquiryState,
} from "@/lib/enquiry";
import { cn } from "@/lib/utils";

type FormState = EnquiryState & { attempt: number };

function subscribeToUrl(onChange: () => void) {
  window.addEventListener("popstate", onChange);
  window.addEventListener("hashchange", onChange);
  return () => {
    window.removeEventListener("popstate", onChange);
    window.removeEventListener("hashchange", onChange);
  };
}

// Dashboard input spec: 40px, bg-field fill, strong hairline, blue border and white fill on focus.
const fieldClass =
  "w-full rounded-control hairline border-ui-border-field bg-ui-bg-field px-3 txt-compact-medium text-ui-fg-base placeholder:text-ui-fg-muted transition-colors duration-[120ms] ease-standard hover:bg-ui-bg-field-hover focus:border-ui-border-interactive focus:bg-ui-bg-base focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ui-border-interactive aria-invalid:border-ui-border-error";

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="txt-compact-xsmall text-ui-fg-error">
      {message}
    </p>
  );
}

function TextField({
  name,
  label,
  optional,
  error,
  defaultValue,
  className,
  ...input
}: {
  name: EnquiryField;
  label: string;
  optional?: boolean;
  error?: string;
  defaultValue?: string;
  className?: string;
} & Omit<React.InputHTMLAttributes<HTMLInputElement>, "name" | "defaultValue" | "className">) {
  const id = useId();
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label htmlFor={id} className="txt-compact-small-plus text-ui-fg-base">
        {label}
        {optional ? <span className="font-normal text-ui-fg-muted"> (optional)</span> : null}
      </label>
      <input
        id={id}
        name={name}
        defaultValue={defaultValue}
        required={!optional}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        className={cn(fieldClass, "h-10")}
        {...input}
      />
      <FieldError id={`${id}-error`} message={error} />
    </div>
  );
}

/** Single choice as 32px chips (the dashboard's filter-chip look), on native radios. */
function ChoiceField({
  name,
  label,
  options,
  optional,
  error,
  defaultValue,
}: {
  name: EnquiryField;
  label: string;
  options: readonly string[];
  optional?: boolean;
  error?: string;
  defaultValue?: string;
}) {
  const id = useId();
  return (
    <fieldset className="flex flex-col gap-2" aria-describedby={error ? `${id}-error` : undefined}>
      <legend className="mb-2 txt-compact-small-plus text-ui-fg-base">
        {label}
        {optional ? <span className="font-normal text-ui-fg-muted"> (optional)</span> : null}
      </legend>
      <div className="flex flex-wrap gap-2">
        {options.map((opt, i) => (
          <label
            key={opt}
            className={cn(
              "inline-flex h-8 cursor-pointer items-center rounded-tag hairline px-3.5 txt-compact-small-plus transition-colors duration-[120ms] ease-standard select-none",
              "border-ui-border-strong bg-ui-bg-base text-ui-fg-subtle hover:bg-ui-bg-base-hover hover:text-ui-fg-base",
              "has-[:checked]:border-ui-border-interactive has-[:checked]:bg-ui-bg-highlight has-[:checked]:text-ui-fg-interactive-hover",
              "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ui-border-interactive",
              error && "border-ui-border-error",
            )}
          >
            <input
              type="radio"
              name={name}
              value={opt}
              defaultChecked={defaultValue === opt}
              required={!optional && i === 0}
              className="sr-only"
            />
            {opt}
          </label>
        ))}
      </div>
      <FieldError id={`${id}-error`} message={error} />
    </fieldset>
  );
}

export function EnquiryForm() {
  const [state, formAction, pending] = useActionState<FormState, FormData>(
    async (prev, formData) => ({ ...(await submitEnquiry(prev, formData)), attempt: prev.attempt + 1 }),
    { status: "idle", attempt: 0 },
  );

  // When the form was first shown, for the server's minimum-fill-time check. Written straight
  // to the hidden input after mount (client clock only, so no hydration mismatch).
  const shownAt = useRef<HTMLInputElement>(null);
  const mountedAt = useRef(0);
  useEffect(() => {
    if (!mountedAt.current) mountedAt.current = Date.now();
    if (shownAt.current) shownAt.current.value = String(mountedAt.current);
  });

  // Plan picked on a pricing card (?plan=professional#contact) preselects the plan chips.
  const planParam = useSyncExternalStore(subscribeToUrl, () => new URLSearchParams(window.location.search).get("plan"), () => null);
  const planFromUrl = PLAN_OPTIONS.find((o) => o.toLowerCase() === planParam?.toLowerCase());

  if (state.status === "success") {
    return (
      <div role="status" className="flex flex-col items-start gap-4 rounded-card hairline border-ui-border-base bg-ui-bg-base p-6 md:p-8">
        <CircleCheck aria-hidden className="size-10 text-ui-fg-interactive" />
        <div className="flex flex-col gap-1">
          <h3 className="h2-core text-ui-fg-base">Details Received</h3>
          <p className="txt-medium text-ui-fg-subtle">
            {state.name ? `Thank you, ${state.name}. ` : ""}We will call you within one working day to set up your demo.
          </p>
        </div>
        <Button variant="secondary" onClick={() => window.location.reload()}>
          Send Another Enquiry
        </Button>
      </div>
    );
  }

  const errors = state.status === "error" ? (state.fieldErrors ?? {}) : {};
  const values = state.status === "error" ? (state.values ?? {}) : {};

  return (
    <form
      onFocusCapture={preloadEnquiryForm} // fetch the Firestore code as soon as the visitor starts filling in
      key={`${state.attempt}-${planFromUrl ?? ""}`}
      action={formAction} // a client function: before hydration React renders a no-op action, so field values never reach the URL
      noValidate
      className="flex flex-col gap-6 rounded-card hairline border-ui-border-base bg-ui-bg-base p-6 md:p-8"
    >
      <div className="flex flex-col gap-1">
        <h3 className="h2-core text-ui-fg-base">Book a Demo</h3>
        <p className="txt-small text-ui-fg-subtle">Tell us about your garage. We call back within one working day.</p>
      </div>

      {state.status === "error" ? (
        <p role="alert" className="rounded-inner hairline border-ui-tag-red-border bg-ui-tag-red-bg px-3 py-2.5 txt-compact-small text-ui-tag-red-text">
          {state.message}
        </p>
      ) : null}

      <div className="grid gap-5 sm:grid-cols-2">
        <TextField name="name" label="Your Name" autoComplete="name" maxLength={80} error={errors.name} defaultValue={values.name} />
        <TextField
          name="mobile"
          label="Mobile Number"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder="98765 43210"
          maxLength={16}
          error={errors.mobile}
          defaultValue={values.mobile}
        />
        <TextField
          name="email"
          label="Email"
          type="email"
          autoComplete="email"
          optional
          maxLength={120}
          error={errors.email}
          defaultValue={values.email}
          className="sm:col-span-2"
        />
        <TextField
          name="garage"
          label="Garage Name"
          autoComplete="organization"
          maxLength={120}
          error={errors.garage}
          defaultValue={values.garage}
          className="sm:col-span-2"
        />
        <LocationFields
          inputClass={fieldClass}
          defaults={{ state: values.state, city: values.city, cityOther: values.cityOther }}
          errors={{ state: errors.state, city: errors.city, cityOther: errors.cityOther }}
        />
      </div>

      <ChoiceField name="branches" label="Branches" options={BRANCH_OPTIONS} error={errors.branches} defaultValue={values.branches} />
      <ChoiceField name="volume" label="Vehicles Serviced a Month" options={VOLUME_OPTIONS} error={errors.volume} defaultValue={values.volume} />
      <ChoiceField
        name="plan"
        label="Plan of Interest"
        options={PLAN_OPTIONS}
        optional
        error={errors.plan}
        defaultValue={values.plan ?? planFromUrl}
      />
      <ChoiceField name="demoTime" label="Best Time to Call" options={TIME_OPTIONS} optional error={errors.demoTime} defaultValue={values.demoTime} />

      <MessageField error={errors.message} defaultValue={values.message} />

      {/* Bot filters: a field people never see, and when the form was shown. */}
      <div aria-hidden className="pointer-events-none fixed -left-[9999px] top-0 h-px w-px overflow-hidden opacity-0">
        <label>
          Website
          <input type="text" name="website" tabIndex={-1} autoComplete="off" defaultValue="" />
        </label>
      </div>
      <input ref={shownAt} type="hidden" name="t" defaultValue="" />

      <ConsentField error={errors.consent} defaultChecked={values.consent === "on"} />

      <Button type="submit" size="large" disabled={pending} className="w-full sm:w-auto sm:self-start">
        {pending ? <LoaderCircle aria-hidden className="animate-spin" /> : null}
        {pending ? "Sending" : "Request a Demo"}
      </Button>
    </form>
  );
}

function MessageField({ error, defaultValue }: { error?: string; defaultValue?: string }) {
  const id = useId();
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="txt-compact-small-plus text-ui-fg-base">
        Message <span className="font-normal text-ui-fg-muted">(optional)</span>
      </label>
      <textarea
        id={id}
        name="message"
        rows={4}
        maxLength={1000}
        defaultValue={defaultValue}
        placeholder="Current software, number of bays, anything you want to see in the demo"
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        className={cn(fieldClass, "min-h-24 resize-y py-2.5")}
      />
      <FieldError id={`${id}-error`} message={error} />
    </div>
  );
}

function ConsentField({ error, defaultChecked }: { error?: string; defaultChecked?: boolean }) {
  const id = useId();
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="flex cursor-pointer items-start gap-3 txt-compact-small text-ui-fg-subtle">
        <input
          id={id}
          type="checkbox"
          name="consent"
          required
          defaultChecked={defaultChecked}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          className="mt-0.5 size-4 shrink-0 cursor-pointer rounded-check accent-[var(--bg-interactive)]"
        />
        <span>
          I agree that CarVolf may store these details and contact me by phone, WhatsApp or email about this enquiry.
        </span>
      </label>
      <FieldError id={`${id}-error`} message={error} />
    </div>
  );
}
