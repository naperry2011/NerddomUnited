"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";

// In-page dialogs that replace the browser's own confirm and prompt boxes.
// One request at a time: ask() resolves with the typed values, or null if the
// person backed out.

type Field = {
  name: string;
  label: string;
  type?: "text" | "number" | "password";
  value?: string;
  placeholder?: string;
  required?: boolean;
  maxLength?: number;
  mustEqual?: string;
  /** A tall box for longer writing. */
  multiline?: boolean;
  /** Turns the field into a pick-one list. */
  options?: { value: string; label: string }[];
};
type Request = {
  title: string;
  body?: string;
  confirm: string;
  danger?: boolean;
  fields?: Field[];
};
type Ask = (request: Request) => Promise<Record<string, string> | null>;

const DialogContext = createContext<Ask>(async () => null);

export const useAsk = () => useContext(DialogContext);

export function Dialogs({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState<{ request: Request; resolve: (v: Record<string, string> | null) => void } | null>(
    null,
  );
  const [values, setValues] = useState<Record<string, string>>({});
  const ref = useRef<HTMLDialogElement>(null);

  const ask = useCallback<Ask>(
    (request) =>
      new Promise((resolve) => {
        setValues(Object.fromEntries((request.fields ?? []).map((f) => [f.name, f.value ?? ""])));
        setOpen({ request, resolve });
      }),
    [],
  );

  useEffect(() => {
    if (open && !ref.current?.open) ref.current?.showModal();
  }, [open]);

  const close = (result: Record<string, string> | null) => {
    open?.resolve(result);
    ref.current?.close();
    setOpen(null);
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    close(values);
  };

  const request = open?.request;
  const blocked = request?.fields?.some((f) => f.mustEqual !== undefined && values[f.name]?.trim() !== f.mustEqual);

  return (
    <DialogContext.Provider value={ask}>
      {children}
      <dialog
        ref={ref}
        onCancel={(event) => {
          event.preventDefault();
          close(null);
        }}
        className="m-auto w-[min(92vw,30rem)] rounded-2xl border border-card-edge bg-card p-0 text-ink backdrop:bg-night/80"
      >
        {request && (
          <form onSubmit={submit} className="grid gap-5 p-6 sm:p-8">
            <h2 className="display text-2xl sm:text-3xl">{request.title}</h2>
            {request.body && <p className="leading-relaxed text-dim">{request.body}</p>}
            {request.fields?.map((f, i) => (
              <label key={f.name} className="font-semibold">
                {f.label}
                {f.options ? (
                  <select
                    className="mt-2 w-full rounded-lg border border-card-edge bg-room px-4 py-3 text-ink placeholder:text-dim"
                    value={values[f.name] ?? ""}
                    onChange={(e) => setValues((v) => ({ ...v, [f.name]: e.target.value }))}
                  >
                    {f.options.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                ) : f.multiline ? (
                  <textarea
                    className="mt-2 w-full rounded-lg border border-card-edge bg-room px-4 py-3 text-ink placeholder:text-dim"
                    rows={5}
                    value={values[f.name] ?? ""}
                    placeholder={f.placeholder}
                    required={f.required}
                    maxLength={f.maxLength}
                    autoFocus={i === 0}
                    onChange={(e) => setValues((v) => ({ ...v, [f.name]: e.target.value }))}
                  />
                ) : (
                  <input
                    className="mt-2 w-full rounded-lg border border-card-edge bg-room px-4 py-3 text-ink placeholder:text-dim"
                    type={f.type ?? "text"}
                    min={f.type === "number" ? 1 : undefined}
                    value={values[f.name] ?? ""}
                    placeholder={f.placeholder}
                    required={f.required}
                    maxLength={f.maxLength}
                    autoFocus={i === 0}
                    autoComplete={f.type === "password" ? "current-password" : "off"}
                    onChange={(e) => setValues((v) => ({ ...v, [f.name]: e.target.value }))}
                  />
                )}
              </label>
            ))}
            <div className="flex flex-wrap justify-end gap-3">
              <button type="button" className="btn-soft" onClick={() => close(null)}>
                Cancel
              </button>
              <button
                type="submit"
                className={request.danger ? "btn-soft !border-peach !text-peach" : "btn-main"}
                disabled={blocked}
              >
                {request.confirm}
              </button>
            </div>
          </form>
        )}
      </dialog>
    </DialogContext.Provider>
  );
}
