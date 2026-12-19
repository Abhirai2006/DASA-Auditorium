"use client";

import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "framer-motion";
import { useState } from "react";
import { ArrowUp } from "lucide-react";

// Back-to-top button with a ring showing how far down the page you are.
export default function ToTop() {
  const { scrollY, scrollYProgress } = useScroll();
  const [visible, setVisible] = useState(false);
  useMotionValueEvent(scrollY, "change", (y) => setVisible(y > 900));

  const toTop = () => {
    if (document.documentElement.classList.contains("lenis")) {
      window.dispatchEvent(new CustomEvent("dasa:scroll-to", { detail: "#top" }));
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.button
          className="to-top"
          onClick={toTop}
          aria-label="Back to top"
          initial={{ opacity: 0, scale: 0.6 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.6 }}
          transition={{ duration: 0.3 }}
        >
          <svg className="ring" viewBox="0 0 52 52" aria-hidden="true">
            <circle cx="26" cy="26" r="24" fill="none" stroke="rgba(243,238,229,.15)" strokeWidth="2" />
            <motion.circle
              cx="26"
              cy="26"
              r="24"
              fill="none"
              stroke="#C37547"
              strokeWidth="2"
              style={{ pathLength: scrollYProgress }}
            />
          </svg>
          <ArrowUp size={18} />
        </motion.button>
      )}
    </AnimatePresence>
  );
}
