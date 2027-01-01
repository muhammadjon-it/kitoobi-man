import { MutationCache, QueryClient, queryOptions } from "@tanstack/react-query";
import { asQuery, type FilterValues } from "@/ui/filter-values";
import type * as Answers from "./answers";
import { ApiFailure, callApi } from "./api";

const from = <T>(path: string) => queryOptions<T>({ queryKey: [path] });

/** Everything the screens read. The address is the key, so the same data is never loaded twice. */
export const queries = {
  me: from<Answers.Me | null>("/api/me"),
  mainPage: from<Answers.MainPage>("/api/main-page"),
  dictionaries: from<Answers.Dictionaries>("/api/dictionaries"),
  books: (filters: Partial<FilterValues>) => from<Answers.Found>(`/api/books?${asQuery(filters)}`),
  book: (id: string) => from<Answers.BookPage>(`/api/books/${encodeURIComponent(id)}`),
  reading: (id: string) => from<Answers.Reading>(`/api/books/${encodeURIComponent(id)}/read`),
  myBooks: from<Answers.MyBooks>("/api/me/books"),
  ownerBooks: from<Answers.OwnerBooks>("/api/owner/books"),
  ownerBook: (id: string) => from<Answers.OwnerBook>(`/api/owner/books/${encodeURIComponent(id)}`),
  chapters: (id: string) => from<Answers.Chapters>(`/api/owner/books/${encodeURIComponent(id)}/chapters`),
  admins: from<Answers.Admins>("/api/owner/admins"),
  requests: from<Answers.Requests>("/api/admin/birth-requests"),
  outbox: from<Answers.Outbox>("/api/dev/outbox"),
};

/** Reads one address; `site` and `headers` are for the server, which has no address and no cookies of its own. */
export async function read(path: string, site = "", headers?: Record<string, string>): Promise<unknown> {
  return callApi(site + path, { headers }).catch((error: unknown) => {
    // "Who am I?" has an answer for a guest too: nobody.
    if (path === queries.me.queryKey[0] && error instanceof ApiFailure && error.code === "auth_required") return null;
    throw error;
  });
}

/** Any change makes everything on the open page fresh, so no screen can forget to do it (016-AC6). */
export function newClient(readPath: (path: string) => Promise<unknown> = read): QueryClient {
  const client: QueryClient = new QueryClient({
    mutationCache: new MutationCache({ onSuccess: () => client.invalidateQueries() }),
    defaultOptions: {
      // A failure is shown at once with a retry button, also without a connection (001-AC15).
      queries: { queryFn: ({ queryKey }) => readPath(String(queryKey[0])), staleTime: 30_000, retry: false, networkMode: "always" },
      mutations: { networkMode: "always" },
    },
  });
  return client;
}
