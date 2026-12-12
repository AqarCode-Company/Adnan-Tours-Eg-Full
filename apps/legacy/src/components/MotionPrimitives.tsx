import React, { type ReactNode } from 'react';
import {
  AnimatePresence,
  motion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';

export const EASE_LUXURY: [number, number, number, number] = [0.16, 1, 0.3, 1];
export const SPRING_SNAPPY = { type: 'spring' as const, stiffness: 360, damping: 30, mass: 0.8 };
export const SPRING_GENTLE = { type: 'spring' as const, stiffness: 220, damping: 26, mass: 0.9 };

export function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className="fixed top-0 inset-x-0 h-[2.5px] bg-gradient-to-r from-[#4c8c8a] via-[#d9c8a7] to-[#4c8c8a] origin-left rtl:origin-right z-[80] pointer-events-none"
    />
  );
}

export function PageTransition({
  routeKey,
  children,
}: {
  routeKey: string;
  children: ReactNode;
}) {
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={routeKey}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -6 }}
        transition={{ duration: 0.24, ease: EASE_LUXURY }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}

export function RevealSection({
  children,
  className = '',
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.55, delay, ease: EASE_LUXURY }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerGrid({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.05 }}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: 0.08,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 22, scale: 0.98 },
        visible: {
          opacity: 1,
          y: 0,
          scale: 1,
          transition: { duration: 0.5, ease: EASE_LUXURY },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function InteractiveCard({
  children,
  className = '',
  onClick,
}: {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
}) {
  return (
    <motion.div
      whileHover={{ y: -5 }}
      whileTap={{ scale: 0.99 }}
      transition={SPRING_SNAPPY}
      onClick={onClick}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function HeroParallaxImage({
  src,
  alt,
  className = '',
}: {
  src: string;
  alt: string;
  className?: string;
}) {
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 700], [0, 70]);
  const scale = useTransform(scrollY, [0, 700], [1.03, 1.11]);

  return (
    <motion.img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      style={{ y, scale }}
      initial={{ opacity: 0.45, scale: 1.09 }}
      animate={{ opacity: 0.88, scale: 1.03 }}
      transition={{ duration: 1.0, ease: EASE_LUXURY }}
      className={className}
    />
  );
}

export function PageHeroBanner({
  eyebrow,
  title,
  description,
  imageSrc,
  imageAlt,
  actions,
}: {
  eyebrow: string;
  title: string;
  description: string;
  imageSrc: string;
  imageAlt: string;
  actions?: ReactNode;
}) {
  return (
    <section className="relative rounded-2xl bg-[#10243a] text-[#f7f4ed] mb-8 border border-[#10243a]/15 dark:border-[#d9c8a7]/20 shadow-xl">
      <div className="absolute inset-0 overflow-hidden rounded-2xl pointer-events-none">
        <motion.img
          src={imageSrc}
          alt={imageAlt}
          referrerPolicy="no-referrer"
          initial={{ scale: 1.08, opacity: 0.35 }}
          animate={{ scale: 1.0, opacity: 0.48 }}
          transition={{ duration: 0.9, ease: EASE_LUXURY }}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0b1827] via-[#0b1827]/75 to-[#10243a]/40" />
      </div>

      <div className="relative z-20 p-6 sm:p-8 lg:p-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <motion.div
          initial="hidden"
          animate="visible"
          variants={{
            hidden: {},
            visible: { transition: { staggerChildren: 0.08 } },
          }}
          className="max-w-2xl space-y-2.5"
        >
          <motion.span
            variants={{
              hidden: { opacity: 0, y: 12 },
              visible: { opacity: 1, y: 0, transition: { duration: 0.45, ease: EASE_LUXURY } },
            }}
            className="inline-block text-xs font-bold text-[#d9c8a7]"
          >
            {eyebrow}
          </motion.span>
          <motion.h1
            variants={{
              hidden: { opacity: 0, y: 18 },
              visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease: EASE_LUXURY } },
            }}
            className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-[#f7f4ed] leading-tight"
          >
            {title}
          </motion.h1>
          <motion.p
            variants={{
              hidden: { opacity: 0, y: 14 },
              visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE_LUXURY } },
            }}
            className="text-sm text-[#f7f4ed]/85 leading-relaxed"
          >
            {description}
          </motion.p>
        </motion.div>

        {actions && (
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.16, ease: EASE_LUXURY }}
            className="shrink-0"
          >
            {actions}
          </motion.div>
        )}
      </div>
    </section>
  );
}

export function MotionTabPill({ layoutId }: { layoutId: string }) {
  return (
    <motion.span
      layoutId={layoutId}
      transition={SPRING_SNAPPY}
      className="absolute inset-0 rounded-xl bg-[#10243a] dark:bg-[#d9c8a7] shadow-sm -z-10"
    />
  );
}

export function ModalPresence({
  open,
  onClose,
  children,
  alignTop = false,
}: {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
  alignTop?: boolean;
}) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
          className={`fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex justify-center p-4 overflow-y-auto ${
            alignTop ? 'items-start pt-20 sm:pt-24' : 'items-center'
          }`}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={SPRING_SNAPPY}
            onClick={(e) => e.stopPropagation()}
            className="w-full flex justify-center"
          >
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
