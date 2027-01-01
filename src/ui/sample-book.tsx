import { useTranslations } from "next-intl";
import styles from "./catalogue.module.css";
import { Icon } from "./icon";

type Props = { cover: string; title: string; line?: string; tile: string; age: number; locked?: boolean };

/** Looks like a book of the catalogue but leads nowhere: it is only an example. */
export function SampleBook({ cover, title, line, tile, age, locked = false }: Props) {
  const t = useTranslations("book");
  return (
    <div className={locked ? `${styles.card} ${styles.locked}` : styles.card}>
      <span className={styles.tile} style={{ background: tile }}>
        {/* eslint-disable-next-line @next/next/no-img-element -- a small ready file */}
        <img src={`/covers/${cover}.webp`} alt={t("coverOf", { title })} width={146} loading="lazy" />
        {locked && (
          <span className={styles.lock} aria-hidden="true">
            <Icon name="lock" size={22} />
          </span>
        )}
      </span>
      <h3>{title}</h3>
      {line && <p>{line}</p>}
      <b>{locked ? t("lockedAge", { age }) : `${age}+`}</b>
    </div>
  );
}
