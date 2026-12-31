"use client";

import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useRef, useState } from "react";
import { callApi } from "./api";
import { Button } from "./button";
import { Icon } from "./icon";
import styles from "./owner.module.css";
import { ErrorState, SendFailed } from "./states";

type Row = { key: number; title: string; startPage: string };
type Data = { state: "waiting" | "found" | "nothing" | "failed"; pages: number; chapters: { title: string; startPage: number }[]; confirmed: boolean };

let nextKey = 0;
const toRows = (list: Data["chapters"]): Row[] => list.map((c) => ({ key: ++nextKey, title: c.title, startPage: String(c.startPage) }));

export function ChapterEditor({ bookId }: { bookId: number }) {
  const t = useTranslations("owner");
  const router = useRouter();
  const url = `/api/owner/books/${bookId}/chapters`;
  const [data, setData] = useState<Data | null>(null);
  const [rows, setRows] = useState<Row[]>([]);
  const [changed, setChanged] = useState(false);
  const [wrong, setWrong] = useState<Record<string, string>>({});
  // The row that is being changed shows "remove" in place of the pencil.
  const [open, setOpen] = useState<number | null>(null);
  const [notice, setNotice] = useState("");
  const [loadFailed, setLoadFailed] = useState(false);
  const [retry, setRetry] = useState<(() => void) | null>(null);
  // An answer that arrives late must not wipe what the owner has begun to type.
  const typing = useRef(false);

  const load = useCallback(async () => {
    const result = await callApi<Data>(url);
    setLoadFailed(!result.ok);
    if (!result.ok) return;
    setData(result.data);
    if (typing.current) return;
    setRows(toRows(result.data.chapters));
    setChanged(false);
  }, [url]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the state is set after the answer arrives
    void load();
  }, [load]);

  // While AI reads the book and nothing is being typed, ask again now and then.
  const waiting = data?.state === "waiting" && !changed && rows.length === 0;
  useEffect(() => {
    if (!waiting) return;
    const timer = setInterval(() => void load(), 2000);
    return () => clearInterval(timer);
  }, [waiting, load]);

  const edit = (next: Row[]) => {
    typing.current = true;
    setRows(next);
    setChanged(true);
    setNotice("");
  };

  async function send(action: "save" | "confirm" | "ask") {
    setRetry(null);
    setNotice("");
    setWrong({});
    const again = () => setRetry(() => () => void send(action));
    if (action === "ask") {
      const result = await callApi(url, { body: { action: "retry" } });
      return result.ok ? load() : again();
    }
    const chapters = rows.map(({ title, startPage }) => ({ title, startPage: Number(startPage) }));
    let result = changed ? await callApi(url, { method: "PUT", body: { chapters } }) : null;
    if ((!result || result.ok) && action === "confirm") result = await callApi(url, { body: { action: "confirm" } });
    if (result && !result.ok) {
      if (result.error.code !== "validation") return again();
      setWrong(result.error.fields ?? {});
      if (result.error.fields?.chapters) setNotice(t("noChapters"));
      return;
    }
    typing.current = false;
    setOpen(null);
    await load();
    setNotice(t(action === "confirm" ? "chaptersConfirmed" : "saved"));
    router.refresh();
  }

  if (loadFailed) return <ErrorState onRetry={() => void load()} />;
  if (!data) return <p role="status">{t("loading")}</p>;

  const change = (key: number, part: Partial<Row>) => edit(rows.map((row) => (row.key === key ? { ...row, ...part } : row)));

  return (
    <section aria-label={t("chapters")} className={styles.stack}>
      <div className={styles.title}>
        <h2>{t("chapters")}</h2>
        {rows.length > 0 && <span className="muted">{t("chapterCount", { count: rows.length })}</span>}
      </div>
      {data.state === "waiting" && rows.length === 0 && <p role="status">{t("aiWaiting")}</p>}
      {(data.state === "nothing" || data.state === "failed") && rows.length === 0 && (
        <div role="status" className={styles.stack}>
          <p>{t(data.state === "nothing" ? "aiNothing" : "aiFailed")}</p>
          <Button look="outline" small onClick={() => void send("ask")} style={{ alignSelf: "start" }}>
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
            const key = ++nextKey;
            setOpen(key);
            edit([...rows, { key, title: "", startPage: "" }]);
          }}
        >
          <Icon name="plus" size={20} />
          {t("addChapter")}
        </Button>
        {changed && (
          <Button look="soft" small onClick={() => void send("save")}>
            {t("saveChapters")}
          </Button>
        )}
      </div>
      {/* Ticking saves and confirms; any change takes the tick away (015-D4). */}
      <label className={styles.tick}>
        <input type="checkbox" checked={data.confirmed && !changed} disabled={rows.length === 0 || (data.confirmed && !changed)} onChange={() => void send("confirm")} />
        {t("confirmChapters")}
      </label>
      {notice && <p role="status">{notice}</p>}
      {retry && <SendFailed onRetry={retry} />}
    </section>
  );
}
