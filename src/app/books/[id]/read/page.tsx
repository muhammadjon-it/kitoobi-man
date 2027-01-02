import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import type { Reading } from "@/data/answers";
import { ApiFailure } from "@/data/api";
import { queries } from "@/data/queries";
import { load, signedInOr } from "@/data/server";
import { AppShell } from "@/ui/app-shell";
import { ButtonLink } from "@/ui/button";
import { showDate } from "@/ui/dates";
import { Reader } from "@/ui/reader/reader";
import { State } from "@/ui/states";

type Props = { params: Promise<{ id: string }> };
type Refused = { reasons: { code: string; age?: number }[]; opens?: string };

/** The book, or why it is closed to this person. */
async function reading(id: string): Promise<Reading | Refused> {
  await signedInOr(`/books/${encodeURIComponent(id)}/read`);
  try {
    return await load(queries.reading(id));
  } catch (error) {
    if (error instanceof ApiFailure && error.code === "forbidden") return error.extra as Refused;
    throw error;
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const answer = await reading((await params).id);
  return "book" in answer ? { title: answer.book.title } : {};
}

export default async function ReadPage({ params }: Props) {
  const { id } = await params;
  const answer = await reading(id);
  if ("book" in answer) return <Reader id={id} title={answer.book.title} />;

  const [reason] = answer.reasons;
  const t = await getTranslations("reader");
  const common = await getTranslations("common");
  return (
    <AppShell>
      {reason?.code === "age" ? (
        <State page icon="lock" title={t("tooYoung", { age: reason.age! })}>
          {answer.opens && <p>{t("opens", { day: showDate(answer.opens) })}</p>}
          <ButtonLink href="/catalog" look="soft">
            {common("toCatalog")}
          </ButtonLink>
        </State>
      ) : (
        <State page icon="book" title={t("unavailable")}>
          <p>{t("placeKept")}</p>
          <ButtonLink href="/my-books" look="soft">
            {common("myBooks")}
          </ButtonLink>
        </State>
      )}
    </AppShell>
  );
}
