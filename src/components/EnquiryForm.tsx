"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Check, Loader2 } from "lucide-react";
import { programmes } from "@/lib/site";
import { formatLongDate, todayYmd } from "@/lib/events";
import { useClientValue } from "@/lib/useClientValue";
import { supabase } from "@/lib/supabase";

// Fields follow section 5 of the content pack.
// Enquiries are saved in Supabase and read in the admin page.

type Mode = "main" | "event";
type Values = Record<string, string | boolean>;

// Enquiry types are not listed in the content pack; these are proposed and need DASA's confirmation.
const ENQUIRY_TYPES = ["Venue hire", "General enquiry", "Partnership / collaboration", "Other"];

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE = /^\+?[\d\s-]{10,15}$/;

function validate(v: Values, mode: Mode) {
  const e: Record<string, string> = {};
  if (!String(v.name ?? "").trim()) e.name = "Please enter your name.";
  if (!PHONE.test(String(v.phone ?? "").trim())) e.phone = "Please enter a valid phone number.";
  if (!EMAIL.test(String(v.email ?? "").trim())) e.email = "Please enter a valid email address.";
  if (mode === "main" && !v.enquiryType) e.enquiryType = "Please choose an enquiry type.";
  if (mode === "main" && v.alternateDate && v.preferredDate && v.alternateDate === v.preferredDate)
    e.alternateDate = "Pick a different date from your preferred one.";
  if (!String(v.message ?? "").trim()) e.message = "Please add a short message.";
  if (!v.consent) e.consent = "Please confirm we can contact you.";
  return e;
}

function Field({
  id,
  label,
  optional,
  error,
  children,
}: {
  id: string;
  label: string;
  optional?: boolean;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={`field ${error ? "field--error" : ""}`}>
      <label htmlFor={id}>
        {label} {optional ? <span className="opt">(optional)</span> : <span className="req" aria-hidden="true">*</span>}
      </label>
      {children}
      {error && (
        <span className="field__error" id={`${id}-error`}>
          {error}
        </span>
      )}
    </div>
  );
}

export default function EnquiryForm({
  mode = "main",
  eventTitle,
  title,
  intro,
}: {
  mode?: Mode;
  eventTitle?: string;
  title: string;
  intro: string;
}) {
  const reduce = useReducedMotion();
  const doneRef = useRef<HTMLHeadingElement>(null);
  const [values, setValues] = useState<Values>({ event: eventTitle ?? "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  // Browser-only, so the static HTML and the browser agree (no hydration mismatch).
  const today = useClientValue<string | undefined>(todayYmd, undefined);

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const val = e.target instanceof HTMLInputElement && e.target.type === "checkbox" ? e.target.checked : e.target.value;
    setValues((v) => ({ ...v, [k]: val }));
    if (errors[k]) setErrors((er) => ({ ...er, [k]: "" }));
  };

  const a11y = (k: string) => ({
    id: `${mode}-${k}`,
    name: k,
    "aria-invalid": Boolean(errors[k]) || undefined,
    "aria-describedby": errors[k] ? `${mode}-${k}-error` : undefined,
    onChange: set(k),
  });

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const found = validate(values, mode);
    setErrors(found);
    const firstBad = Object.keys(found).find((k) => found[k]);
    if (firstBad) {
      document.getElementById(`${mode}-${firstBad}`)?.focus();
      return;
    }
    setStatus("sending");
    const { name, phone, email, ...rest } = values;
    const { error } = await supabase()
      .from("enquiries")
      .insert({
        kind: mode,
        name: String(name).trim(),
        phone: String(phone).trim(),
        email: String(email).trim(),
        event_title: mode === "event" ? eventTitle ?? null : null,
        data: rest,
      });
    if (error) {
      setStatus("error");
      return;
    }
    setStatus("done");
    // The card gets shorter on success; keep the thank-you message on screen.
    requestAnimationFrame(() =>
      document.getElementById(`${mode}-form-card`)?.scrollIntoView({ behavior: "smooth", block: "center" })
    );
  };

  // Move keyboard and screen-reader focus to the confirmation once it is on screen.
  useEffect(() => {
    if (status !== "done") return;
    const t = window.setTimeout(() => doneRef.current?.focus({ preventScroll: true }), 450);
    return () => window.clearTimeout(t);
  }, [status]);

  const reset = () => {
    setValues({ event: eventTitle ?? "" });
    setErrors({});
    setStatus("idle");
  };

  const v = (k: string) => String(values[k] ?? "");

  return (
    <div className="form-card" id={mode === "event" ? "event-enquiry" : undefined}>
      <span id={`${mode}-form-card`} aria-hidden="true" />
      <AnimatePresence mode="wait" initial={false}>
        {status === "done" ? (
          <motion.div
            key="done"
            className="form-success"
            role="status"
            initial={reduce ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
          >
            <motion.span
              className="form-success__icon"
              aria-hidden="true"
              initial={reduce ? false : { scale: 0.4 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 320, damping: 16 }}
            >
              <Check size={28} />
            </motion.span>
            <h2 className="form-card__title" ref={doneRef} tabIndex={-1}>
              Thank you, {v("name").trim().split(" ")[0]}. We have your enquiry.
            </h2>
            <p>The DASA team will reply by phone or email.</p>
            <dl>
              {(
                [
                  [mode === "event" ? "Event" : "Enquiry", mode === "event" ? v("event") : v("enquiryType")],
                  ["Preferred date", v("preferredDate") && formatLongDate(v("preferredDate"))],
                  ["Email", v("email")],
                  ["Phone", v("phone")],
                ] as const
              )
                .filter(([, value]) => value)
                .map(([k, value]) => (
                  <div key={k}>
                    <dt>{k}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
            </dl>
            <button className="link-arrow" onClick={reset}>
              Send another enquiry <ArrowRight size={14} aria-hidden="true" />
            </button>
          </motion.div>
        ) : (
          <motion.div key="form" initial={false} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
            <h2 className="form-card__title">{title}</h2>
            {intro && <p>{intro}</p>}
            <form className="form" noValidate onSubmit={onSubmit}>
              <div className="form__row form__row--2">
                <Field id={`${mode}-name`} label="Name" error={errors.name}>
                  <input type="text" autoComplete="name" value={v("name")} {...a11y("name")} />
                </Field>
                <Field id={`${mode}-organisation`} label="Organisation" optional>
                  <input type="text" autoComplete="organization" value={v("organisation")} {...a11y("organisation")} />
                </Field>
              </div>

              <div className="form__row form__row--2">
                <Field id={`${mode}-phone`} label="Phone" error={errors.phone}>
                  <input type="tel" inputMode="tel" autoComplete="tel" placeholder="+91" value={v("phone")} {...a11y("phone")} />
                </Field>
                {mode === "main" ? (
                  <Field id={`${mode}-whatsapp`} label="WhatsApp" optional>
                    <input type="tel" inputMode="tel" placeholder="If different from phone" value={v("whatsapp")} {...a11y("whatsapp")} />
                  </Field>
                ) : (
                  <Field id={`${mode}-email`} label="Email" error={errors.email}>
                    <input type="email" autoComplete="email" value={v("email")} {...a11y("email")} />
                  </Field>
                )}
              </div>

              {mode === "main" && (
                <div className="form__row form__row--2">
                  <Field id={`${mode}-email`} label="Email" error={errors.email}>
                    <input type="email" autoComplete="email" value={v("email")} {...a11y("email")} />
                  </Field>
                  <Field id={`${mode}-enquiryType`} label="Enquiry type" error={errors.enquiryType}>
                    <select value={v("enquiryType")} {...a11y("enquiryType")}>
                      <option value="">Choose one</option>
                      {ENQUIRY_TYPES.map((t) => (
                        <option key={t}>{t}</option>
                      ))}
                    </select>
                  </Field>
                </div>
              )}

              {mode === "main" ? (
                <>
                  <div className="form__row form__row--2">
                    <Field id={`${mode}-preferredDate`} label="Preferred event date" optional>
                      <input type="date" min={today} value={v("preferredDate")} {...a11y("preferredDate")} />
                    </Field>
                    <Field id={`${mode}-alternateDate`} label="Alternate date" optional error={errors.alternateDate}>
                      <input type="date" min={today} value={v("alternateDate")} {...a11y("alternateDate")} />
                    </Field>
                  </div>
                  <div className="form__row form__row--2">
                    <Field id={`${mode}-eventType`} label="Event type" optional>
                      <select value={v("eventType")} {...a11y("eventType")}>
                        <option value="">Choose one</option>
                        {programmes.map((p) => (
                          <option key={p.id}>{p.name}</option>
                        ))}
                        <option>Other</option>
                      </select>
                    </Field>
                    <Field id={`${mode}-audience`} label="Expected audience / guests" optional>
                      <input type="number" min={1} inputMode="numeric" value={v("audience")} {...a11y("audience")} />
                    </Field>
                  </div>
                </>
              ) : (
                <div className="form__row form__row--2">
                  <Field id={`${mode}-event`} label="Event">
                    <input type="text" readOnly value={v("event")} {...a11y("event")} />
                  </Field>
                  <Field id={`${mode}-attendees`} label="Number of tickets / attendees" optional>
                    <input type="number" min={1} inputMode="numeric" value={v("attendees")} {...a11y("attendees")} />
                  </Field>
                </div>
              )}

              <Field id={`${mode}-message`} label={mode === "main" ? "Message" : "Question or message"} error={errors.message}>
                <textarea
                  value={v("message")}
                  placeholder={
                    mode === "main"
                      ? "Tell us about your event or question: timings, setup, technical needs…"
                      : "What would you like to know?"
                  }
                  {...a11y("message")}
                />
              </Field>

              <div className={`field ${errors.consent ? "field--error" : ""}`}>
                <label className="consent" htmlFor={`${mode}-consent`}>
                  <input type="checkbox" checked={Boolean(values.consent)} {...a11y("consent")} />
                  <span>
                    I agree that DASA may use these details to reply to this enquiry, as explained in the{" "}
                    <Link href="/privacy/" target="_blank">
                      privacy notice
                    </Link>
                    .
                  </span>
                </label>
                <p className="form__age">Under 18? Please ask a parent, guardian or teacher to send this for you.</p>
                {errors.consent && (
                  <span className="field__error" id={`${mode}-consent-error`}>
                    {errors.consent}
                  </span>
                )}
              </div>

              {status === "error" && (
                <p className="field__error" role="alert">
                  Sorry, your enquiry couldn&apos;t be sent. Please try again in a moment.
                </p>
              )}
              <div className="form__submit">
                <small>
                  <span aria-hidden="true">*</span> Required
                </small>
                <button className="btn" type="submit" disabled={status === "sending"}>
                  {status === "sending" ? (
                    <>
                      Sending <Loader2 size={16} className="spin" aria-hidden="true" />
                    </>
                  ) : (
                    <>
                      Send enquiry <ArrowRight size={16} aria-hidden="true" />
                    </>
                  )}
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
