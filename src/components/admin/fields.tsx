"use client";

import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { createContext, useContext, useId, type ReactNode } from "react";
import { fieldClass } from "@/components/ui/field";
import { cn } from "@/lib/utils";

/*
 * Form fields bound to a path in the content being edited, e.g. ["hero", "roles", 2].
 * The editor owns the content and the validation errors (keyed by the dotted path); fields read
 * and write through FormContext.
 */

export type Path = readonly (string | number)[];

type Form = {
  value: unknown;
  set: (path: Path, value: unknown) => void;
  errors: ReadonlyMap<string, string>;
};

export const FormContext = createContext<Form | null>(null);

export function getIn(obj: unknown, path: Path): unknown {
  return path.reduce<unknown>((o, k) => (o == null ? undefined : (o as Record<string | number, unknown>)[k]), obj);
}

export function setIn<T>(obj: T, path: Path, value: unknown): T {
  if (!path.length) return value as T;
  const [head, ...rest] = path;
  const copy = (Array.isArray(obj) ? [...obj] : { ...(obj as object) }) as Record<string | number, unknown>;
  copy[head!] = setIn(copy[head!], rest, value);
  return copy as T;
}

function useField<T>(path: Path) {
  const form = useContext(FormContext);
  if (!form) throw new Error("Field outside FormContext");
  const key = path.join(".");
  // Errors on a list itself (too many or too few items) are keyed by the list's path.
  return {
    value: getIn(form.value, path) as T,
    set: (v: unknown) => form.set(path, v),
    error: form.errors.get(key),
    errors: form.errors,
    key,
  };
}

function Label({ htmlFor, children, hint }: { htmlFor?: string; children: ReactNode; hint?: string }) {
  return (
    <div className="flex flex-col gap-0.5">
      <label htmlFor={htmlFor} className="txt-compact-small-plus text-ui-fg-base">
        {children}
      </label>
      {hint ? <p className="txt-compact-xsmall text-ui-fg-muted">{hint}</p> : null}
    </div>
  );
}

function ErrorText({ id, message }: { id: string; message?: string }) {
  return message ? (
    <p id={id} className="txt-compact-xsmall text-ui-fg-error">
      {message}
    </p>
  ) : null;
}

export function TextField({
  path,
  label,
  hint,
  max,
  multiline,
  placeholder,
}: {
  path: Path;
  label: string;
  hint?: string;
  max: number;
  multiline?: boolean;
  placeholder?: string;
}) {
  const id = useId();
  const { value, set, error } = useField<string>(path);
  const text = value ?? "";
  const common = {
    id,
    value: text,
    placeholder,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error ? `${id}-error` : undefined,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => set(e.target.value),
  };
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-end justify-between gap-3">
        <Label htmlFor={id} hint={hint}>
          {label}
        </Label>
        <span className={cn("txt-compact-xsmall txt-numeric", text.length > max ? "text-ui-fg-error" : "text-ui-fg-muted")}>
          {text.length}/{max}
        </span>
      </div>
      {multiline ? (
        <textarea {...common} rows={3} className={cn(fieldClass, "min-h-20 resize-y py-2")} />
      ) : (
        <input {...common} type="text" className={cn(fieldClass, "h-10")} />
      )}
      <ErrorText id={`${id}-error`} message={error} />
    </div>
  );
}

export function NumberField({
  path,
  label,
  hint,
  nullable,
  suffix,
}: {
  path: Path;
  label: string;
  hint?: string;
  /** Empty means null (e.g. a "Custom" price). */
  nullable?: boolean;
  suffix?: string;
}) {
  const id = useId();
  const { value, set, error } = useField<number | null>(path);
  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={id} hint={hint}>
        {label}
      </Label>
      <div className="flex items-center gap-2">
        <input
          id={id}
          type="number"
          inputMode="decimal"
          value={value ?? ""}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          onChange={(e) => {
            const raw = e.target.value;
            set(raw === "" ? (nullable ? null : 0) : Number(raw));
          }}
          className={cn(fieldClass, "h-10 max-w-48 txt-numeric")}
        />
        {suffix ? <span className="txt-compact-small text-ui-fg-muted">{suffix}</span> : null}
      </div>
      <ErrorText id={`${id}-error`} message={error} />
    </div>
  );
}

export function Toggle({ path, label, hint }: { path: Path; label: string; hint?: string }) {
  const id = useId();
  const { value, set } = useField<boolean>(path);
  return (
    <div className="flex items-start gap-3">
      <input
        id={id}
        type="checkbox"
        checked={Boolean(value)}
        onChange={(e) => set(e.target.checked)}
        className="mt-0.5 size-4 shrink-0 cursor-pointer accent-[var(--bg-interactive)]"
      />
      <Label htmlFor={id} hint={hint}>
        {label}
      </Label>
    </div>
  );
}

export function SelectField({
  path,
  label,
  options,
}: {
  path: Path;
  label: string;
  options: readonly { value: string; label: string }[];
}) {
  const id = useId();
  const { value, set, error } = useField<string>(path);
  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      <select
        id={id}
        value={value}
        aria-invalid={error ? true : undefined}
        onChange={(e) => set(e.target.value)}
        className={cn(fieldClass, "h-10")}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <ErrorText id={`${id}-error`} message={error} />
    </div>
  );
}

/**
 * A list of items. `fixed` lists keep their length (the layout is built for it) and only edit
 * the items; others can add, remove and reorder within min and max.
 */
export function ListField<T>({
  path,
  label,
  hint,
  itemLabel,
  min = 0,
  max,
  fixed,
  make,
  children,
}: {
  path: Path;
  label: string;
  hint?: string;
  itemLabel: (item: T, i: number) => string;
  min?: number;
  max?: number;
  fixed?: boolean;
  make?: () => T;
  children: (i: number) => ReactNode;
}) {
  const { value, set, error } = useField<T[]>(path);
  const items = value ?? [];
  const move = (from: number, to: number) => {
    const next = [...items];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item!);
    set(next);
  };
  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="mb-1 flex w-full flex-col gap-0.5">
        <span className="txt-compact-small-plus text-ui-fg-base">
          {label}
          {!fixed ? <span className="font-normal text-ui-fg-muted"> ({items.length}{max ? ` of up to ${max}` : ""})</span> : null}
        </span>
        {hint ? <span className="txt-compact-xsmall text-ui-fg-muted">{hint}</span> : null}
      </legend>
      {error ? <p className="txt-compact-xsmall text-ui-fg-error">{error}</p> : null}
      <ol className="flex flex-col gap-3">
        {items.map((item, i) => (
          <li key={i} className="flex flex-col gap-4 rounded-card hairline border-ui-border-base bg-ui-bg-subtle p-4">
            <div className="flex items-center justify-between gap-2">
              <p className="txt-compact-small-plus text-ui-fg-subtle">
                {i + 1}. {itemLabel(item, i) || "Untitled"}
              </p>
              {!fixed ? (
                <div className="flex gap-1">
                  <IconButton label="Move up" disabled={i === 0} onClick={() => move(i, i - 1)}>
                    <ArrowUp />
                  </IconButton>
                  <IconButton label="Move down" disabled={i === items.length - 1} onClick={() => move(i, i + 1)}>
                    <ArrowDown />
                  </IconButton>
                  <IconButton label="Remove" disabled={items.length <= min} onClick={() => set(items.filter((_, j) => j !== i))}>
                    <Trash2 />
                  </IconButton>
                </div>
              ) : null}
            </div>
            {children(i)}
          </li>
        ))}
      </ol>
      {!fixed && make ? (
        <button
          type="button"
          disabled={max !== undefined && items.length >= max}
          onClick={() => set([...items, make()])}
          className="inline-flex h-9 w-fit items-center gap-2 rounded-control hairline border-ui-border-strong px-3 txt-compact-small-plus text-ui-fg-base hover:bg-ui-bg-base-hover disabled:opacity-40"
        >
          <Plus className="size-4" aria-hidden />
          Add
        </button>
      ) : null}
    </fieldset>
  );
}

function IconButton({ label, disabled, onClick, children }: { label: string; disabled?: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className="flex size-8 items-center justify-center rounded-control text-ui-fg-subtle hover:bg-ui-bg-base-hover hover:text-ui-fg-base disabled:opacity-30 [&_svg]:size-4"
    >
      {children}
    </button>
  );
}

/** A group of fields with a heading. */
export function Group({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-5 rounded-card hairline border-ui-border-base bg-ui-bg-base p-5 sm:p-6">
      <div className="flex flex-col gap-1">
        <h2 className="h2-core text-ui-fg-base">{title}</h2>
        {description ? <p className="txt-small text-ui-fg-subtle">{description}</p> : null}
      </div>
      {children}
    </section>
  );
}
