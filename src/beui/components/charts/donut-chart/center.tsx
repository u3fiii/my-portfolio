"use client";

/* The value rolls digit by digit (up when it grows, down when it shrinks) in
 * a stable container, and the caption slides through a clipped line, so
 * moving between segments reads as one readout updating rather than a
 * replaced block. Reduced motion: both swap with a short fade. */

import { AnimatePresence, motion } from "framer-motion";
import { type ReactNode, useState } from "react";
import { DigitSwap } from "../../motion/digit-swap";
import { SwappingText } from "@animate-ui/react/primitives/texts/swapping";
import { EASE_OUT } from "../../../lib/ease";
import { cn } from "../../../lib/utils";
import { useDonutChart } from "./context";
import type { PlacedSegment } from "./model";

export type DonutChartCenterProps = {
  /**
   * Custom content for the hole. Receives the focused segment, or null when
   * nothing is focused, and the total. Defaults to a rolling value and caption.
   */
  children?: (segment: PlacedSegment | null, total: number) => ReactNode;
  /** Caption under the total when nothing is focused. */
  totalLabel?: ReactNode;
  formatCaption?: (segment: PlacedSegment) => ReactNode;
  className?: string;
  softTransition?: boolean;
};

export function DonutChartCenter({ children, totalLabel, formatCaption, className, softTransition = false }: DonutChartCenterProps) {
  const { placed, active, total, formatValue, reduce, t } = useDonutChart();
  const segment = placed.find((item) => item.id === active) ?? null;
  const value = segment?.value ?? total;
  // Roll digits in the direction the value moved, adjusted during render so
  // the first frame of a change already rolls the right way.
  const [previous, setPrevious] = useState(value);
  const [direction, setDirection] = useState<"up" | "down">("up");
  if (value !== previous) {
    setPrevious(value);
    setDirection(value > previous ? "up" : "down");
  }

  if (children) {
    return (
      <div aria-live="polite" className={cn("relative max-w-[56%]", className)}>
        {children(segment, total)}
      </div>
    );
  }

  if (softTransition) {
    const caption = segment ? (formatCaption ? formatCaption(segment) : segment.name) : (totalLabel === undefined ? t("total") : totalLabel);
    return (
      <div aria-live="polite" className={cn("relative max-w-[70%]", className)}>
        <div className="flex flex-col items-center">
          <span className="pindo-donut-value text-2xl font-medium tracking-tight tabular-nums" data-highlight={segment ? "true" : undefined}
            style={{ color: segment?.color, textShadow: segment ? `0 0 14px ${segment.color}70` : "none" }}>
            {reduce ? formatValue(value) : <span className="grid items-center justify-items-center">
              <AnimatePresence initial={false} mode="sync">
                <motion.span key={value} className="col-start-1 row-start-1"
                  initial={{ opacity: 0, y: 3, filter: "blur(1.5px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={{ opacity: 0, y: -3, filter: "blur(1.5px)" }}
                  transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}>
                  {formatValue(value)}
                </motion.span>
              </AnimatePresence>
            </span>}
          </span>
          <span className="pindo-donut-caption mt-1 flex items-center justify-center gap-1.5 whitespace-nowrap text-xs leading-4 text-muted-foreground">
            {typeof caption === "string" && !reduce ? <SwappingText text={caption} stagger={0.015} transition={{ duration: 0.3, ease: "easeOut" }} /> : caption}
          </span>
        </div>
      </div>
    );
  }

  return (
    <div aria-live="polite" className={cn("relative max-w-[56%]", className)}>
      <p className="text-2xl font-medium tracking-tight tabular-nums">
        <DigitSwap value={formatValue(value)} direction={direction} />
      </p>
      <div className="relative mt-1 h-4 overflow-hidden">
        <AnimatePresence initial={false} mode="popLayout">
          <motion.p
            key={segment?.id ?? "total"}
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: "100%" }}
            animate={{ opacity: 1, y: "0%" }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: "-100%" }}
            transition={{ duration: reduce ? 0.12 : 0.22, ease: EASE_OUT }}
            className="flex items-center justify-center gap-1.5 whitespace-nowrap text-xs leading-4 text-muted-foreground"
          >
            {segment ? (
              <>
                <span
                  aria-hidden="true"
                  className="size-2 shrink-0 rounded-full"
                  style={{ backgroundColor: segment.color }}
                />
                <span className="truncate">
                  {formatCaption ? formatCaption(segment) : `${segment.name} · ${(segment.share * 100).toFixed(1)}%`}
                </span>
              </>
            ) : (
              totalLabel === undefined ? t("total") : totalLabel
            )}
          </motion.p>
        </AnimatePresence>
      </div>
    </div>
  );
}
