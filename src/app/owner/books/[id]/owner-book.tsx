"use client";

import { useSuspenseQuery } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { queries } from "@/data/queries";
import button from "@/ui/button.module.css";
import { ChapterEditor } from "@/ui/chapter-editor";
import { Icon } from "@/ui/icon";
import { NewVersion } from "@/ui/new-version";
import styles from "@/ui/owner.module.css";
import { PublishPanel } from "@/ui/publish-panel";
import { VersionList } from "@/ui/version-list";
import { EditBook } from "./edit-book";

/** The page of a book for its owner: the data on the left, the chapters on the right, the versions below. */
export function OwnerBook({ id }: { id: string }) {
  const t = useTranslations();
  const { book, versions } = useSuspenseQuery(queries.ownerBook(id)).data;
  const newest = versions[0]!.id;

  return (
    <PublishPanel
      book={book}
      data={
        <>
          <div className={styles.file}>
            {/* eslint-disable-next-line @next/next/no-img-element -- served by our own checked route */}
            <img src={`/api/books/${id}/cover`} alt={t("owner.coverOf", { title: book.title })} width={600} height={848} />
            <div className={styles.choose}>
              <b>{t("owner.pagesInFile", { pages: book.pages })}</b>
              <a href="#new-version" className={`${button.button} ${button.outline} ${button.small}`}>
                <Icon name="file" size={20} />
                {t("owner.otherFile")}
              </a>
            </div>
          </div>
          <EditBook book={book} />
        </>
      }
      // The chapters belong to the newest version, so a new file starts them anew.
      chapters={<ChapterEditor key={newest} bookId={id} />}
      versions={
        <section className={styles.stack} id="new-version">
          <h2>{t("book.versions")}</h2>
          <VersionList versions={versions} />
          <NewVersion key={newest} bookId={id} />
        </section>
      }
    />
  );
}
