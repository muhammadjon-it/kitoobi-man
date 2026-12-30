"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import { type ApiError, callApi } from "./api";
import { changedBy, useTypedEarly } from "./typed-early";

// A failure that is not about what the person typed: the input stays and they may retry.
const RETRYABLE = new Set(["network", "service_down", "internal"]);

export function useApiForm<V extends Record<string, string>, T = unknown>(options: {
  url: string;
  method?: string;
  initial: V;
  /** Fields that are emptied after a failure, such as passwords. */
  secret?: (keyof V & string)[];
  /** Sent with the values but not typed by the person, such as the id of an uploaded file. */
  extra?: Record<string, string>;
  onSuccess?: (data: T) => void;
}) {
  const [values, setValues] = useState<V>(options.initial);
  const [error, setError] = useState<ApiError | null>(null);
  const [pending, setPending] = useState(false);

  const box = useTypedEarly<HTMLFormElement>((typed) => {
    const early = changedBy(typed, options.initial);
    if (early) setValues((current) => ({ ...current, ...early }));
  });

  const set = (name: keyof V & string, value: string) => setValues((current) => ({ ...current, [name]: value }));

  async function send() {
    if (pending) return;
    setPending(true);
    const result = await callApi<T>(options.url, { method: options.method ?? "POST", body: { ...values, ...options.extra } });
    setPending(false);
    if (result.ok) {
      setError(null);
      options.onSuccess?.(result.data);
      return;
    }
    setError(result.error);
    setValues((current) => {
      const next: Record<string, string> = { ...current };
      for (const name of options.secret ?? []) next[name] = "";
      return next as V;
    });
  }

  return {
    values,
    set,
    error,
    fieldError: (name: keyof V & string) => error?.fields?.[name],
    failed: error !== null && RETRYABLE.has(error.code),
    pending,
    field: (name: keyof V & string) => ({
      name,
      value: values[name] ?? "",
      onChange: (event: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => set(name, event.target.value),
    }),
    /** For the <form>. "post" matters while the scripts are not there yet: "get" would put a password into the address. */
    form: {
      ref: box,
      method: "post",
      noValidate: true,
      onSubmit: (event: FormEvent) => {
        event.preventDefault();
        void send();
      },
    },
    retry: () => void send(),
  };
}
