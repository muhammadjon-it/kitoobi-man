import { redirect } from "next/navigation";
import { catalogAddress, type Query, readFilters } from "@/ui/filter-values";

export default async function HomePage({ searchParams }: { searchParams: Promise<Query> }) {
  redirect(catalogAddress(readFilters(await searchParams)));
}
