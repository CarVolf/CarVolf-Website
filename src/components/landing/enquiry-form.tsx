"use client";

import { CircleCheck, LoaderCircle } from "lucide-react";
import { useActionState, useEffect, useId, useRef } from "react";
import { preloadEnquiryForm, submitEnquiry } from "@/lib/submit-enquiry";
import { LocationFields } from "@/components/landing/location-fields";
import { Button } from "@/components/ui/button";
import {
  type EnquiryField,
  type EnquiryState,
} from "@/lib/enquiry";
import { cn } from "@/lib/utils";

type FormState = EnquiryState & { attempt: number };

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
      key={state.attempt}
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
