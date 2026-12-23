import { API_URL } from "@/lib/api";

// Some browsers leave File.type empty for audio (notably .m4a), so fall back
// to the extension. The API only signs audio/* types.
const AUDIO_TYPES: Record<string, string> = {
  mp3: "audio/mpeg",
  m4a: "audio/mp4",
  mp4: "audio/mp4",
  aac: "audio/aac",
  wav: "audio/wav",
  ogg: "audio/ogg",
  opus: "audio/ogg",
  flac: "audio/flac",
};

export function audioContentType(file: File): string | null {
  if (file.type.startsWith("audio/")) return file.type;
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
  return AUDIO_TYPES[ext] ?? null;
}

/** File size in MB as a plain number string, e.g. "31.6". */
export function sizeInMb(bytes: number): string {
  return (bytes / 1024 / 1024).toFixed(1);
}

/** Turns a stored size like "31.6 MB", "1.2 GB" or "900KB" into MB for the
 *  form's number field. Returns "" when there's no usable number. */
export function storedSizeToMb(size: string | null | undefined): string {
  const match = size?.trim().match(/^([\d.]+)\s*(kb|mb|gb)?$/i);
  if (!match) return "";
  const value = Number(match[1]);
  if (Number.isNaN(value)) return "";
  const unit = (match[2] ?? "mb").toLowerCase();
  const mb =
    unit === "gb" ? value * 1024 : unit === "kb" ? value / 1024 : value;
  return String(Math.round(mb * 10) / 10);
}

/**
 * Uploads an audio file straight from the browser to R2 using a signed URL
 * from the API, so large files never pass through the API. Resolves with the
 * public URL to save as the message's downloadUrl.
 */
export async function uploadAudio(
  file: File,
  token: string,
  onProgress: (percent: number) => void,
): Promise<string> {
  const contentType = audioContentType(file);
  if (!contentType) {
    throw new Error("That file doesn't look like audio (try MP3 or M4A).");
  }

  const res = await fetch(`${API_URL}/messages/audio-upload-url`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ filename: file.name, contentType }),
  });
  if (!res.ok) {
    throw new Error(`Couldn't start the upload (error ${res.status}).`);
  }
  const { uploadUrl, publicUrl } = (await res.json()) as {
    uploadUrl: string;
    publicUrl: string;
  };

  // XMLHttpRequest rather than fetch: fetch can't report upload progress.
  await new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", uploadUrl);
    // Must match the type the URL was signed for, or R2 returns 403.
    xhr.setRequestHeader("Content-Type", contentType);
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable)
        onProgress(Math.round((e.loaded / e.total) * 100));
    };
    xhr.onload = () =>
      xhr.status >= 200 && xhr.status < 300
        ? resolve()
        : reject(new Error(`Upload failed (error ${xhr.status}).`));
    // A blocked CORS request lands here with no status to report.
    xhr.onerror = () =>
      reject(new Error("Upload failed. Check your connection and try again."));
    xhr.send(file);
  });

  return publicUrl;
}
