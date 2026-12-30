"use client";

import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useRef, useState } from "react";
import { callApi } from "./api";
import { Button } from "./button";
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
    await load();
    setNotice(t(action === "confirm" ? "chaptersConfirmed" : "saved"));
    router.refresh();
  }

  if (loadFailed) return <ErrorState onRetry={() => void load()} />;
  if (!data) return <p role="status">{t("loading")}</p>;

  return (
    <section aria-label={t("chapters")} style={{ display: "grid", gap: 12, maxWidth: 640, marginBlock: 24 }}>
      <h2>{t("chapters")}</h2>
      {data.state === "waiting" && rows.length === 0 && <p role="status">{t("aiWaiting")}</p>}
      {(data.state === "nothing" || data.state === "failed") && rows.length === 0 && (
        <div role="status" style={{ display: "grid", gap: 8, justifyItems: "start" }}>
          <p>{t(data.state === "nothing" ? "aiNothing" : "aiFailed")}</p>
          <Button look="outline" small onClick={() => void send("ask")}>
            {t("askAgain")}
          </Button>
        </div>
      )}
      <ol style={{ display: "grid", gap: 10, padding: 0 }}>
        {rows.map((row, index) => (
          <li key={row.key} style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
            <input
              aria-label={t("chapterTitle", { n: index + 1 })}
              value={row.title}
              onChange={(e) => edit(rows.map((r) => (r.key === row.key ? { ...r, title: e.target.value } : r)))}
              style={{ flex: "1 1 200px", minWidth: 0 }}
            />
            <input
              aria-label={t("chapterPage", { n: index + 1 })}
              inputMode="numeric"
              value={row.startPage}
              onChange={(e) => edit(rows.map((r) => (r.key === row.key ? { ...r, startPage: e.target.value } : r)))}
              style={{ width: 72 }}
            />
            <Button look="danger" small onClick={() => edit(rows.filter((r) => r.key !== row.key))}>
              {t("removeChapter")}
            </Button>
            {wrong[index] && (
              <small role="alert" style={{ color: "var(--danger)", flexBasis: "100%" }}>
                {t(`chapterErrors.${wrong[index]}`, { pages: data.pages })}
              </small>
            )}
          </li>
        ))}
      </ol>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
        <Button look="outline" onClick={() => edit([...rows, { key: ++nextKey, title: "", startPage: "" }])}>
          {t("addChapter")}
        </Button>
        <Button look="soft" onClick={() => void send("save")} disabled={!changed}>
          {t("save")}
        </Button>
        <Button onClick={() => void send("confirm")} disabled={rows.length === 0 || (data.confirmed && !changed)}>
          {t("confirmChapters")}
        </Button>
      </div>
      {notice && <p role="status">{notice}</p>}
      {retry && <SendFailed onRetry={retry} />}
    </section>
  );
}
