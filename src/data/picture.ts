import { ApiFailure } from "./api";

/** Reads a picture of a page into memory only, as an address for `<img>`. Says why when it cannot. */
export async function readPicture(url: string): Promise<string> {
  const answer = await fetch(url, { cache: "no-store" }).catch(() => null);
  if (!answer) throw new ApiFailure("network");
  if (!answer.ok) {
    const { code = "internal", ...extra } = await answer.json().then(
      (body) => body?.error ?? {},
      () => ({}),
    );
    throw new ApiFailure(code, {}, extra);
  }
  const picture = await answer.blob().catch(() => {
    throw new ApiFailure("network");
  });
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new ApiFailure("internal"));
    reader.readAsDataURL(picture);
  });
}
