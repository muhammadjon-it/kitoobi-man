import { useTranslations } from "next-intl";
import { ButtonLink } from "./button";
import { Icon } from "./icon";
import styles from "./main-sections.module.css";
import { Soon } from "./soon";

/* eslint-disable @next/next/no-img-element -- small ready files */

/** The reading place, with the pictures of the design (017-D2). */
export function PlaceSection() {
  const t = useTranslations("main");
  return (
    <section className={`${styles.section} ${styles.blue}`} aria-labelledby="place">
      <div className={styles.in}>
        <div>
          <Soon />
          <h2 id="place">{t("placeTitle")}</h2>
        </div>
        <p className={styles.lead}>{t("placeLead")}</p>
        <div className={styles.window}>
          <img src="/main/home.webp" alt={t("placePicture")} width={1200} height={831} loading="lazy" />
        </div>
        <div className={`${styles.phone} ${styles.onPhone}`}>
          <img src="/main/home-phone.webp" alt={t("placePicture")} width={585} height={2219} loading="lazy" />
        </div>
      </div>
    </section>
  );
}

/** When a book counts as read. */
export function ReadSection() {
  const t = useTranslations("main");
  return (
    <section className={`${styles.section} ${styles.wine}`} aria-labelledby="read">
      <div className={`${styles.in} ${styles.read}`}>
        <div>
          <div>
            <Soon />
            <h2 id="read">{t("readTitle")}</h2>
          </div>
          <p>{t("readLead")}</p>
          <img className={styles.cover} src="/covers/yod.webp" alt="" width={600} height={848} loading="lazy" />
        </div>
        <ol>
          {([1, 2, 3, 4] as const).map((n) => (
            <li key={n}>
              <b>{t(`readStep${n}`)}</b>
              <span>{t(`readStep${n}Text`)}</span>
            </li>
          ))}
        </ol>
      </div>
      <div className={styles.floor} />
    </section>
  );
}

export function ClubSection() {
  const t = useTranslations("main");
  return (
    <section className={styles.club} aria-labelledby="club">
      <div className={styles.in}>
        <div>
          <Soon />
          <b>{t("clubLabel")}</b>
          <h2 id="club">{t("clubTitle")}</h2>
          <p>{t("clubLead")}</p>
          <ButtonLink href="/clubs" look="outline" className={styles.clear}>
            {t("clubOpen")}
          </ButtonLink>
        </div>
        <img className={styles.cover} src="/covers/shoh.webp" alt="" width={600} height={848} loading="lazy" />
      </div>
      <div className={styles.floor} />
    </section>
  );
}

const FOR_PARENTS = [
  ["parentsReading", "chart"],
  ["parentsBooks", "lock"],
  ["parentsAi", "spark"],
] as const;

export function ParentsSection() {
  const t = useTranslations("main");
  return (
    <section className={`${styles.section} ${styles.green}`} aria-labelledby="parents">
      <div className={`${styles.in} ${styles.parents}`}>
        <div>
          <Soon />
          <h2 id="parents">{t("parentsTitle")}</h2>
          <ul>
            {FOR_PARENTS.map(([name, icon]) => (
              <li key={name}>
                <Icon name={icon} size={26} />
                <div>
                  <b>{t(name)}</b>
                  <p>{t(`${name}Text`)}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
        <div className={styles.phone}>
          <img src="/main/parent.webp" alt={t("parentsPicture")} width={585} height={1305} loading="lazy" />
        </div>
      </div>
    </section>
  );
}

export function PriceSection() {
  const t = useTranslations("main");
  const common = useTranslations("common");
  return (
    <section className={styles.section} aria-labelledby="price">
      <div className={styles.in}>
        <h2 id="price">{t("priceTitle")}</h2>
        <div className={styles.prices}>
          <div>
            <b>{t("priceFree")}</b>
            <span>{t("priceFreeText")}</span>
            <ButtonLink href="/register" look="soft">
              {common("signUp")}
            </ButtonLink>
          </div>
          <div>
            <b>{t("pricePaid")}</b>
            <span>
              {t("pricePaidText")} <Soon />
            </span>
            <ButtonLink href="/catalog" look="soft">
              {t("priceCatalog")}
            </ButtonLink>
          </div>
        </div>
      </div>
    </section>
  );
}

/** `<details>` of the browser: the answers open without scripts (017-D5). */
export function QuestionsSection() {
  const t = useTranslations("main");
  return (
    <section className={`${styles.section} ${styles.light}`} aria-labelledby="questions">
      <div className={`${styles.in} ${styles.questions}`}>
        <h2 id="questions">{t("questions")}</h2>
        <div>
          {([1, 2, 3, 4] as const).map((n) => (
            <details key={n} open={n === 1}>
              <summary>
                {t(`question${n}`)}
                <Icon name="plus" size={20} />
              </summary>
              <p>{t(`answer${n}`)}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
