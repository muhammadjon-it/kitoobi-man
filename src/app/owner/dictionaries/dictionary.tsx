"use client";

import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { Button } from "@/ui/button";
import { Field } from "@/ui/field";
import styles from "@/ui/owner.module.css";
import { SendFailed } from "@/ui/states";
import { useApiForm } from "@/ui/use-api-form";

export type Entry = { id: number; nameTg: string; nameRu: string; nameEn: string };

function EntryForm({ kind, entry, onDone }: { kind: string; entry?: Entry; onDone?: () => void }) {
  const t = useTranslations("owner");
  const router = useRouter();
  const empty = { id: "", nameTg: "", nameRu: "", nameEn: "" };
  const form = useApiForm<Record<string, string>>({
    url: `/api/owner/${kind}`,
    method: entry ? "PATCH" : "POST",
    initial: entry ? { id: String(entry.id), nameTg: entry.nameTg, nameRu: entry.nameRu, nameEn: entry.nameEn } : empty,
    onSuccess: () => {
      if (!entry) for (const [name, value] of Object.entries(empty)) form.set(name, value);
      router.refresh();
      onDone?.();
    },
  });
  const field = (name: "nameTg" | "nameRu" | "nameEn") => {
    const problem = form.fieldError(name);
    return <Field label={t(name)} error={problem ? t(`dictionaryErrors.${problem}`) : undefined} {...form.field(name)} />;
  };

  return (
    <form {...form.form} className={styles.stack} style={{ width: "100%", padding: "10px 0" }}>
      {field("nameTg")}
      {field("nameRu")}
      {field("nameEn")}
      {form.failed && <SendFailed onRetry={form.retry} />}
      <div className={styles.actions}>
        <Button type="submit" disabled={form.pending}>
          {t(entry ? "save" : "add")}
        </Button>
        {onDone && (
          <Button look="outline" onClick={onDone}>
            {t("cancel")}
          </Button>
        )}
      </div>
    </form>
  );
}

export function Dictionary({ kind, title, entries }: { kind: "categories" | "subjects"; title: string; entries: Entry[] }) {
  const t = useTranslations("owner");
  const [editing, setEditing] = useState<number | null>(null);

  return (
    <section aria-label={title} className={styles.stack}>
      <h2>{title}</h2>
      <ul className={styles.list}>
        {entries.map((entry) => (
          <li key={entry.id} style={{ paddingBlock: 6 }}>
            {editing === entry.id ? (
              <EntryForm kind={kind} entry={entry} onDone={() => setEditing(null)} />
            ) : (
              <>
                <span className={styles.grow}>
                  <b>{entry.nameTg}</b>
                  <br />
                  <span className="muted">
                    {entry.nameRu} · {entry.nameEn}
                  </span>
                </span>
                <Button look="outline" small onClick={() => setEditing(entry.id)}>
                  {t("rename")}
                </Button>
              </>
            )}
          </li>
        ))}
      </ul>
      <EntryForm kind={kind} />
    </section>
  );
}
