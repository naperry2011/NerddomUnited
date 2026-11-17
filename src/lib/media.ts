import { supabase } from "./supabase";

// Public bucket, so the link is a plain URL and works on the server too.
export const mediaUrl = (path: string) =>
  `${process.env.NEXT_PUBLIC_SUPABASE_URL!.replace(/\/$/, "")}/storage/v1/object/public/media/${path}`;

// Photos are shrunk in the browser before upload: faster on phones and far
// kinder to the storage allowance than raw camera files.
async function shrink(file: File, longestSide: number): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, longestSide / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("unreadable"))), "image/jpeg", 0.85),
  );
}

// Returns the stored path, inside the member's own folder.
export async function uploadImage(userId: string, file: File, longestSide: number) {
  const blob = await shrink(file, longestSide);
  const path = `${userId}/${crypto.randomUUID()}.jpg`;
  const { error } = await supabase.storage
    .from("media")
    .upload(path, blob, { contentType: "image/jpeg", cacheControl: "31536000" });
  if (error) throw error;
  return path;
}

export const removeImage = (path: string) => supabase.storage.from("media").remove([path]);
