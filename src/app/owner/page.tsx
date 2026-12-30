import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { hasRole } from "@/server/access/roles";
import { currentUser } from "@/server/accounts/current-user";
import { listBooks } from "@/server/catalog/books";
import { ButtonLink } from "@/ui/button";

export default async function OwnerPage() {
  if (!hasRole(await currentUser(), "owner")) return null;
  const t = await getTranslations("common");
  const owner = await getTranslations("owner");
  const books = await listBooks();
  return (
    <>
      <h1>{t("ownerSection")}</h1>
      <p style={{ display: "flex", flexWrap: "wrap", gap: 16, alignItems: "center", marginBlock: 16 }}>
        <ButtonLink href="/owner/books/new">{owner("newBook")}</ButtonLink>
        <Link href="/owner/dictionaries">{owner("dictionaries")}</Link>
        <Link href="/owner/admins">{t("admins")}</Link>
      </p>
      <ul style={{ display: "grid", gap: 10 }}>
        {books.map((book) => (
          <li key={book.id} style={{ borderBottom: "1px solid var(--line)", paddingBottom: 10, overflowWrap: "anywhere" }}>
            <Link href={`/owner/books/${book.id}`}>
              <b>{book.title}</b>
            </Link>{" "}
            <span className="muted">
              {book.author}, {book.year} · {owner(`status.${book.status}`)}
            </span>
          </li>
        ))}
      </ul>
    </>
  );
}
