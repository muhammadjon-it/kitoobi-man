"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { type CSSProperties, type ReactNode, useEffect, useRef, useState } from "react";
import type { Reading } from "@/data/answers";
import { queries } from "@/data/queries";
import { Icon } from "../icon";
import { ErrorState } from "../states";
import { GoTo } from "./go-to";
import { PagePicture, pagePicture } from "./page-picture";
import { chapterAt, nextPage, previousPage, viewAt } from "./pager";
import styles from "./reader.module.css";
import { useReloadWhenClosed } from "./use-closed";
import { usePlace } from "./use-place";
import { useTurning } from "./use-turning";
import { useTwoPages } from "./use-two-pages";

const ZOOMS = [1, 1.5, 2, 3];
const AHEAD = 4;

/** Opens the book anew each time it is shown: the place may have moved on another device (003-AC20). */
export function Reader({ id, title }: { id: string; title: string }) {
  const t = useTranslations("reader");
  const { data, error, refetch, isFetchedAfterMount } = useQuery({ ...queries.reading(id), gcTime: 0, staleTime: Infinity, refetchOnMount: "always" });
  const closed = useReloadWhenClosed(error);
  // After "Back" the older answer may still be in the memory for a moment; its place would be saved as the newest.
  if (data && isFetchedAfterMount && !error) return <OpenBook reading={data} />;
  return (
    <Frame id={id} title={title}>
      <div className={styles.wait}>{error && !closed ? <ErrorState title={t("bookFailed")} onRetry={() => void refetch()} /> : <p role="status">{t("loading")}</p>}</div>
    </Frame>
  );
}

function Frame({ id, title, chapter, tools, children }: { id: string | number; title: string; chapter?: string; tools?: ReactNode; children: ReactNode }) {
  const t = useTranslations("reader");
  return (
    <main className={styles.reader}>
      <header className={styles.top}>
        <Link href={`/books/${id}`} className={styles.icon} aria-label={t("toBook")}>
          <Icon name="back" size={26} />
        </Link>
        <div className={styles.title}>
          <h1>{title}</h1>
          {chapter && <p>{chapter}</p>}
        </div>
        {tools}
      </header>
      {children}
    </main>
  );
}

function OpenBook({ reading: { book, version, pages, chapters, place } }: { reading: Reading }) {
  const t = useTranslations("reader");
  const client = useQueryClient();
  const two = useTwoPages();
  const [page, setPage] = useState(place.page);
  const [zoom, setZoom] = useState(0);
  const [noted, setNoted] = useState(!place.updated);
  const stage = useRef<HTMLDivElement>(null);

  const view = viewAt(page, pages, two);
  const shown = view.page === view.through ? [view.page] : [view.page, view.through];
  const chapter = chapterAt(chapters, page);
  const back = () => setPage(previousPage(view, pages, two));
  /** The arrow keys turn pages again right after a page or chapter was chosen. */
  const goTo = (n: number) => {
    setPage(n);
    stage.current?.focus({ preventScroll: true });
  };
  const forward = () => setPage(nextPage(view, pages));
  const turning = useTurning({ back, forward, zoomed: zoom > 0, stage });
  // The page the person came to, not the left one beside it: opening the book on a wider screen must not move the place.
  usePlace(book.id, version, { page, through: view.through });

  useEffect(() => {
    stage.current?.scrollTo(0, 0);
    // The next pages wait in memory, so a turn shows them at once.
    for (let n = view.through + 1; n <= Math.min(view.through + AHEAD, pages); n++) void client.prefetchQuery(pagePicture(book.id, version, n));
    if (view.page > 1) void client.prefetchQuery(pagePicture(book.id, version, view.page - 1));
  }, [client, book.id, version, pages, view.page, view.through]);

  return (
    <Frame
      id={book.id}
      title={book.title}
      chapter={chapters[chapter]?.title}
      tools={
        <div className={styles.zoom} role="group" aria-label={t("zoom")}>
          <button type="button" className={styles.icon} aria-label={t("smaller")} disabled={zoom === 0} onClick={() => setZoom(zoom - 1)}>
            <Icon name="minus" size={22} />
          </button>
          <output>{ZOOMS[zoom]! * 100}%</output>
          <button type="button" className={styles.icon} aria-label={t("larger")} disabled={zoom === ZOOMS.length - 1} onClick={() => setZoom(zoom + 1)}>
            <Icon name="plus" size={22} />
          </button>
        </div>
      }
    >
      {!noted && (
        <div className={styles.note} role="status">
          <p>{t("updated")}</p>
          <button type="button" onClick={() => setNoted(true)}>
            {t("closeNote")}
          </button>
        </div>
      )}
      <div className={zoom > 0 ? `${styles.desk} ${styles.large}` : styles.desk}>
        <button type="button" className={styles.turn} aria-label={t("previous")} disabled={view.page === 1} onClick={back}>
          <Icon name="back" size={24} />
        </button>
        <div
          ref={stage}
          className={zoom > 0 ? `${styles.stage} ${styles.zoomed}` : styles.stage}
          style={{ "--columns": two ? 2 : 1, "--zoom": ZOOMS[zoom] } as CSSProperties}
          onContextMenu={(event) => event.preventDefault()}
          tabIndex={-1}
          data-stage
          {...turning}
        >
          <div className={styles.spread}>
            {shown.map((n) => (
              <PagePicture key={n} bookId={book.id} version={version} n={n} title={book.title} />
            ))}
          </div>
        </div>
        <button type="button" className={styles.turn} aria-label={t("next")} disabled={view.through === pages} onClick={forward}>
          <Icon name="next" size={24} />
        </button>
      </div>
      <footer className={styles.bottom}>
        <p className={styles.place} aria-live="polite">
          {t("place", { shown: shown.join("–"), total: pages })}
        </p>
        <div className={styles.bar} aria-hidden="true">
          <i style={{ width: `${(view.through / pages) * 100}%` }} />
        </div>
        <GoTo pages={pages} chapters={chapters} chapter={chapter} onGo={goTo} />
      </footer>
    </Frame>
  );
}
