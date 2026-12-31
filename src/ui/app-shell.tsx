import type { ReactNode } from "react";
import { queries } from "@/data/queries";
import { Loaded } from "@/data/server";
import { Shell } from "./shell";

/** The frame of a page, with the person who is signed in. `colour` paints the bar on a phone. */
export function AppShell({ children, colour }: { children: ReactNode; colour?: string }) {
  return (
    <Loaded queries={[queries.me]}>
      <Shell colour={colour}>{children}</Shell>
    </Loaded>
  );
}
