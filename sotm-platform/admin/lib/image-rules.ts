// Vercel rejects requests over 4.5 MB, and images go through the API with the
// rest of the form. 4 MB leaves room for the other fields.
const MAX_IMAGE_MB = 4;

/** react-hook-form rule for the optional image field. */
export function validateImage(files?: FileList): true | string {
  const file = files?.[0];
  if (!file || file.size <= MAX_IMAGE_MB * 1024 * 1024) return true;
  const mb = (file.size / 1024 / 1024).toFixed(1);
  return `This image is ${mb} MB. Choose one under ${MAX_IMAGE_MB} MB.`;
}
