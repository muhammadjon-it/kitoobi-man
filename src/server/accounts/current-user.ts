import "server-only";
import { cookies } from "next/headers";
import { cache } from "react";
import { SESSION_COOKIE } from "../http";
import { findSessionUser } from "./sessions";

/** The signed-in person of the page being drawn. */
export const currentUser = cache(async () => findSessionUser((await cookies()).get(SESSION_COOKIE)?.value));
