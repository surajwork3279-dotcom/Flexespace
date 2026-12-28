"use client";

import { useMemo, useState } from "react";
import {
  buildSchemaTemplate,
  validateJsonLdSyntax,
  validateSchemaEntities,
} from "@/lib/seo/schema-validator";
import type { PageSchemaEntity, SchemaEntityType } from "@/lib/types";

const SCHEMA_TYPES: SchemaEntityType[] = [
  "Organization",
  "WebSite",
  "WebPage",
  "LocalBusiness",
  "Service",
  "Article",
  "BlogPosting",
  "BreadcrumbList",
  "FAQPage",
  "Custom",
];

interface JsonLdEditorProps {
  entities: PageSchemaEntity[];
  autoEntities?: PageSchemaEntity[];
  onChange: (next: PageSchemaEntity[]) => void;
  readOnly?: boolean;
  context?: {
    siteUrl?: string;
    pageTitle?: string;
    pageDescription?: string;
    pagePath?: string;
    imageUrl?: string;
  };
}

export function JsonLdEditor({
  entities,
  autoEntities = [],
  onChange,
  readOnly = false,
  context,
}: JsonLdEditorProps) {
  const [newType, setNewType] = useState<SchemaEntityType>("WebPage");
  const [selectedId, setSelectedId] = useState<string>(
    entities[0]?.id || "",
  );
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const combinedForValidation = useMemo(
    () => [...entities, ...autoEntities],
    [entities, autoEntities],
  );
  const validation = useMemo(
    () => validateSchemaEntities(combinedForValidation),
    [combinedForValidation],
  );

  const activeEntity =
    entities.find((e) => e.id === selectedId) || entities[0] || null;

  function handleAddEntity() {
    if (readOnly) return;
    const id = `schema-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const entity: PageSchemaEntity = {
      id,
      label: `${newType} Schema`,
      schemaType: newType,
      enabled: true,
      jsonLd: buildSchemaTemplate(newType, context),
    };
    onChange([...entities, entity]);
    setSelectedId(id);
  }

  function handleUpdateEntity(id: string, patch: Partial<PageSchemaEntity>) {
    if (readOnly) return;
    onChange(entities.map((e) => (e.id === id ? { ...e, ...patch } : e)));
  }

  function handleRemoveEntity(id: string) {
    if (readOnly) return;
    const next = entities.filter((e) => e.id !== id);
    onChange(next);
    if (selectedId === id) {
      setSelectedId(next[0]?.id || "");
    }
  }

  function handlePrettify(entity: PageSchemaEntity) {
    const res = validateJsonLdSyntax(entity.jsonLd);
    if (res.ok && res.parsed) {
      handleUpdateEntity(entity.id, {
        jsonLd: JSON.stringify(res.parsed, null, 2),
      });
    }
  }

  function handleReplaceWithTemplate(
    entity: PageSchemaEntity,
    type: SchemaEntityType,
  ) {
    handleUpdateEntity(entity.id, {
      schemaType: type,
      jsonLd: buildSchemaTemplate(type, context),
    });
  }

  return (
    <div className="flex flex-col gap-5">
      {/* Validation Summary Banner */}
      <div
        className={`rounded-lg border p-4 flex flex-wrap items-center justify-between gap-3 ${
          !validation.valid
            ? "bg-light-error-container border-light-error/40 text-light-on-error-container"
            : validation.issues.length > 0
              ? "bg-amber-50 border-amber-300 text-amber-900"
              : "bg-emerald-50 border-emerald-200 text-emerald-900"
        }`}
      >
        <div className="flex items-center gap-2.5">
          <span className="material-symbols-outlined text-[20px]">
            {!validation.valid
              ? "error"
              : validation.issues.length > 0
                ? "warning"
                : "verified"}
          </span>
          <span className="font-label text-label-md">
            {!validation.valid
              ? `JSON-LD Syntax / Required Schema Error (${validation.issues.filter((i) => i.severity === "error").length} blocking issue(s))`
              : validation.issues.length > 0
                ? `Valid JSON-LD syntax with ${validation.issues.length} warning(s) to review`
                : `All ${combinedForValidation.filter((e) => e.enabled).length} active JSON-LD schema entity(ies) valid with zero duplicates`}
          </span>
        </div>

        {!readOnly && (
          <div className="flex items-center gap-2">
            <select
              value={newType}
              onChange={(e) => setNewType(e.target.value as SchemaEntityType)}
              className="rounded border border-light-outline-variant bg-light-surface text-light-on-surface px-3 py-1.5 font-body text-body-sm"
            >
              {SCHEMA_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={handleAddEntity}
              className="inline-flex items-center gap-1 rounded bg-light-primary hover:bg-light-primary-hover text-light-on-primary px-3.5 py-1.5 font-label text-label-md"
            >
              <span className="material-symbols-outlined text-[16px]">add</span>
              <span>Add Schema Entity</span>
            </button>
          </div>
        )}
      </div>

      {/* Validation Issues List */}
      {validation.issues.length > 0 && (
        <div className="rounded-lg bg-light-surface border border-light-outline-variant p-4 flex flex-col gap-2">
          <span className="font-label text-label-sm uppercase tracking-wider text-light-on-surface-variant">
            Schema Linter Findings
          </span>
          <ul className="flex flex-col gap-1.5">
            {validation.issues.map((issue, idx) => (
              <li
                key={`${issue.entityId}-${issue.code}-${idx}`}
                className={`text-body-sm font-body flex items-start gap-2 ${
                  issue.severity === "error"
                    ? "text-light-error"
                    : "text-amber-800"
                }`}
              >
                <span className="font-mono text-label-sm uppercase px-1.5 py-0.5 rounded bg-light-surface-container-low border border-light-outline-variant shrink-0">
                  {issue.severity}
                </span>
                <span>
                  <strong>{issue.entityLabel}:</strong> {issue.message}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Main Split: Entity Selector + JSON Editor */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left List */}
        <div className="lg:col-span-4 flex flex-col gap-2">
          <span className="font-label text-label-sm uppercase tracking-wider text-light-on-surface-variant">
            Page Schema Entities ({entities.length})
          </span>
          {entities.length === 0 ? (
            <div className="rounded-lg border border-dashed border-light-outline-variant p-5 text-center font-body text-body-sm text-light-on-surface-variant">
              No custom JSON-LD entities on this page yet. Select a type above and click{" "}
              <strong>Add Schema Entity</strong>.
            </div>
          ) : (
            entities.map((entity) => {
              const isSelected = activeEntity?.id === entity.id;
              const entityErrors = validation.issues.filter(
                (i) => i.entityId === entity.id && i.severity === "error",
              ).length;
              return (
                <div
                  key={entity.id}
                  onClick={() => setSelectedId(entity.id)}
                  className={`cursor-pointer rounded-lg border p-3.5 flex items-center justify-between gap-2 transition-colors ${
                    isSelected
                      ? "bg-light-primary-container/40 border-light-primary"
                      : "bg-light-surface border-light-outline-variant hover:border-light-primary"
                  }`}
                >
                  <div className="min-w-0">
                    <div className="font-label text-label-md text-light-on-surface truncate">
                      {entity.label || entity.schemaType}
                    </div>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="font-mono text-label-sm text-light-primary">
                        {entity.schemaType}
                      </span>
                      {entityErrors > 0 && (
                        <span className="font-mono text-label-sm text-light-error">
                          {entityErrors} error(s)
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <label
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex items-center gap-1 font-mono text-label-sm text-light-on-surface-variant"
                    >
                      <input
                        type="checkbox"
                        disabled={readOnly}
                        checked={entity.enabled}
                        onChange={(e) =>
                          handleUpdateEntity(entity.id, {
                            enabled: e.target.checked,
                          })
                        }
                        className="rounded border-light-outline-variant text-light-primary"
                      />
                      <span>{entity.enabled ? "On" : "Off"}</span>
                    </label>
                    {!readOnly && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRemoveEntity(entity.id);
                        }}
                        title="Remove entity"
                        className="p-1 text-light-on-surface-variant hover:text-light-error"
                      >
                        <span className="material-symbols-outlined text-[18px]">
                          delete
                        </span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}

          {/* Auto-generated schemas preview */}
          {autoEntities.length > 0 && (
            <div className="mt-3 flex flex-col gap-2">
              <span className="font-label text-label-sm uppercase tracking-wider text-light-on-surface-variant">
                Auto-Generated Entities ({autoEntities.length})
              </span>
              {autoEntities.map((ae) => (
                <div
                  key={ae.id}
                  className="rounded-lg border border-light-outline-variant bg-light-surface-container-low p-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-label text-label-md text-light-on-surface">
                      {ae.label}
                    </span>
                    <span className="font-mono text-label-sm text-light-primary">
                      AUTO
                    </span>
                  </div>
                  <pre className="mt-2 max-h-36 overflow-auto rounded bg-light-surface border border-light-outline-variant p-2 font-mono text-[11px] text-light-on-surface-variant">
                    {ae.jsonLd}
                  </pre>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right JSON-LD Editor */}
        <div className="lg:col-span-8">
          {activeEntity ? (
            <div className="rounded-lg bg-light-surface border border-light-outline-variant p-5 flex flex-col gap-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-label text-label-sm text-light-on-surface-variant mb-1">
                    Entity Label
                  </label>
                  <input
                    type="text"
                    disabled={readOnly}
                    value={activeEntity.label}
                    onChange={(e) =>
                      handleUpdateEntity(activeEntity.id, {
                        label: e.target.value,
                      })
                    }
                    className="w-full rounded border border-light-outline-variant px-3 py-2 font-body text-body-sm"
                  />
                </div>
                <div>
                  <label className="block font-label text-label-sm text-light-on-surface-variant mb-1">
                    Schema Type (Replace Template)
                  </label>
                  <div className="flex gap-2">
                    <select
                      disabled={readOnly}
                      value={activeEntity.schemaType}
                      onChange={(e) =>
                        handleUpdateEntity(activeEntity.id, {
                          schemaType: e.target.value as SchemaEntityType,
                        })
                      }
                      className="flex-1 rounded border border-light-outline-variant px-3 py-2 font-body text-body-sm"
                    >
                      {SCHEMA_TYPES.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                    {!readOnly && (
                      <button
                        type="button"
                        onClick={() =>
                          handleReplaceWithTemplate(
                            activeEntity,
                            activeEntity.schemaType,
                          )
                        }
                        className="rounded border border-light-outline-variant px-3 py-2 font-label text-label-sm hover:border-light-primary shrink-0"
                      >
                        Load Template
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="font-label text-label-sm text-light-on-surface">
                    JSON-LD Markup
                  </label>
                  <div className="flex items-center gap-2">
                    {!readOnly && (
                      <button
                        type="button"
                        onClick={() => handlePrettify(activeEntity)}
                        className="rounded border border-light-outline-variant px-2.5 py-1 font-label text-label-sm hover:border-light-primary"
                      >
                        Format JSON
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        void navigator.clipboard?.writeText(activeEntity.jsonLd);
                        setCopiedId(activeEntity.id);
                        setTimeout(() => setCopiedId(null), 1500);
                      }}
                      className="rounded border border-light-outline-variant px-2.5 py-1 font-label text-label-sm hover:border-light-primary"
                    >
                      {copiedId === activeEntity.id ? "Copied!" : "Copy JSON-LD"}
                    </button>
                  </div>
                </div>
                <textarea
                  rows={16}
                  disabled={readOnly}
                  value={activeEntity.jsonLd}
                  onChange={(e) =>
                    handleUpdateEntity(activeEntity.id, {
                      jsonLd: e.target.value,
                    })
                  }
                  spellCheck={false}
                  className="w-full rounded border border-light-outline-variant bg-light-surface-container-low px-3.5 py-3 font-mono text-body-sm text-light-on-surface focus:border-light-primary focus:outline-none"
                />
              </div>
            </div>
          ) : (
            <div className="rounded-lg border border-dashed border-light-outline-variant p-10 text-center font-body text-body-md text-light-on-surface-variant">
              Select or add a JSON-LD schema entity on the left to inspect or edit structured data for this page.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
