"use client";

import { useState } from "react";
import { Mail, MessageCircle, Phone, Trash2 } from "lucide-react";
import Folk from "@/components/Folk";
import { formatLongDate } from "@/lib/events";
import { supabase } from "@/lib/supabase";
import type { Enquiry } from "./data";
import { Notice, Remove, useLoad, type Note } from "./ui";

const FILTERS = [
  ["new", "New"],
  ["replied", "Replied"],
  ["archived", "Archived"],
  ["all", "All"],
] as const;

const LABELS: Record<string, string> = {
  organisation: "Organisation",
  whatsapp: "WhatsApp",
  enquiryType: "About",
  preferredDate: "Preferred date",
  alternateDate: "Another date",
  eventType: "Type of event",
  audience: "Expected audience",
  attendees: "Number of people",
};

/** A wa.me link needs the country code; ten digits means an Indian mobile number. */
function chat(r: Enquiry) {
  const own = typeof r.data.whatsapp === "string" ? r.data.whatsapp : "";
  let n = (own || r.phone).replace(/\D/g, "").replace(/^0+/, "");
  if (n.length === 10) n = `91${n}`;
  return `https://wa.me/${n}`;
}

export default function Enquiries({ onChange }: { onChange: () => void }) {
  const [rows, setRows] = useState<Enquiry[] | null>(null);
  const [filter, setFilter] = useState<(typeof FILTERS)[number][0]>("new");
  const [note, setNote] = useState<Note>(null);

  const load = useLoad(async () => {
    const { data, error } = await supabase().from("enquiries").select("*").order("created_at", { ascending: false });
    if (error) setNote({ text: `Could not load the enquiries: ${error.message}`, bad: true });
    else setRows(data as Enquiry[]);
  });

  const mark = async (r: Enquiry, status: Enquiry["status"]) => {
    const { error } = await supabase().from("enquiries").update({ status }).eq("id", r.id);
    setNote(
      error
        ? { text: `Could not update it: ${error.message}`, bad: true }
        : { text: status === "replied" ? `Marked as replied to ${r.name}.` : status === "archived" ? "Moved to the archive." : "Marked as new." }
    );
    load();
    onChange();
  };
  const remove = async (r: Enquiry) => {
    const { error } = await supabase().from("enquiries").delete().eq("id", r.id);
    setNote(error ? { text: `Could not delete it: ${error.message}`, bad: true } : { text: "Enquiry deleted." });
    load();
    onChange();
  };

  const shown = (rows ?? []).filter((r) => filter === "all" || r.status === filter);
  return (
    <>
      <h1>Enquiries</h1>
      <div className="adm-filter" role="group" aria-label="Show">
        {FILTERS.map(([id, label]) => (
          <button key={id} type="button" aria-pressed={filter === id} onClick={() => setFilter(id)}>
            {label}
            {rows && <span>{id === "all" ? rows.length : rows.filter((r) => r.status === id).length}</span>}
          </button>
        ))}
      </div>
      <Notice note={note} onClose={() => setNote(null)} />
      {!rows ? (
        !note && <p className="adm-lead" role="status">Loading…</p>
      ) : shown.length === 0 ? (
        <div className="adm-none">
          <Folk kinds={["reader"]} color="#97402a" gap="#f3eee5" size={0.86} />
          <p>{filter === "new" ? "Nothing new. Every enquiry has been looked at." : "Nothing here."}</p>
        </div>
      ) : (
        <ul className="enq">
          {shown.map((r) => {
            const about = r.kind === "event" ? r.event_title : null;
            const msg = String(r.data.message ?? "").trim();
            const subject = encodeURIComponent(about ? `${about} at DASA` : "Your enquiry to DASA");
            const facts = Object.entries(r.data).filter(([k, val]) => LABELS[k] && val !== "" && val !== false && val != null);
            return (
              <li key={r.id}>
                <div className="enq__who">
                  <h2>{r.name}</h2>
                  <p>
                    {new Date(r.created_at).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" })}
                    <br />
                    {r.phone}
                    <br />
                    {r.email}
                  </p>
                </div>
                <div className="enq__what">
                  {about && <h3>{about}</h3>}
                  {msg && <blockquote>{msg}</blockquote>}
                  {facts.length > 0 && (
                    <dl>
                      {facts.map(([k, val]) => (
                        <div key={k}>
                          <dt>{LABELS[k]}</dt>
                          <dd>{val === true ? "Yes" : /^\d{4}-\d\d-\d\d$/.test(String(val)) ? formatLongDate(String(val)) : String(val)}</dd>
                        </div>
                      ))}
                    </dl>
                  )}
                  <div className="adm-acts">
                    <a className="adm-act adm-act--main" href={`tel:${r.phone.replace(/[^\d+]/g, "")}`} aria-label={`Call ${r.name}`}>
                      <Phone size={16} aria-hidden="true" /> Call
                    </a>
                    <a className="adm-act adm-act--main" href={chat(r)} target="_blank" rel="noreferrer" aria-label={`WhatsApp ${r.name}`}>
                      <MessageCircle size={16} aria-hidden="true" /> WhatsApp
                    </a>
                    <a className="adm-act adm-act--main" href={`mailto:${r.email}?subject=${subject}`} aria-label={`Email ${r.name}`}>
                      <Mail size={16} aria-hidden="true" /> Email
                    </a>
                  </div>
                  <div className="adm-acts">
                    {r.status !== "replied" && (
                      <button type="button" className="adm-act" onClick={() => mark(r, "replied")}>
                        Mark as replied
                      </button>
                    )}
                    {r.status !== "archived" && (
                      <button type="button" className="adm-act" onClick={() => mark(r, "archived")}>
                        Archive
                      </button>
                    )}
                    {r.status !== "new" && (
                      <button type="button" className="adm-act" onClick={() => mark(r, "new")}>
                        Mark as new
                      </button>
                    )}
                    <Remove what={`the enquiry from ${r.name}`} onYes={() => remove(r)}>
                      <Trash2 size={16} aria-hidden="true" /> Delete
                    </Remove>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
