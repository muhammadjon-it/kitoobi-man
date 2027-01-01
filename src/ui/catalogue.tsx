"use client";

import { keepPreviousData, useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { queries } from "@/data/queries";
import { useMe } from "@/data/use-me";
import { hasRole } from "@/shared/roles";
import { BookCard } from "./book-card";
import { Button, ButtonLink } from "./button";
import { CatalogFilters } from "./catalog-filters";
import styles from "./catalogue.module.css";
import { asQuery, catalogAddress, type FilterValues, NO_FILTERS, readFilters } from "./filter-values";
import { EmptyState, ErrorState } from "./states";

/** The list with its search. The address keeps the choice, so it survives "back" and can be shared. */
export function Catalogue({ initial }: { initial: FilterValues }) {
  const t = useTranslations("book");
  const common = useTranslations("common");
  const [filters, setFilters] = useState(initial);
  // The question follows the typing after a short pause.
  const [asked, setAsked] = useState(initial);
  // The address can also change from outside, for example with the link in the menu; then the list follows it.
  const address = useSearchParams().toString();
  const [seen, setSeen] = useState(address);
  if (address !== seen) {
    setSeen(address);
    if (address !== asQuery(asked)) {
      const wanted = readFilters(Object.fromEntries(new URLSearchParams(address)));
      setFilters(wanted);
      setAsked(wanted);
    }
  }
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const { data: dictionaries } = useSuspenseQuery(queries.dictionaries);
  const { data: found, refetch } = useQuery({ ...queries.books(asked), placeholderData: keepPreviousData });
  const owner = hasRole(useMe(), "owner");

  useEffect(() => () => clearTimeout(timer.current), []);

  function change(values: FilterValues) {
    const typing = values.q !== filters.q;
    setFilters(values);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      setAsked(values);
      window.history.replaceState(null, "", catalogAddress(values));
    }, typing ? 300 : 0);
  }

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
      {found?.empty ? (
        <EmptyState title={t("noBooks")}>{owner && <ButtonLink href="/owner/books/new">{t("uploadFirst")}</ButtonLink>}</EmptyState>
      ) : (
        <>
          <CatalogFilters values={filters} dictionaries={dictionaries} onChange={change} />
          {!found ? (
            <ErrorState onRetry={() => void refetch()} />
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
