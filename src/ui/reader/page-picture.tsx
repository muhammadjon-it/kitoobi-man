"use client";

import { queryOptions, useQuery } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { type CSSProperties, useEffect, useState } from "react";
import { ApiFailure } from "@/data/api";
import { readPicture } from "@/data/picture";
import { Button } from "../button";
import styles from "./reader.module.css";

const A4 = 595 / 842;
const AGAIN = 5_000;

const failureOf = (error: unknown) => (error instanceof ApiFailure ? error : new ApiFailure("internal"));
/** These pass by themselves: the connection returns, the worker draws the page. */
const passes = (error: unknown) => error !== null && (failureOf(error).code === "network" || failureOf(error).extra.preparing === true);

/** Kept in memory while the book is open, never in the storage of the browser (003-D6). */
export const pagePicture = (bookId: number, version: number, n: number) =>
  queryOptions({
    queryKey: [`/api/books/${bookId}/pages/${n}?v=${version}`],
    queryFn: ({ queryKey }) => readPicture(queryKey[0]!),
    staleTime: Infinity,
    gcTime: 10 * 60_000,
    refetchInterval: ({ state }) => (passes(state.error) ? AGAIN : false),
  });

type Props = { bookId: number; version: number; n: number; title: string };

export function PagePicture({ bookId, version, n, title }: Props) {
  const t = useTranslations("reader");
  const common = useTranslations("common");
  const { data, error, refetch } = useQuery(pagePicture(bookId, version, n));
  const [ratio, setRatio] = useState(A4);
  const failure = error && failureOf(error);
  // Signed out, closed or replaced by a new version meanwhile: the page itself knows what to say.
  const changed = !!failure && ["auth_required", "forbidden", "not_found", "conflict"].includes(failure.code);
  useEffect(() => {
    if (changed) window.location.reload();
  }, [changed]);

  const size = { "--ratio": ratio } as CSSProperties;
  if (data) {
    return (
      <div className={styles.page} style={size}>
        {/* eslint-disable-next-line @next/next/no-img-element -- a picture already in memory */}
        <img src={data} alt={t("pageOf", { n, title })} draggable={false} onLoad={({ currentTarget: { naturalWidth, naturalHeight } }) => setRatio(naturalWidth / naturalHeight)} />
      </div>
    );
  }
  if (!failure || changed) {
    return (
      <div className={styles.page} style={size} aria-busy="true">
        <p>{t("pageLoading", { n })}</p>
      </div>
    );
  }
  const why = failure.code === "network" ? "noConnection" : failure.extra.preparing ? "preparing" : "pageFailed";
  return (
    <div className={styles.page} style={size} role="alert">
      <p>{t(why, { n })}</p>
      <Button look="soft" small onClick={() => void refetch()}>
        {common("retry")}
      </Button>
    </div>
  );
}
