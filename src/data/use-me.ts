"use client";

import { useSuspenseQuery } from "@tanstack/react-query";
import { queries } from "./queries";

/** The signed-in person, or null for a guest. */
export const useMe = () => useSuspenseQuery(queries.me).data;
