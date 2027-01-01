"use client";

import { usePathname, useSearchParams } from "next/navigation";
import type { ComponentProps } from "react";
import { withNext } from "@/shared/safe-next";
import { ButtonLink } from "./button";

/** Leads to the sign-in page, which brings the person back to this page (001-AC5). */
export function SignInLink(props: Omit<ComponentProps<typeof ButtonLink>, "href">) {
  const asked = useSearchParams().toString();
  return <ButtonLink href={withNext("/login", usePathname() + (asked && `?${asked}`))} {...props} />;
}
