"use client";

import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import type { Card } from "@/server/catalog/search";
import { callApi } from "./api";
import { BookCard } from "./book-card";
import type { Dictionaries } from "./book-form";
import { Button, ButtonLink } from "./button";
import { CatalogFilters } from "./catalog-filters";
import styles from "./catalogue.module.css";
import { catalogAddress, NO_FILTERS, type FilterValues } from "./filter-values";
import { EmptyState, ErrorState } from "./states";

type Found = { books: Card[]; empty: boolean };

/** The list with its search. The address keeps the choice, so it survives "back" and can be shared. */
export function Catalogue({ initial, initialFilters, dictionaries, owner }: { initial: Found; initialFilters: FilterValues; dictionaries: Dictionaries; owner: boolean }) {
  const t = useTranslations("book");
  const common = useTranslations("common");
  const [filters, setFilters] = useState(initialFilters);
  const [found, setFound] = useState(initial);
  const [failed, setFailed] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  // Only the answer to the newest question is shown.
  const asked = useRef(0);

  useEffect(() => () => clearTimeout(timer.current), []);

  async function load(values: FilterValues) {
    const number = ++asked.current;
    const query = new URLSearchParams(Object.entries(values).filter(([, value]) => value.trim()));
    const result = await callApi<Found>(`/api/books?${query}`);
    if (number !== asked.current) return;
    setFailed(!result.ok);
    if (!result.ok) return;
    setFound(result.data);
    window.history.replaceState(null, "", catalogAddress(values));
  }

  function change(values: FilterValues, wait = 0) {
    setFilters(values);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => void load(values), wait);
  }

  return (
    <>
      <header>
        <h1>{common("catalog")}</h1>
        {!found.empty && !failed && (
          <p className="muted" role="status">
            {t("count", { count: found.books.length })}
          </p>
        )}
      </header>
      {found.empty ? (
        <EmptyState title={t("noBooks")}>{owner && <ButtonLink href="/owner/books/new">{t("uploadFirst")}</ButtonLink>}</EmptyState>
      ) : (
        <>
          <CatalogFilters values={filters} dictionaries={dictionaries} onChange={(values) => change(values, values.q === filters.q ? 0 : 300)} />
          {failed ? (
            <ErrorState onRetry={() => void load(filters)} />
          ) : found.books.length === 0 ? (
            <EmptyState icon="search" title={t("nothingFound")}>
              <p>{t("nothingFoundHint")}</p>
              <Button look="soft" small onClick={() => change(NO_FILTERS)}>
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
