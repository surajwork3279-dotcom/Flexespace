"use client";

import { useEffect, useState } from "react";
import type { InquirySource } from "@/lib/types";

const WEB3FORMS_ACCESS_KEY =
  process.env.NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY ||
  "cbad4130-2203-4498-ad58-c8799c8c520f";

interface InquiryModalProps {
  open: boolean;
  source: InquirySource;
  onClose: () => void;
}

const MODAL_COPY: Record<
  InquirySource,
  { eyebrow: string; title: string; subtitle: string; notesPlaceholder: string }
> = {
  partner: {
    eyebrow: "Landlords & Property Owners",
    title: "Partner With Flexespaces",
    subtitle:
      "Share your property location, floorplate size, and availability. Our Gurugram expansion team will reach out shortly.",
    notesPlaceholder:
      "Property location, approx. sq. ft. / room count, possession timeline...",
  },
  careers: {
    eyebrow: "Join Our Team",
    title: "Careers at Flexespaces",
    subtitle:
      "Tell us about your experience and the role you are interested in across workspace operations, hospitality, or advisory.",
    notesPlaceholder:
      "Role of interest, relevant experience, LinkedIn profile or portfolio link...",
  },
};

export function InquiryModal({ open, source, onClose }: InquiryModalProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [botcheck, setBotcheck] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!open) return;

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        onClose();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    if (open) {
      setError("");
      setSubmitted(false);
    }
  }, [open, source]);

  if (!open) return null;

  const copy = MODAL_COPY[source];

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!name.trim()) {
      setError("Please enter your full name.");
      return;
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }
    if (!phone.trim() || phone.replace(/\D/g, "").length < 7) {
      setError("Please enter a valid phone number.");
      return;
    }

    setSubmitting(true);
    try {
      const cleanName = name.trim();
      const cleanEmail = email.trim();
      const cleanPhone = phone.trim();
      const cleanNotes = notes.trim();
      const inquiryLabel =
        source === "partner"
          ? "Partner With Us (Landlords & Property Owners)"
          : "Careers at Flexespaces";

      const [web3Result, dbResult] = await Promise.allSettled([
        fetch("https://api.web3forms.com/submit", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            access_key: WEB3FORMS_ACCESS_KEY,
            from_name: "Flexespaces Website",
            subject:
              source === "partner"
                ? `New Partner Inquiry from ${cleanName} — Flexespaces`
                : `New Careers Inquiry from ${cleanName} — Flexespaces`,
            replyto: cleanEmail,
            name: cleanName,
            email: cleanEmail,
            phone: cleanPhone,
            inquiry_type: inquiryLabel,
            message: cleanNotes || "No additional notes provided.",
            botcheck,
          }),
        }).then(async (r) => {
          const json = (await r.json().catch(() => ({}))) as {
            success?: boolean;
            message?: string;
          };
          return { ok: r.ok && Boolean(json.success), message: json.message };
        }),
        fetch("/api/inquiries", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            source,
            name: cleanName,
            email: cleanEmail,
            phone: cleanPhone,
            notes: cleanNotes,
          }),
        }).then(async (r) => {
          const json = (await r.json().catch(() => ({}))) as {
            ok?: boolean;
            error?: string;
          };
          return { ok: r.ok && Boolean(json.ok), error: json.error };
        }),
      ]);

      const web3Ok =
        web3Result.status === "fulfilled" && web3Result.value.ok;
      const dbOk = dbResult.status === "fulfilled" && dbResult.value.ok;

      if (!web3Ok) {
        const web3Msg =
          web3Result.status === "fulfilled" && web3Result.value.message
            ? web3Result.value.message
            : "Unable to send email notification right now. Please try again.";
        if (!dbOk) {
          setError(web3Msg);
          return;
        }
        // Saved in DB but email delivery failed — surface a clear error if Web3Forms rejected it
        console.error("[InquiryModal] Web3Forms delivery error:", web3Msg);
        setError(web3Msg);
        return;
      }

      setSubmitted(true);
      setName("");
      setEmail("");
      setPhone("");
      setNotes("");
      setBotcheck(false);
    } catch {
      setError("Network error while submitting. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="inquiry-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 bg-light-on-surface/50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
    >
      <div className="w-full max-w-lg rounded-lg bg-light-surface border border-light-outline-variant shadow-ambient p-6 sm:p-8 flex flex-col gap-6 my-auto">
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex flex-col gap-1.5">
            <span className="font-label text-label-md tracking-wider uppercase text-light-primary">
              {copy.eyebrow}
            </span>
            <h2
              id="inquiry-modal-title"
              className="font-headline text-headline-sm text-light-on-surface"
            >
              {copy.title}
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              {copy.subtitle}
            </p>
          </div>
          <button
            type="button"
            aria-label="Close modal"
            onClick={onClose}
            className="inline-flex items-center justify-center w-9 h-9 rounded border border-light-outline-variant text-light-on-surface-variant hover:border-light-primary hover:text-light-primary shrink-0 transition-colors duration-state-change"
          >
            <span
              className="material-symbols-outlined text-[18px]"
              aria-hidden="true"
            >
              close
            </span>
          </button>
        </div>

        {submitted ? (
          <div className="rounded-md bg-light-surface-container-low border border-light-outline-variant p-6 flex flex-col gap-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded bg-light-primary-container text-light-primary flex items-center justify-center shrink-0">
                <span
                  className="material-symbols-outlined text-[20px]"
                  aria-hidden="true"
                >
                  check_circle
                </span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="font-title text-title-md text-light-on-surface">
                  Submission Received
                </span>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Thank you for reaching out to Flexespaces. Our Gurugram team
                  has received your details and will connect with you shortly.
                </p>
              </div>
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={onClose}
                className="inline-flex items-center justify-center rounded bg-light-primary hover:bg-light-primary-hover text-light-on-primary px-6 py-2.5 min-h-11 font-label text-label-lg transition-colors duration-state-change"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
            <input
              type="checkbox"
              name="botcheck"
              checked={botcheck}
              onChange={(e) => setBotcheck(e.target.checked)}
              className="hidden"
              style={{ display: "none" }}
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
            />
            {error && (
              <div
                role="alert"
                className="rounded bg-light-error-container text-light-on-error-container px-4 py-2.5 font-body text-body-sm flex items-center gap-2"
              >
                <span
                  className="material-symbols-outlined text-[18px] shrink-0"
                  aria-hidden="true"
                >
                  error
                </span>
                <span>{error}</span>
              </div>
            )}

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="inquiry-name"
                className="font-label text-label-md text-light-on-surface"
              >
                Name <span className="text-light-error">*</span>
              </label>
              <input
                id="inquiry-name"
                name="name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your full name"
                className="w-full rounded border border-light-outline-variant bg-light-surface px-4 py-2.5 font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="inquiry-email"
                  className="font-label text-label-md text-light-on-surface"
                >
                  Email <span className="text-light-error">*</span>
                </label>
                <input
                  id="inquiry-email"
                  name="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  className="w-full rounded border border-light-outline-variant bg-light-surface px-4 py-2.5 font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="inquiry-phone"
                  className="font-label text-label-md text-light-on-surface"
                >
                  Phone Number <span className="text-light-error">*</span>
                </label>
                <input
                  id="inquiry-phone"
                  name="phone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Your phone number"
                  className="w-full rounded border border-light-outline-variant bg-light-surface px-4 py-2.5 font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="inquiry-notes"
                className="font-label text-label-md text-light-on-surface"
              >
                Additional Notes
              </label>
              <textarea
                id="inquiry-notes"
                name="notes"
                rows={4}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={copy.notesPlaceholder}
                className="w-full rounded border border-light-outline-variant bg-light-surface px-4 py-2.5 font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-1 focus:ring-light-primary resize-y"
              />
            </div>

            <div className="flex flex-wrap items-center justify-end gap-3 pt-2 border-t border-light-outline-variant">
              <button
                type="button"
                onClick={onClose}
                disabled={submitting}
                className="inline-flex items-center justify-center rounded bg-light-surface hover:border-light-primary hover:text-light-primary text-light-on-surface border border-light-outline-variant px-5 py-2.5 min-h-11 font-label text-label-lg transition-colors duration-state-change"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center justify-center gap-2 rounded bg-light-primary hover:bg-light-primary-hover text-light-on-primary px-6 py-2.5 min-h-11 font-label text-label-lg transition-colors duration-state-change disabled:opacity-60"
              >
                <span>{submitting ? "Submitting..." : "Submit Inquiry"}</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
