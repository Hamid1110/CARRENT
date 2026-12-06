// Browser-only helpers for photos uploaded in the admin and owner car forms.

/** Shrinks a photo to max 1200px wide (as a JPEG data URL) so uploads stay small. */
export function resizeImage(file: File, maxWidth = 1200): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read the file."));
    reader.onload = () => {
      const img = new window.Image();
      img.onerror = () => reject(new Error("This file is not a valid picture."));
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        canvas.getContext("2d")?.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.8));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

/** Returns an error message if the file is not a usable picture, otherwise null. */
export function checkImageFile(file: File): string | null {
  if (!file.type.startsWith("image/")) return "Please choose an image file (JPG, PNG or WebP).";
  if (file.size > 8 * 1024 * 1024) return "Image must be smaller than 8 MB.";
  return null;
}

/**
 * Resizes the photo, sends it to POST /api/uploads (stored in MongoDB) and
 * returns its address, e.g. "/api/uploads/665f…".
 */
export async function uploadImage(file: File, maxWidth = 1200): Promise<string> {
  const dataUrl = await resizeImage(file, maxWidth);
  const blob = await (await fetch(dataUrl)).blob();
  const form = new FormData();
  form.append("file", blob, file.name.replace(/\.\w+$/, "") + ".jpg");
  const res = await fetch("/api/uploads", { method: "POST", body: form });
  const body = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
  if (!res.ok || !body.url) throw new Error(body.error ?? "Upload failed. Please try again.");
  return body.url;
}
