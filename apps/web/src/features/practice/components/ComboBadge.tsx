import { AnimatePresence, motion } from "motion/react";
import { Flame } from "lucide-react";

export function ComboBadge({ combo }: { combo: number }) {
  return (
    <div className="flex h-9 min-w-[104px] items-center justify-center">
      <AnimatePresence mode="popLayout" initial={false}>
        {combo > 0 ? (
          <motion.span
            key={combo}
            initial={{ scale: 0.7, opacity: 0, y: 4 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0 }}
            transition={{ type: "spring", stiffness: 500, damping: 26 }}
            className="inline-flex items-center gap-1.5 rounded-full border-2 border-lime bg-lime px-3 py-1 text-sm font-black text-ink"
          >
            <Flame className="size-4" />
            连击 x{combo}
          </motion.span>
        ) : (
          <span className="text-xs font-bold text-paper/30">连击待启动</span>
        )}
      </AnimatePresence>
    </div>
  );
}
