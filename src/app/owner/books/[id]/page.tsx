import Link from "next/link";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { hasRole } from "@/server/access/roles";
import { currentUser } from "@/server/accounts/current-user";
import { findBook } from "@/server/catalog/books";
import { allVersions } from "@/server/catalog/versions";
import { ChapterEditor } from "@/ui/chapter-editor";
import { NewVersion } from "@/ui/new-version";
import { PublishPanel } from "@/ui/publish-panel";
import { VersionList } from "@/ui/version-list";

export default async function OwnerBookPage({ params }: { params: Promise<{ id: string }> }) {
  if (!hasRole(await currentUser(), "owner")) return null;
  const book = await findBook(Number((await params).id));
  if (!book) notFound();
  const t = await getTranslations("owner");
  const versions = await allVersions(book.id);
  const newest = versions[0]!.id;
  return (
    <>
      <h1>{book.title}</h1>
      <p className="muted">
        {book.author}, {book.year} · {book.age}+ · {t(`status.${book.status}`)}
      </p>
      <p>
        <Link href={`/owner/books/${book.id}/edit`} style={{ color: "var(--blue)", fontWeight: 600 }}>
          {t("editBook")}
        </Link>
      </p>
      {/* eslint-disable-next-line @next/next/no-img-element -- served by our own checked route */}
      <img src={`/api/books/${book.id}/cover`} alt={t("coverOf", { title: book.title })} width={240} style={{ borderRadius: 10, border: "1px solid var(--line)" }} />
      {/* The chapters belong to the newest version, so a new file starts them anew. */}
      <ChapterEditor key={`chapters-${newest}`} bookId={book.id} />
      <PublishPanel bookId={book.id} status={book.status} hasPermission={book.hasPermission} />
      <section style={{ display: "grid", gap: 16, maxWidth: 640, marginBlock: 24 }}>
        <h2>{(await getTranslations("book"))("versions")}</h2>
        <VersionList versions={versions} />
        <NewVersion key={`version-${newest}`} bookId={book.id} />
      </section>
    </>
  );
}
