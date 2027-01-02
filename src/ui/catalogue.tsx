"use client";

import { keepPreviousData, useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { ApiFailure } from "@/data/api";
import { queries } from "@/data/queries";
import { useMe } from "@/data/use-me";
import { hasRole } from "@/shared/roles";
import { BookCard } from "./book-card";
import { Button, ButtonLink } from "./button";
import { CatalogFilters } from "./catalog-filters";
import styles from "./catalogue.module.css";
import { ContinueCard } from "./continue-card";
import { asQuery, catalogAddress, NO_FILTERS, readFilters } from "./filter-values";
import { EmptyState, ErrorState } from "./states";

/** The list with its search. The address keeps the choice, so it survives "back" and can be shared. */
export function Catalogue() {
  const t = useTranslations("book");
  const common = useTranslations("common");
  const address = useSearchParams().toString();
  const [filters, setFilters] = useState(() => readFilters(Object.fromEntries(new URLSearchParams(address))));
  const [asked, setAsked] = useState(filters);
  // The address can also change from outside, for example with the link in the menu; then the list follows it.
  const [seen, setSeen] = useState(address);
  if (address !== seen) {
    setSeen(address);
    if (address !== asQuery(asked)) {
      const wanted = readFilters(Object.fromEntries(new URLSearchParams(address)));
      setFilters(wanted);
      setAsked(wanted);
    }
  }
  const { data: dictionaries } = useSuspenseQuery(queries.dictionaries);
  const { data: found, error, refetch } = useQuery({ ...queries.books(asked), placeholderData: keepPreviousData });
  const owner = hasRole(useMe(), "owner");

  // The question and the address follow the typing after a short pause, any other choice at once.
  useEffect(() => {
    if (filters === asked) return;
    const timer = setTimeout(
      () => {
        setAsked(filters);
        window.history.replaceState(null, "", catalogAddress(filters));
      },
      filters.q === asked.q ? 0 : 300,
    );
    return () => clearTimeout(timer);
  }, [filters, asked]);

  return (
    <>
      <header>
        <h1>{common("catalog")}</h1>
        {found && !found.empty && (
          <p className="muted" role="status">
            {t("count", { count: found.books.length })}
          </p>
        )}
      </header>
      {/* A search wants the list. */}
      {!asQuery(filters) && !asQuery(asked) && <ContinueCard />}
      {found?.empty ? (
        <EmptyState title={t("noBooks")}>{owner && <ButtonLink href="/owner/books/new">{t("uploadFirst")}</ButtonLink>}</EmptyState>
      ) : (
        <>
          <CatalogFilters values={filters} dictionaries={dictionaries} onChange={setFilters} />
          {!found ? (
            // Signed out in the meantime: only a fresh page can ask to sign in again.
            error && <ErrorState onRetry={() => (error instanceof ApiFailure && error.code === "auth_required" ? window.location.reload() : void refetch())} />
          ) : found.books.length === 0 ? (
            <EmptyState icon="search" title={t("nothingFound")}>
              <p>{t("nothingFoundHint")}</p>
              <Button look="soft" small onClick={() => setFilters(NO_FILTERS)}>
                {t("reset")}
              </Button>
            </EmptyState>
          ) : (
            <ul className={styles.grid}>
              {found.books.map((book) => (
                <li key={book.id}>
                  <BookCard book={book} />
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </>
  );
}
