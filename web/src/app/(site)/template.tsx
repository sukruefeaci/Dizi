"use client";
import { motion } from "motion/react";

/** Her sayfa geçişinde içerik yumuşakça belirsin. */
export default function Sablon({ children }: { children: React.ReactNode }) {
  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ type: "spring", stiffness: 260, damping: 30 }}>
      {children}
    </motion.div>
  );
}
