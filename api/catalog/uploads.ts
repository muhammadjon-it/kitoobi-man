import { AppError } from "../common/errors";
import { fileStore } from "../files/file-store";

const ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

/** A file taken in earlier (`takePdf`), by the id the upload screen holds. */
export async function findUpload(id: string): Promise<{ fileKey: string; coverKey: string; pages: number }> {
  if (!ID.test(id)) throw new AppError("validation", { file: "required" });
  const about = await fileStore()
    .readAll(`${id}.json`)
    .catch(() => {
      throw new AppError("validation", { file: "required" });
    });
  const { pages } = JSON.parse(about.toString()) as { pages: number };
  return { fileKey: `${id}.pdf`, coverKey: `${id}.webp`, pages };
}
