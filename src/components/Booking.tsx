"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Plus } from "lucide-react";
import EnquiryForm from "./EnquiryForm";

/** Booking enquiry at the end of Spaces. The bar grows into the form in place.
 *  Any link to #enquire opens it. */
export default function Booking() {
  const [open, setOpen] = useState(false);
  const reduce = useReducedMotion();

  useEffect(() => {
    const check = () => window.location.hash === "#enquire" && setOpen(true);
    const onClick = (e: MouseEvent) => {
      if ((e.target as Element).closest?.('a[href$="#enquire"]')) setOpen(true);
    };
    const t = window.setTimeout(check, 0);
    window.addEventListener("hashchange", check);
    document.addEventListener("click", onClick);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("hashchange", check);
      document.removeEventListener("click", onClick);
    };
  }, []);

  return (
    <div className={`booking ${open ? "is-open" : ""}`} id="enquire">
      <button className="booking__bar" aria-expanded={open} aria-controls="booking-form" onClick={() => setOpen((v) => !v)}>
        <span>
          <strong>Enquire about a space</strong>
          <span>For suitable performances, cultural events, educational programmes and conferences. General questions are welcome too.</span>
        </span>
        <Plus size={28} strokeWidth={1.5} aria-hidden="true" />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id="booking-form"
            className="booking__panel"
            initial={reduce ? false : { height: 0 }}
            animate={{ height: "auto" }}
            exit={reduce ? undefined : { height: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          >
            <EnquiryForm
              mode="main"
              title="Make an enquiry"
              intro=""
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
