import { motion } from "framer-motion";
import { useCellZReducedMotion } from "./home-motion";
import type { ReactNode } from "react";

export const appleEase = [0.25, 0.1, 0.25, 1] as const;

export function PageTransition({ children, routeKey }: { children: ReactNode; routeKey: string }) {
  const reduced = useCellZReducedMotion();
  return (
    <motion.div
      key={routeKey}
      className="page-transition"
      initial={{ opacity: reduced ? 1 : 0, y: reduced ? 0 : 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduced ? 0 : 0.45, ease: appleEase }}
    >
      {children}
    </motion.div>
  );
}

export function Reveal({
  children,
  className = "",
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const reduced = useCellZReducedMotion();
  return (
    <motion.div
      className={className}
      initial={{ opacity: reduced ? 1 : 0, y: reduced ? 0 : 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: reduced ? 0 : 0.65, delay: reduced ? 0 : delay, ease: appleEase }}
    >
      {children}
    </motion.div>
  );
}
