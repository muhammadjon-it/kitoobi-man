import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { hasRole } from "@/server/access/roles";
import { currentUser } from "@/server/accounts/current-user";
import { findBook } from "@/server/catalog/books";
import { listDictionaries } from "@/server/catalog/dictionaries";
import { allVersions } from "@/server/catalog/versions";
import button from "@/ui/button.module.css";
import { ChapterEditor } from "@/ui/chapter-editor";
import { Icon } from "@/ui/icon";
import { NewVersion } from "@/ui/new-version";
import styles from "@/ui/owner.module.css";
import { PublishPanel } from "@/ui/publish-panel";
import { VersionList } from "@/ui/version-list";
import { EditBook } from "./edit-book";

const written = (value: number | null) => (value === null ? "" : String(value));

export default async function OwnerBookPage({ params }: { params: Promise<{ id: string }> }) {
  if (!hasRole(await currentUser(), "owner")) return null;
  const book = await findBook(Number((await params).id));
  if (!book) notFound();
  const t = await getTranslations("owner");
  const versions = await allVersions(book.id);
  const newest = versions[0]!.id;
  const { id, title, author, lang } = book;

  const data = (
    <>
      <div className={styles.file}>
        {/* eslint-disable-next-line @next/next/no-img-element -- served by our own checked route */}
        <img src={`/api/books/${id}/cover`} alt={t("coverOf", { title })} width={600} height={848} />
        <div className={styles.choose}>
          <b>{t("pagesInFile", { pages: book.pages })}</b>
          <a href="#new-version" className={`${button.button} ${button.outline} ${button.small}`}>
            <Icon name="file" size={20} />
            {t("otherFile")}
          </a>
        </div>
      </div>
      <EditBook
        id={id}
        dictionaries={await listDictionaries()}
        initial={{ title, author, lang, year: written(book.year), categoryId: written(book.categoryId), age: written(book.age), grade: written(book.grade), subjectId: written(book.subjectId) }}
      />
    </>
  );
  const history = (
    <section className={styles.stack} id="new-version">
      <h2>{(await getTranslations("book"))("versions")}</h2>
      <VersionList versions={versions} />
      <NewVersion key={`version-${newest}`} bookId={id} />
    </section>
  );
  // The chapters belong to the newest version, so a new file starts them anew.
  const chapters = <ChapterEditor key={`chapters-${newest}`} bookId={id} />;
  return <PublishPanel bookId={id} title={title} status={book.status} hasPermission={book.hasPermission} data={data} chapters={chapters} versions={history} />;
}
