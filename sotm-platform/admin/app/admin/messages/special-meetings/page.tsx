"use client";

import { API_URL } from "@/lib/api";
import { useState, useEffect, useCallback } from "react";
import axios from "axios";
import { format } from "date-fns";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type SpecialMeeting = {
  id: string;
  name: string;
  messageCount: number;
  updatedAt: string;
};

function errorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError(error) && error.response?.data?.message) {
    const message = error.response.data.message;
    return Array.isArray(message) ? message.join(", ") : String(message);
  }
  return fallback;
}

export default function SpecialMeetingsPage() {
  const [meetings, setMeetings] = useState<SpecialMeeting[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [newName, setNewName] = useState("");
  const [isAdding, setIsAdding] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const fetchMeetings = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await axios.get(`${API_URL}/special-meetings`);
      setMeetings(response.data);
    } catch (error) {
      toast.error(errorMessage(error, "Failed to load special meetings"));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchMeetings();
  }, [fetchMeetings]);

  const authHeaders = () => ({
    Authorization: `Bearer ${localStorage.getItem("access_token")}`,
  });

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const name = newName.trim();
    if (!name) return;
    setIsAdding(true);
    try {
      await axios.post(
        `${API_URL}/special-meetings`,
        { name },
        { headers: authHeaders() },
      );
      setNewName("");
      toast.success(`Special meeting "${name}" added`);
      await fetchMeetings();
    } catch (error) {
      toast.error(errorMessage(error, "Failed to add special meeting"));
    } finally {
      setIsAdding(false);
    }
  };

  const handleDelete = async (meeting: SpecialMeeting) => {
    if (!window.confirm(`Delete "${meeting.name}"?`)) return;
    setDeletingId(meeting.id);
    try {
      await axios.delete(`${API_URL}/special-meetings/${meeting.id}`, {
        headers: authHeaders(),
      });
      toast.success(`Deleted "${meeting.name}"`);
      await fetchMeetings();
    } catch (error) {
      toast.error(errorMessage(error, "Failed to delete special meeting"));
    } finally {
      setDeletingId(null);
    }
  };

  const startEditing = (meeting: SpecialMeeting) => {
    setEditingId(meeting.id);
    setDraft(meeting.name);
  };

  const save = async (meeting: SpecialMeeting) => {
    const name = draft.trim();
    if (!name || name === meeting.name) {
      setEditingId(null);
      return;
    }

    const existing = meetings.find(
      (m) => m.id !== meeting.id && m.name.toLowerCase() === name.toLowerCase(),
    );
    if (
      existing &&
      !window.confirm(
        `"${existing.name}" already exists. Move ${meeting.messageCount} message(s) from "${meeting.name}" into it and remove "${meeting.name}"?`,
      )
    ) {
      return;
    }

    setIsSaving(true);
    try {
      const response = await axios.patch(
        `${API_URL}/special-meetings/${meeting.id}`,
        { name },
        { headers: authHeaders() },
      );
      toast.success(
        response.data.merged
          ? `Merged "${meeting.name}" into "${name}"`
          : `Renamed to "${name}"`,
      );
      setEditingId(null);
      await fetchMeetings();
    } catch (error) {
      toast.error(errorMessage(error, "Failed to rename special meeting"));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="p-6">
      <div className="mb-6">
        <h2 className="text-xl font-bold">Special Meetings</h2>
        <p className="text-muted-foreground">
          Add a meeting here, or type a new one while uploading a message. To
          fix a misspelt duplicate, rename it to the correct name and the two
          are merged.
        </p>
      </div>

      <form
        onSubmit={(e) => void handleAdd(e)}
        className="mb-6 max-w-xl space-y-2"
      >
        <label
          htmlFor="new-special-meeting"
          className="block text-sm font-medium"
        >
          Add a special meeting
        </label>
        <div className="flex gap-2">
          <Input
            id="new-special-meeting"
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="e.g. Easter Convention 2026"
            maxLength={80}
          />
          <Button type="submit" disabled={isAdding || !newName.trim()}>
            {isAdding ? "Adding..." : "Add special meeting"}
          </Button>
        </div>
      </form>

      <div className="rounded-md">
        <table className="w-full">
          <thead className="bg-muted/50">
            <tr className="text-left text-sm">
              <th className="p-2 font-medium">Name</th>
              <th className="p-2 font-medium">Message Count</th>
              <th className="p-2 font-medium">Last Updated</th>
              <th className="p-2 font-medium">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr>
                <td colSpan={4} className="p-2 text-center">
                  Loading special meetings...
                </td>
              </tr>
            ) : meetings.length === 0 ? (
              <tr>
                <td colSpan={4} className="p-2 text-center">
                  No special meetings yet. Add one above, or create one while
                  uploading a message.
                </td>
              </tr>
            ) : (
              meetings.map((meeting) => (
                <tr
                  key={meeting.id}
                  className="border-b text-sm transition-colors hover:bg-muted/50"
                >
                  <td className="p-2">
                    {editingId === meeting.id ? (
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          void save(meeting);
                        }}
                        className="flex gap-2"
                      >
                        <input
                          aria-label={`New name for ${meeting.name}`}
                          value={draft}
                          onChange={(e) => setDraft(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Escape") setEditingId(null);
                          }}
                          maxLength={80}
                          autoFocus
                          className="min-w-[200px] flex-1 rounded-md border px-2 py-1 text-sm"
                        />
                        <Button
                          type="submit"
                          size="sm"
                          disabled={isSaving || !draft.trim()}
                        >
                          {isSaving ? "Saving..." : "Save"}
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          onClick={() => setEditingId(null)}
                        >
                          Cancel
                        </Button>
                      </form>
                    ) : (
                      meeting.name
                    )}
                  </td>
                  <td className="p-2">{meeting.messageCount}</td>
                  <td className="p-2">
                    {format(new Date(meeting.updatedAt), "MMM d, yyyy HH:mm")}
                  </td>
                  <td className="p-2 text-right">
                    {editingId !== meeting.id && (
                      <div className="flex justify-end gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => startEditing(meeting)}
                        >
                          Rename
                        </Button>
                        {meeting.messageCount === 0 && (
                          <Button
                            size="sm"
                            variant="outline"
                            className="text-destructive"
                            disabled={deletingId === meeting.id}
                            onClick={() => void handleDelete(meeting)}
                          >
                            {deletingId === meeting.id
                              ? "Deleting..."
                              : "Delete"}
                          </Button>
                        )}
                      </div>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
