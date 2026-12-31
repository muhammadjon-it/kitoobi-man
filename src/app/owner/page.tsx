import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { hasRole } from "@/server/access/roles";
import { currentUser } from "@/server/accounts/current-user";
import { listBooks } from "@/server/catalog/books";
import { ButtonLink } from "@/ui/button";
import { Icon } from "@/ui/icon";
import styles from "@/ui/owner.module.css";
import { EmptyState } from "@/ui/states";

export default async function OwnerPage() {
  if (!hasRole(await currentUser(), "owner")) return null;
  const t = await getTranslations("common");
  const owner = await getTranslations("owner");
  const books = await listBooks();
  return (
    <>
      <header className={styles.head}>
        <div>
          <h1>{t("ownerBooks")}</h1>
        </div>
        <ButtonLink href="/owner/books/new">
          <Icon name="plus" size={20} />
          {owner("newBook")}
        </ButtonLink>
      </header>
      {books.length === 0 && <EmptyState title={(await getTranslations("book"))("uploadFirst")} />}
      <ul className={`${styles.list} ${styles.books}`}>
        {books.map((book) => (
          <li key={book.id}>
            <Link href={`/owner/books/${book.id}`}>
              {/* eslint-disable-next-line @next/next/no-img-element -- served by our own checked route */}
              <img src={`/api/books/${book.id}/cover`} alt="" width={600} height={848} loading="lazy" />
              <span className={styles.grow}>
                <b>{book.title}</b>
                <br />
                <span className="muted">
                  {book.author}, {book.year}
                </span>
              </span>
            </Link>
            <span className="muted">{owner(`status.${book.status}`)}</span>
          </li>
        ))}
      </ul>
    </>
  );
}
