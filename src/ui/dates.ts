const day = new Intl.DateTimeFormat("ru-RU", { timeZone: "Asia/Dushanbe", day: "2-digit", month: "2-digit", year: "numeric" });

/** A moment, as the server sends it, as its Dushanbe day, like 20.12.2026: the same in all three languages. */
export const showDay = (moment: string): string => day.format(new Date(moment));

/** A stored date (YYYY-MM-DD) written the same way. */
export const showDate = (date: string): string => date.split("-").reverse().join(".");
