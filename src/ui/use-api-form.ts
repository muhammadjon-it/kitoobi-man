"use client";

import { useMutation } from "@tanstack/react-query";
import { useState, type ChangeEvent, type FormEvent } from "react";
import { type ApiFailure, callApi } from "@/data/api";
import { changedBy, useTypedEarly } from "./typed-early";

// A failure that is not about what the person typed: the input stays and they may retry.
export const RETRYABLE = new Set(["network", "service_down", "internal", "auth_required", "forbidden"]);

type Fields = Record<string, string>;

export function useApiForm<V extends Fields, T = unknown>(options: {
  url: string;
  method?: string;
  initial: V;
  /** Fields that are emptied after a failure, such as passwords. */
  secret?: (keyof V & string)[];
  /** Sent with the values but not typed by the person, such as the id of an uploaded file. */
  extra?: Fields;
  onSuccess?: (data: T) => void;
}) {
  const [values, setValues] = useState<V>(options.initial);
  const change = (part: Fields) => setValues((current) => ({ ...current, ...part }));
  const { mutate, isPending, error } = useMutation<T, ApiFailure>({
    mutationFn: () => callApi<T>(options.url, { method: options.method ?? "POST", body: { ...values, ...options.extra } }),
    onSuccess: options.onSuccess,
    onError: () => change(Object.fromEntries((options.secret ?? []).map((name) => [name, ""]))),
  });
  const send = () => {
    if (!isPending) mutate();
  };

  const box = useTypedEarly<HTMLFormElement>((typed) => {
    const early = changedBy(typed, options.initial);
    if (early) change(early);
  });

  /** A cleared password must be typed again first: sent empty, it would count as a mistake. */
  const retry = () => {
    const empty = options.secret?.find((name) => !values[name]);
    if (empty) box.current?.querySelector<HTMLInputElement>(`[name="${empty}"]`)?.focus();
    else send();
  };

  return {
    values,
    /** Empties the form, for one that is used again and again. */
    clear: () => setValues(options.initial),
    error,
    fieldError: (name: keyof V & string) => error?.fields[name],
    // On the sign-in form itself "auth_required" means a wrong password, which the form says in its own words.
    failed: error !== null && RETRYABLE.has(error.code) && !(error.code === "auth_required" && options.url === "/api/auth/login"),
    pending: isPending,
    field: (name: keyof V & string) => ({
      name,
      value: values[name] ?? "",
      onChange: (event: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => change({ [name]: event.target.value }),
    }),
    /** For the <form>. "post" matters while the scripts are not there yet: "get" would put a password into the address. */
    form: {
      ref: box,
      method: "post",
      noValidate: true,
      onSubmit: (event: FormEvent) => {
        event.preventDefault();
        send();
      },
    },
    retry,
  };
}
