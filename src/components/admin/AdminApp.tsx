"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { Session } from "@supabase/supabase-js";
import { ExternalLink, LogOut } from "lucide-react";
import { ArchMark } from "@/components/BrandMark";
import { drawFigure, type Kind } from "@/lib/folk";
import { supabase } from "@/lib/supabase";
import { lerp, sheet, useFrame } from "@/lib/useFrame";
import { draft, type Tab } from "./data";
import Login, { Gate } from "./Gate";
import Today from "./Today";
import Events from "./Events";
import ArtPhotos from "./ArtPhotos";
import Gallery from "./Gallery";
import Details from "./Details";
import Enquiries from "./Enquiries";

// ---------------------------------------------------------------------------
// DASA admin. Everything here runs in the browser and talks to Supabase.
// Row-level security (supabase/schema.sql) makes sure only accounts listed in
// the `admins` table can change anything.
// ---------------------------------------------------------------------------

const TABS: { id: Tab; label: string; kind: Kind }[] = [
  { id: "today", label: "Today", kind: "lamp" },
  { id: "events", label: "Events", kind: "drummer" },
  { id: "enquiries", label: "Enquiries", kind: "reader" },
  { id: "gallery", label: "Gallery", kind: "dancer" },
  { id: "art", label: "Art form photos", kind: "yaksha" },
  { id: "details", label: "Site details", kind: "piper" },
];

const onHash = (f: () => void) => {
  window.addEventListener("hashchange", f);
  return () => window.removeEventListener("hashchange", f);
};
const hash = () => window.location.hash.slice(1);

/** The figure on the side wall. It walks to whichever section is open. */
function Walker({ nav, tab }: { nav: React.RefObject<HTMLElement | null>; tab: Tab }) {
  const box = useRef<HTMLDivElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  const at = useRef({ y: -1, kind: "lamp" as Kind });
  useFrame(box, ({ t, still }) => {
    const el = nav.current?.querySelector<HTMLElement>("[aria-current]");
    if (!cv.current || !el || !cv.current.clientWidth) return;
    const { c, w } = sheet(cv.current);
    const goal = el.offsetTop + el.offsetHeight;
    const a = at.current;
    if (a.y < 0 || still) a.y = goal;
    const left = goal - a.y;
    a.y = Math.abs(left) < 0.4 ? goal : lerp(a.y, goal, 0.13);
    const go = Math.min(1, Math.abs(left) / 26);
    if (go < 0.5) a.kind = TABS.find((x) => x.id === tab)!.kind;
    drawFigure(c, a.kind, t * 0.6, { x: w - 34, y: a.y - 3 - Math.sin(go * Math.PI) * 7, size: 50, color: "#f7ecdd", gap: "#5f2c1b", walk: go, phase: a.y / 7 });
  });
  return (
    <div ref={box} className="rail__walker" aria-hidden="true">
      <canvas ref={cv} />
    </div>
  );
}

function Backstage({ email, entered }: { email: string; entered: boolean }) {
  const name = useSyncExternalStore(onHash, hash, () => "");
  const tab = TABS.find((t) => t.id === name)?.id ?? "today";
  const [fresh, setFresh] = useState(0);
  const nav = useRef<HTMLElement>(null);
  const main = useRef<HTMLElement>(null);

  const count = useCallback(async () => {
    const { count: n } = await supabase().from("enquiries").select("id", { count: "exact", head: true }).eq("status", "new");
    setFresh(n ?? 0);
  }, []);
  useEffect(() => {
    const t = window.setTimeout(count, 0);
    return () => window.clearTimeout(t);
  }, [count, tab]);

  // a reload or a closed tab should not lose a half-written event
  useEffect(() => {
    const stay = (e: BeforeUnloadEvent) => {
      if (draft.open) e.preventDefault();
    };
    window.addEventListener("beforeunload", stay);
    return () => window.removeEventListener("beforeunload", stay);
  }, []);

  useEffect(() => {
    nav.current?.querySelector("[aria-current]")?.scrollIntoView({ block: "nearest", inline: "center" });
  }, [tab]);

  const go = (id: Tab) => {
    if (draft.open && !window.confirm("You have changes that aren't saved. Leave without saving?")) return;
    draft.set(false);
    window.history.pushState(null, "", `#${id}`);
    window.dispatchEvent(new HashChangeEvent("hashchange"));
    window.scrollTo({ top: 0 });
    main.current?.focus({ preventScroll: true });
  };

  return (
    <div className="adm">
      <aside className="rail brick">
        <div className="rail__brand">
          <ArchMark className="rail__mark" />
          <span>
            <strong>DASA</strong>
            <small>Backstage</small>
          </span>
        </div>
        <nav ref={nav} className="rail__nav" aria-label="Admin sections">
          {TABS.map((t) => (
            <button key={t.id} type="button" aria-current={tab === t.id ? "page" : undefined} onClick={() => go(t.id)}>
              {t.label}
              {t.id === "enquiries" && fresh > 0 && (
                <b>
                  {fresh}
                  <span className="sr-only"> new</span>
                </b>
              )}
            </button>
          ))}
          <Walker nav={nav} tab={tab} />
        </nav>
        <div className="rail__foot">
          <a href="/" target="_blank" rel="noreferrer">
            <ExternalLink size={17} aria-hidden="true" /> <span>Open the website</span>
          </a>
          <button type="button" onClick={() => supabase().auth.signOut()} title={`Signed in as ${email}`}>
            <LogOut size={17} aria-hidden="true" /> <span>Sign out</span>
          </button>
        </div>
      </aside>
      <main id="main" ref={main} tabIndex={-1} className="adm-main">
        <div key={tab} className="adm-page">
          {tab === "today" && <Today go={go} />}
          {tab === "events" && <Events />}
          {tab === "enquiries" && <Enquiries onChange={count} />}
          {tab === "gallery" && <Gallery />}
          {tab === "art" && <ArtPhotos />}
          {tab === "details" && <Details />}
        </div>
      </main>
      {entered && <div className="adm-sweep brick" aria-hidden="true" />}
    </div>
  );
}

export default function AdminApp() {
  const [session, setSession] = useState<Session | null>(null);
  const [checked, setChecked] = useState(false);
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [entered, setEntered] = useState(false);
  const user = session?.user.id;

  useEffect(() => {
    const sb = supabase();
    sb.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setChecked(true);
    });
    const { data: sub } = sb.auth.onAuthStateChange((_e, s) => {
      setSession(s);
      if (!s) {
        draft.set(false);
        setIsAdmin(null);
      }
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!user) return;
    supabase()
      .from("admins")
      .select("user_id")
      .eq("user_id", user)
      .maybeSingle()
      .then(({ data }) => setIsAdmin(Boolean(data)));
  }, [user]);

  if (!checked) return <Gate><p role="status">Opening…</p></Gate>;
  if (!session) return <Login onEnter={() => setEntered(true)} />;
  if (isAdmin === null) return <Gate><p role="status">Opening…</p></Gate>;
  if (!isAdmin)
    return (
      <Gate>
        <h1>No access yet</h1>
        <p>
          You&apos;re signed in as {session.user.email}, but this account isn&apos;t on DASA&apos;s admin list. Ask the
          site owner to add you.
        </p>
        <button className="btn" onClick={() => supabase().auth.signOut()}>
          Sign out
        </button>
      </Gate>
    );
  return <Backstage email={session.user.email ?? ""} entered={entered} />;
}
