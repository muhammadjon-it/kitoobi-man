import { useEffect } from "react";
import { create } from "zustand";
import type { Uploaded } from "@/data/answers";

export type SignInTab = "login" | "register";
/** What opens after signing in; the book is named in the window. */
export type SignInAim = { tab: SignInTab; next: string; book?: { id: number; title: string } };
type OpenDialog = { name: "new-admin" } | { name: "refuse"; requestId: number } | ({ name: "sign-in" } & SignInAim);
type Ui = { menuOpen: boolean; dialog: OpenDialog | null; upload: Uploaded | null };

/** What several parts of a screen share and the server does not know (ADR-0015). */
export const useUi = create<Ui>()(() => ({ menuOpen: false, dialog: null, upload: null }));

export const setMenu = (menuOpen: boolean) => useUi.setState({ menuOpen });
export const openDialog = (dialog: OpenDialog) => useUi.setState({ dialog });
export const closeDialog = () => useUi.setState({ dialog: null });
export const setUpload = (upload: Uploaded | null) => useUi.setState({ upload });

/** The next page starts afresh: this part of the state is emptied when the component goes away. */
export function useClearedOnLeave(part: keyof Ui): void {
  useEffect(() => () => useUi.setState({ [part]: useUi.getInitialState()[part] }), [part]);
}
