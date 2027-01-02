import "server-only";
import { dehydrate, HydrationBoundary, type DataTag, type QueryKey } from "@tanstack/react-query";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { cache, type ReactNode } from "react";
import { hasRole, type Needed } from "@/shared/roles";
import { ApiFailure } from "./api";
import { newClient, queries, read } from "./queries";

export const API_URL = process.env.API_URL ?? "http://127.0.0.1:4000";

/** Reads as the visitor, once per page however many parts ask for it. */
const readAsVisitor = cache(async (path: string) => read(path, API_URL, { cookie: (await headers()).get("cookie") ?? "" }));

/** Reads one thing for a page. What does not exist opens the "not found" page. */
export async function load<T>({ queryKey }: { queryKey: DataTag<QueryKey, T, Error> }): Promise<T> {
  try {
    return (await readAsVisitor(String(queryKey[0]))) as T;
  } catch (error) {
    if (error instanceof ApiFailure && error.code === "not_found") notFound();
    throw error;
  }
}

export const currentUser = () => load(queries.me);

/** Closes a page to guests: they see the main page with the window for signing in, and then `next`, this page (018-AC7). */
export async function signedInOr(next: string): Promise<void> {
  if (!(await currentUser())) redirect(`/?next=${encodeURIComponent(next)}`);
}

type Query = { queryKey: DataTag<QueryKey, unknown, Error> };
/** `needs` comes with the address of the page, for a guest who is not signed in yet. */
type Closed = { needs: Needed; at: string } | { needs?: undefined; at?: undefined };
type LoadedProps = Closed & { queries: Query[]; optional?: Query[]; children: ReactNode };

/**
 * Reads what the screen inside shows, so the page is complete before its scripts arrive.
 * With `needs` it shows and reads nothing for anyone else; the layout says why. Without an `optional` part the page works too.
 */
export async function Loaded({ queries: wanted, optional = [], needs, at, children }: LoadedProps) {
  if (needs) {
    await signedInOr(at);
    if (!hasRole(await currentUser(), needs)) return null;
  }
  const client = newClient();
  const take = async (query: Query) => client.setQueryData(query.queryKey, await load(query));
  await Promise.all([...wanted.map(take), ...optional.map((query) => take(query).catch(() => {}))]);
  return <HydrationBoundary state={dehydrate(client)}>{children}</HydrationBoundary>;
}
