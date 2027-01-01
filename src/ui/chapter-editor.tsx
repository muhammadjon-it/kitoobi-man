"use client";

import { useMutation, useSuspenseQuery } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { useState } from "react";
import type { Chapters } from "@/data/answers";
import { type ApiFailure, callApi } from "@/data/api";
import { queries } from "@/data/queries";
import { Button } from "./button";
import { Icon } from "./icon";
import styles from "./owner.module.css";
import { SendFailed } from "./states";
import { RETRYABLE } from "./use-api-form";

type Row = { key: number; title: string; startPage: string };
type Action = "save" | "confirm" | "ask";

/** AI is still reading the book and nobody has typed chapters meanwhile. */
const isWaiting = (data?: Chapters) => data?.state === "waiting" && data.chapters.length === 0;

export function ChapterEditor({ bookId }: { bookId: string }) {
  const t = useTranslations("owner");
  const { data } = useSuspenseQuery({ ...queries.chapters(bookId), refetchInterval: ({ state }) => isWaiting(state.data) && 2000 });
  // What the owner has begun to change; an answer that arrives late does not touch it.
  const [draft, setDraft] = useState<Row[] | null>(null);
  const rows = draft ?? data.chapters.map(({ title, startPage }, key) => ({ key, title, startPage: String(startPage) }));
  // The row that is being changed shows "remove" in place of the pencil.
  const [open, setOpen] = useState<number | null>(null);

  const url = `/api/owner/books/${bookId}/chapters`;
  const { mutate: send, reset, variables: action, isSuccess, error } = useMutation<void, ApiFailure, Action>({
    mutationFn: async (action) => {
      if (action === "ask") return callApi(url, { body: { action: "retry" } });
      const chapters = draft?.map(({ title, startPage }) => ({ title, startPage: Number(startPage) }));
      if (chapters) await callApi(url, { method: "PUT", body: { chapters } });
      if (action === "confirm") await callApi(url, { body: { action: "confirm" } });
    },
    onSuccess: (_, action) => {
      if (action === "ask") return;
      setDraft(null);
      setOpen(null);
    },
  });
  const wrong = error?.fields ?? {};
  const notice = wrong.chapters ? t("noChapters") : isSuccess && action !== "ask" ? t(action === "confirm" ? "chaptersConfirmed" : "saved") : "";
  const confirmed = data.confirmed && !draft;

  const edit = (next: Row[]) => {
    setDraft(next);
    // The answer to the list as it was before says nothing about this one.
    reset();
  };
  const change = (key: number, part: Partial<Row>) => edit(rows.map((row) => (row.key === key ? { ...row, ...part } : row)));

  return (
    <section aria-label={t("chapters")} className={styles.stack}>
      <div className={styles.title}>
        <h2>{t("chapters")}</h2>
        {rows.length > 0 && <span className="muted">{t("chapterCount", { count: rows.length })}</span>}
      </div>
      {isWaiting(data) && !draft && <p role="status">{t("aiWaiting")}</p>}
      {(data.state === "nothing" || data.state === "failed") && rows.length === 0 && (
        <div role="status" className={styles.stack}>
          <p>{t(data.state === "nothing" ? "aiNothing" : "aiFailed")}</p>
          <Button look="outline" small onClick={() => send("ask")} style={{ alignSelf: "start" }}>
            {t("askAgain")}
          </Button>
        </div>
      )}
      <ol className={styles.list}>
        {rows.map((row, index) => (
          <li key={row.key} className={styles.chapter}>
            <input
              id={`chapter-${row.key}`}
              aria-label={t("chapterTitle", { n: index + 1 })}
              aria-invalid={wrong[index] === "title" || undefined}
              value={row.title}
              onFocus={() => setOpen(row.key)}
              onChange={(e) => change(row.key, { title: e.target.value })}
            />
            <span className={styles.page}>
              {t("pageShort")}
              <input
                aria-label={t("chapterPage", { n: index + 1 })}
                aria-invalid={wrong[index] === "page" || undefined}
                inputMode="numeric"
                value={row.startPage}
                onFocus={() => setOpen(row.key)}
                onChange={(e) => change(row.key, { startPage: e.target.value })}
              />
            </span>
            {open === row.key ? (
              <button key="remove" type="button" className={styles.icon} aria-label={`${t("removeChapter")}: ${index + 1}`} title={t("removeChapter")} onClick={() => edit(rows.filter((r) => r.key !== row.key))}>
                <Icon name="cross" size={19} />
              </button>
            ) : (
              <button key="edit" type="button" className={styles.icon} aria-label={t("editChapter", { n: index + 1 })} onClick={() => document.getElementById(`chapter-${row.key}`)?.focus()}>
                <Icon name="pencil" size={19} />
              </button>
            )}
            {wrong[index] && <small role="alert">{t(`chapterErrors.${wrong[index]}`, { pages: data.pages })}</small>}
          </li>
        ))}
      </ol>
      <div className={styles.actions}>
        <Button
          look="outline"
          small
          onClick={() => {
            const key = Math.max(-1, ...rows.map((row) => row.key)) + 1;
            setOpen(key);
            edit([...rows, { key, title: "", startPage: "" }]);
          }}
        >
          <Icon name="plus" size={20} />
          {t("addChapter")}
        </Button>
        {draft && (
          <Button look="soft" small onClick={() => send("save")}>
            {t("saveChapters")}
          </Button>
        )}
      </div>
      {/* Ticking saves and confirms; any change takes the tick away (015-D4). */}
      <label className={styles.tick}>
        <input type="checkbox" checked={confirmed} disabled={rows.length === 0 || confirmed} onChange={() => send("confirm")} />
        {t("confirmChapters")}
      </label>
      {notice && <p role="status">{notice}</p>}
      {error && RETRYABLE.has(error.code) && <SendFailed code={error.code} onRetry={() => send(action!)} />}
    </section>
  );
}
