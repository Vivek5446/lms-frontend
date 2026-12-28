"use client";

import { motion, AnimatePresence } from "framer-motion";
import { ReactNode } from "react";

interface StepWrapperProps {
  children: ReactNode;
  stepKey: number;
  title: string;
  subtitle: ReactNode;
  icon: ReactNode;
  accentColor: string;
}

export function StepWrapper({ children, stepKey, title, subtitle, icon, accentColor }: StepWrapperProps) {
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={stepKey}
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -16 }}
        transition={{ duration: 0.35, ease: "easeOut" }}
        className="space-y-4 sm:space-y-6"
      >
        <div className="flex items-center gap-3 sm:gap-4 mb-1 sm:mb-2">
          <div
            className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl flex items-center justify-center text-base sm:text-lg shrink-0"
            style={{ background: "var(--chakra-colors-brand-50, #EFF6FF)", color: "var(--chakra-colors-brand-600, #2563EB)" }}
          >
            {icon}
          </div>
          <div className="min-w-0">
            <h2 className="text-base sm:text-xl font-semibold text-foreground leading-tight">{title}</h2>
            <p className="text-xs sm:text-sm text-muted-foreground">{subtitle}</p>
          </div>
        </div>
        {children}
      </motion.div>
    </AnimatePresence>
  );
}
