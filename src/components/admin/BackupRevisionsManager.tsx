"use client";

import { useEffect, useRef, useState } from "react";
import type {
  BackupRecord,
  PublicCmsUser,
  RevisionEntityType,
  RevisionRecord,
} from "@/lib/types";

interface BackupRevisionsManagerProps {
  user: PublicCmsUser;
  onRefreshAll: () => Promise<void>;
  onNotify: (msg: string, isError?: boolean) => void;
}

export function BackupRevisionsManager({
  user,
  onRefreshAll,
  onNotify,
}: BackupRevisionsManagerProps) {
  const canManageBackups = user.permissions.includes("backups:manage");
  const [tab, setTab] = useState<"revisions" | "backups">("revisions");
  const [revisions, setRevisions] = useState<RevisionRecord[]>([]);
  const [entityFilter, setEntityFilter] = useState<string>("all");
  const [previewRev, setPreviewRev] = useState<RevisionRecord | null>(null);
  const [backups, setBackups] = useState<Array<Omit<BackupRecord, "payload">>>(
    [],
  );
  const [backupLabel, setBackupLabel] = useState("");
  const [working, setWorking] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  async function loadRevisions() {
    const qs =
      entityFilter !== "all"
        ? `?entityType=${encodeURIComponent(entityFilter)}&limit=100`
        : "?limit=100";
    const res = await fetch(`/api/revisions${qs}`);
    if (res.ok) {
      const d = (await res.json()) as { revisions?: RevisionRecord[] };
      setRevisions(d.revisions || []);
    }
  }

  async function loadBackups() {
    if (!canManageBackups) return;
    const res = await fetch("/api/backups");
    if (res.ok) {
      const d = (await res.json()) as {
        backups?: Array<Omit<BackupRecord, "payload">>;
      };
      setBackups(d.backups || []);
    }
  }

  useEffect(() => {
    void loadRevisions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [entityFilter]);

  useEffect(() => {
    void loadBackups();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [canManageBackups]);

  async function handleRestoreRevision(rev: RevisionRecord) {
    if (
      !window.confirm(
        `Restore ${rev.entityType} (${rev.entityId}) to version v${rev.versionNumber}? A safety snapshot of the current state will be created automatically.`,
      )
    ) {
      return;
    }
    setWorking(true);
    try {
      const res = await fetch(`/api/revisions/${rev.id}/restore`, {
        method: "POST",
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok) {
        onNotify(data.error || "Could not restore revision.", true);
        return;
      }
      await Promise.all([loadRevisions(), onRefreshAll()]);
      onNotify(`Restored ${rev.entityType} to v${rev.versionNumber}.`);
    } finally {
      setWorking(false);
    }
  }

  async function handleCreateBackup() {
    setWorking(true);
    try {
      const res = await fetch("/api/backups", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ label: backupLabel.trim() }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok) {
        onNotify(data.error || "Failed to create backup.", true);
        return;
      }
      setBackupLabel("");
      await loadBackups();
      onNotify("Full CMS backup created cleanly.");
    } finally {
      setWorking(false);
    }
  }

  async function handleRestoreBackupById(id: string, label: string) {
    const typed = window.prompt(
      `Restore full website state from "${label}"?\nA pre-restore safety backup will be created automatically.\nType RESTORE to confirm:`,
    );
    if (typed !== "RESTORE") {
      if (typed !== null) onNotify('Restore cancelled — must type "RESTORE".', true);
      return;
    }
    setWorking(true);
    try {
      const res = await fetch("/api/backups/restore", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ backupId: id, confirmText: "RESTORE" }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok) {
        onNotify(data.error || "Failed to restore backup.", true);
        return;
      }
      await Promise.all([loadBackups(), loadRevisions(), onRefreshAll()]);
      onNotify("Full backup restored cleanly (safety snapshot saved).");
    } finally {
      setWorking(false);
    }
  }

  async function handleUploadRestore(file: File | undefined) {
    if (!file) return;
    try {
      const raw = await file.text();
      const payload: unknown = JSON.parse(raw);
      const typed = window.prompt(
        `Restore full CMS data from uploaded file "${file.name}"?\nType RESTORE to confirm:`,
      );
      if (typed !== "RESTORE") return;
      setWorking(true);
      const res = await fetch("/api/backups/restore", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ payload, confirmText: "RESTORE" }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok) {
        onNotify(data.error || "Uploaded backup failed validation.", true);
        return;
      }
      await Promise.all([loadBackups(), loadRevisions(), onRefreshAll()]);
      onNotify("Uploaded backup restored cleanly.");
    } catch {
      onNotify("Invalid JSON backup file.", true);
    } finally {
      setWorking(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  async function handleDeleteBackup(id: string) {
    if (!window.confirm("Delete this saved backup permanently?")) return;
    const res = await fetch(`/api/backups/${id}`, { method: "DELETE" });
    if (res.ok) {
      await loadBackups();
      onNotify("Backup deleted.");
    }
  }

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h2 className="font-headline text-headline-md text-light-on-surface">
          Backup &amp; Revision History
        </h2>
        <p className="font-body text-body-md text-light-on-surface-variant">
          Inspect automatic version snapshots, restore previous edits safely, and export or restore full CMS backups.
        </p>
      </div>

      <div className="flex gap-2 border-b border-light-outline-variant pb-2">
        <button
          type="button"
          onClick={() => setTab("revisions")}
          className={`rounded px-4 py-2 font-label text-label-md ${
            tab === "revisions"
              ? "bg-light-primary text-light-on-primary"
              : "bg-light-surface border border-light-outline-variant text-light-on-surface-variant"
          }`}
        >
          Revision History ({revisions.length})
        </button>
        {canManageBackups && (
          <button
            type="button"
            onClick={() => setTab("backups")}
            className={`rounded px-4 py-2 font-label text-label-md ${
              tab === "backups"
                ? "bg-light-primary text-light-on-primary"
                : "bg-light-surface border border-light-outline-variant text-light-on-surface-variant"
            }`}
          >
            Full Site Backups ({backups.length})
          </button>
        )}
      </div>

      {tab === "revisions" && (
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap gap-2">
            {(
              ["all", "page", "blog", "property", "settings"] as Array<
                "all" | RevisionEntityType
              >
            ).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setEntityFilter(t)}
                className={`rounded-full px-3.5 py-1.5 font-label text-label-sm capitalize ${
                  entityFilter === t
                    ? "bg-light-primary text-light-on-primary"
                    : "bg-light-surface border border-light-outline-variant text-light-on-surface-variant"
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <div className="rounded-lg bg-light-surface border border-light-outline-variant overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-light-surface-container-low border-b border-light-outline-variant font-label text-label-sm uppercase text-light-on-surface-variant">
                  <th className="px-4 py-3">Entity &amp; Version</th>
                  <th className="px-4 py-3">Change Summary</th>
                  <th className="px-4 py-3">Author &amp; Date</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant">
                {revisions.length === 0 ? (
                  <tr>
                    <td
                      colSpan={4}
                      className="px-4 py-8 text-center font-body text-body-sm text-light-on-surface-variant"
                    >
                      No revisions recorded yet. Every page, blog, property, and setting edit creates a version snapshot automatically.
                    </td>
                  </tr>
                ) : (
                  revisions.map((rev) => (
                    <tr key={rev.id}>
                      <td className="px-4 py-3 font-mono text-label-sm">
                        <span className="uppercase text-light-primary">
                          {rev.entityType}
                        </span>{" "}
                        · {rev.entityId} · <strong>v{rev.versionNumber}</strong>
                      </td>
                      <td className="px-4 py-3 font-body text-body-sm text-light-on-surface">
                        {rev.changeSummary}
                      </td>
                      <td className="px-4 py-3 font-mono text-label-sm text-light-on-surface-variant">
                        @{rev.createdBy} ({rev.createdByRole}) ·{" "}
                        {new Date(rev.createdAt).toLocaleString()}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex gap-1.5">
                          <button
                            type="button"
                            onClick={() => setPreviewRev(rev)}
                            className="rounded border border-light-outline-variant px-2.5 py-1 font-label text-label-sm"
                          >
                            Inspect
                          </button>
                          <button
                            type="button"
                            disabled={working}
                            onClick={() => void handleRestoreRevision(rev)}
                            className="rounded bg-light-primary text-light-on-primary px-3 py-1 font-label text-label-sm"
                          >
                            Restore
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "backups" && canManageBackups && (
        <div className="flex flex-col gap-5">
          <div className="rounded-lg bg-light-surface border border-light-outline-variant p-5 flex flex-wrap items-center gap-3">
            <input
              type="text"
              value={backupLabel}
              onChange={(e) => setBackupLabel(e.target.value)}
              placeholder="Backup label (e.g. Pre-Launch Snapshot)"
              className="flex-1 min-w-[220px] rounded border border-light-outline-variant px-3.5 py-2 font-body text-body-sm"
            />
            <button
              type="button"
              disabled={working}
              onClick={() => void handleCreateBackup()}
              className="rounded bg-light-primary text-light-on-primary px-4 py-2 font-label text-label-md"
            >
              + Create Full Backup
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="application/json"
              className="hidden"
              onChange={(e) => void handleUploadRestore(e.target.files?.[0])}
            />
            <button
              type="button"
              disabled={working}
              onClick={() => fileRef.current?.click()}
              className="rounded border border-light-primary text-light-primary hover:bg-light-primary-container px-4 py-2 font-label text-label-md"
            >
              Upload &amp; Restore JSON
            </button>
          </div>

          <div className="rounded-lg bg-light-surface border border-light-outline-variant overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-light-surface-container-low border-b border-light-outline-variant font-label text-label-sm uppercase text-light-on-surface-variant">
                  <th className="px-4 py-3">Backup Label</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Size</th>
                  <th className="px-4 py-3">Created</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant">
                {backups.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-4 py-8 text-center font-body text-body-sm text-light-on-surface-variant"
                    >
                      No full backups yet. Click &ldquo;+ Create Full Backup&rdquo; above.
                    </td>
                  </tr>
                ) : (
                  backups.map((b) => (
                    <tr key={b.id}>
                      <td className="px-4 py-3 font-title text-title-md">
                        {b.label}
                      </td>
                      <td className="px-4 py-3 font-mono text-label-sm uppercase">
                        {b.backupType}
                      </td>
                      <td className="px-4 py-3 font-mono text-label-sm">
                        {(b.sizeBytes / 1024).toFixed(1)} KB
                      </td>
                      <td className="px-4 py-3 font-mono text-label-sm text-light-on-surface-variant">
                        {new Date(b.createdAt).toLocaleString()} by @{b.createdBy}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex gap-1.5">
                          <a
                            href={`/api/backups/${b.id}?download=1`}
                            className="rounded border border-light-outline-variant px-2.5 py-1 font-label text-label-sm hover:border-light-primary"
                          >
                            Download
                          </a>
                          <button
                            type="button"
                            disabled={working}
                            onClick={() => void handleRestoreBackupById(b.id, b.label)}
                            className="rounded bg-light-primary text-light-on-primary px-3 py-1 font-label text-label-sm"
                          >
                            Restore
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleDeleteBackup(b.id)}
                            className="rounded border border-light-outline-variant px-2.5 py-1 font-label text-label-sm text-light-error"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Snapshot Preview Modal */}
      {previewRev && (
        <div
          className="fixed inset-0 z-50 bg-light-on-surface/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-3xl max-h-[85vh] rounded-lg bg-light-surface border border-light-outline-variant flex flex-col overflow-hidden shadow-ambient">
            <div className="px-5 py-4 border-b border-light-outline-variant flex items-center justify-between">
              <div>
                <h3 className="font-headline text-headline-sm">
                  Snapshot v{previewRev.versionNumber} — {previewRev.entityType}
                </h3>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  {previewRev.changeSummary}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewRev(null)}
                className="text-light-on-surface-variant hover:text-light-on-surface"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>
            <pre className="p-5 overflow-auto flex-1 font-mono text-[12px] bg-light-surface-container-low text-light-on-surface">
              {JSON.stringify(previewRev.snapshot, null, 2)}
            </pre>
            <div className="px-5 py-3 border-t border-light-outline-variant flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setPreviewRev(null)}
                className="rounded border border-light-outline-variant px-4 py-2 font-label text-label-md"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  const target = previewRev;
                  setPreviewRev(null);
                  void handleRestoreRevision(target);
                }}
                className="rounded bg-light-primary text-light-on-primary px-4 py-2 font-label text-label-md"
              >
                Restore This Version
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
