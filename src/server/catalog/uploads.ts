import { AppError } from "../errors";
import { fileStore } from "../files/file-store";

const ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

/** A file taken in earlier (`takePdf`), by the id the upload screen holds. */
export async function findUpload(id: string): Promise<{ fileKey: string; coverKey: string; pages: number }> {
  if (!ID.test(id)) throw new AppError("validation", { file: "required" });
  const chunks: Buffer[] = [];
  try {
    for await (const chunk of fileStore().openRead(`${id}.json`)) chunks.push(chunk as Buffer);
  } catch {
    throw new AppError("validation", { file: "required" });
  }
  const { pages } = JSON.parse(Buffer.concat(chunks).toString()) as { pages: number };
  return { fileKey: `${id}.pdf`, coverKey: `${id}.webp`, pages };
}
