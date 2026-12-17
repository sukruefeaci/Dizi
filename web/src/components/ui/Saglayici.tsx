"use client";
import { MotionConfig } from "motion/react";
import { BildirimAlani } from "./Bildirim";

export function Saglayici({ children }: { children: React.ReactNode }) {
  return (
    <MotionConfig reducedMotion="user" transition={{ type: "spring", stiffness: 380, damping: 34 }}>
      {children}
      <BildirimAlani />
    </MotionConfig>
  );
}
