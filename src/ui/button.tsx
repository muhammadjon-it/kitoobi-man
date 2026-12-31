import Link from "next/link";
import type { ComponentProps } from "react";
import styles from "./button.module.css";

type Look = "primary" | "outline" | "soft" | "danger" | "amber" | "leave";

const classes = (look: Look, small: boolean) => [styles.button, styles[look], small ? styles.small : ""].join(" ").trim();

export function Button({ look = "primary", small = false, className = "", ...props }: ComponentProps<"button"> & { look?: Look; small?: boolean }) {
  return <button type="button" className={`${classes(look, small)} ${className}`} {...props} />;
}

export function ButtonLink({ look = "primary", small = false, className = "", ...props }: ComponentProps<typeof Link> & { look?: Look; small?: boolean }) {
  return <Link className={`${classes(look, small)} ${className}`} {...props} />;
}
