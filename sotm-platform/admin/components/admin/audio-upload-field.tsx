"use client";

import { useState } from "react";
import { Copy } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { sizeInMb, uploadAudio } from "@/lib/upload-audio";

type Status =
  | { kind: "idle" }
  | { kind: "uploading"; percent: number }
  | { kind: "done"; name: string }
  | { kind: "error"; message: string };

/**
 * Picks an audio file and uploads it to R2 immediately. On success it hands
 * back the public URL and a size label for the form to store.
 */
export function AudioUploadField({
  onUploaded,
  onUploadingChange,
}: {
  onUploaded: (url: string, size: string) => void;
  onUploadingChange: (uploading: boolean) => void;
}) {
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  const handleChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const token = localStorage.getItem("access_token");
    if (!token) {
      setStatus({
        kind: "error",
        message: "You're signed out. Sign in again.",
      });
      return;
    }

    setStatus({ kind: "uploading", percent: 0 });
    onUploadingChange(true);
    try {
      // ponytail: a file picked but never saved stays in R2 as an orphan;
      // add a cleanup job if abandoned uploads start to add up.
      const url = await uploadAudio(file, token, (percent) =>
        setStatus({ kind: "uploading", percent }),
      );
      onUploaded(url, sizeInMb(file.size));
      setStatus({ kind: "done", name: file.name });
    } catch (err) {
      setStatus({
        kind: "error",
        message: err instanceof Error ? err.message : "Upload failed.",
      });
    } finally {
      onUploadingChange(false);
    }
  };

  return (
    <div className="space-y-1">
      <Input
        type="file"
        accept="audio/*,.mp3,.m4a,.wav,.aac,.ogg,.flac"
        onChange={handleChange}
        disabled={status.kind === "uploading"}
        aria-describedby="audio-upload-status"
      />
      <p
        id="audio-upload-status"
        aria-live="polite"
        className={`text-xs italic ${
          status.kind === "error" ? "text-destructive" : "text-muted-foreground"
        }`}
      >
        {status.kind === "idle" &&
          "Pick the audio file. Download URL and size fill in once it uploads."}
        {status.kind === "uploading" && `Uploading audio… ${status.percent}%`}
        {status.kind === "done" &&
          `Uploaded ${status.name}. Download URL and size have been filled in.`}
        {status.kind === "error" && status.message}
      </p>
      {status.kind === "uploading" && (
        <progress
          className="w-full h-1"
          max={100}
          value={status.percent}
          aria-label="Audio upload progress"
        />
      )}
    </div>
  );
}

/** Read-only Download URL with a copy button; the URL comes from the upload. */
export function DownloadUrlField({
  value,
  inputProps,
}: {
  value: string | undefined;
  inputProps: React.ComponentProps<"input">;
}) {
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value ?? "");
      toast.success("Download URL copied");
    } catch {
      toast.error("Couldn't copy. Select the URL and copy it manually.");
    }
  };

  return (
    <div className="flex gap-2">
      <Input
        id="downloadUrl"
        readOnly
        placeholder="Fills in after the audio uploads"
        className="bg-muted text-muted-foreground"
        {...inputProps}
      />
      <Button
        type="button"
        variant="outline"
        size="icon"
        onClick={() => void copy()}
        disabled={!value}
        aria-label="Copy download URL"
        title="Copy download URL"
      >
        <Copy className="h-4 w-4" />
      </Button>
    </div>
  );
}
