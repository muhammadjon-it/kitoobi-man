import { describe, expect, it } from "vitest";
import { useTestDb } from "@/test/db";
import { listDictionaries, saveEntry } from "./dictionaries";

const names = (nameTg: string, nameRu: string, nameEn: string) => ({ nameTg, nameRu, nameEn });

describe("categories and subjects", () => {
  useTestDb();

  it("[001-AC42] shows a new or renamed category or subject in the book form and the filters", async () => {
    const poetry = await saveEntry("categories", names(" Шеър ", "Поэзия", "Poetry"));
    const physics = await saveEntry("subjects", names("Физика", "Физика", "Physics"));
    expect(await listDictionaries()).toMatchObject({
      categories: [{ id: poetry.id, nameTg: "Шеър", textbook: false }],
      subjects: [{ id: physics.id, nameTg: "Физика" }],
    });

    await saveEntry("categories", names("Назм", "Поэзия", "Poetry"), poetry.id);
    await saveEntry("subjects", names("Физика", "Физика", "Physics 2"), physics.id);
    const after = await listDictionaries();
    expect(after.categories).toMatchObject([{ nameTg: "Назм" }]);
    expect(after.subjects).toMatchObject([{ nameEn: "Physics 2" }]);
  });

  it("[001-AC43] refuses a missing language or a name that exists", async () => {
    await saveEntry("categories", names("Адабиёт", "Литература", "Literature"));
    await expect(saveEntry("categories", names("Илм", "", " "))).rejects.toMatchObject({ code: "validation", fields: { nameRu: "required", nameEn: "required" } });
    await expect(saveEntry("categories", names("АДАБИЁТ", "Книги", "Books"))).rejects.toMatchObject({ code: "conflict", fields: { nameTg: "taken" } });
    await expect(saveEntry("categories", names("Нав", "литература ", "New"))).rejects.toMatchObject({ code: "conflict", fields: { nameRu: "taken" } });
    await expect(saveEntry("categories", names("Нав", "Новое", "New"), 999)).rejects.toMatchObject({ code: "not_found" });
    expect((await listDictionaries()).categories).toHaveLength(1);
  });
});
