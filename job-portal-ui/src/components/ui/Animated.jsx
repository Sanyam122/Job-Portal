'use client';

import {
  createContext,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
} from 'react';
import {
  // eslint-disable-next-line no-unused-vars
  motion,
  AnimatePresence,
  animate,
  useAnimationControls,
  useInView,
  useReducedMotion,
} from 'motion/react';
import { Card, CardContent } from './Card';

// ============================================
// Motion tokens (tune the feel of everything here)
// ============================================
const EASE_OUT = [0.22, 1, 0.36, 1]; // fast start, long soft landing
const EASE_IN_OUT = [0.65, 0, 0.35, 1];

const SPRING = {
  soft: { type: 'spring', stiffness: 260, damping: 26, mass: 0.9 }, // settling back
  snappy: { type: 'spring', stiffness: 420, damping: 30 }, // hover lift
  press: { type: 'spring', stiffness: 600, damping: 35 }, // tap feedback
  sheet: { type: 'spring', stiffness: 380, damping: 32, mass: 0.9 }, // modals, toasts
};

const VIEWPORT_MARGIN = '0px 0px -50px 0px';

// Read at call time (used outside React, e.g. in scroll helpers)
const prefersReduced = () =>
  typeof window !== 'undefined' &&
  window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

// ============================================
// Constants used by multiple components
// ============================================
const _sizes = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-lg',
  full: 'max-w-4xl',
};

const _typeStyles = {
  info: 'bg-link/10 text-link border-link/20',
  success: 'bg-green-500/10 text-green-600 border-green-500/20 dark:text-green-400',
  error: 'bg-destructive/10 text-destructive border-destructive/20',
  warning: 'bg-yellow-500/10 text-yellow-600 border-yellow-500/20 dark:text-yellow-400',
};

const typeIcons = {
  info: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>,
  success: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>,
  error: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>,
  warning: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L12.732 4.5c-.77-.833-2.186-.833-2.954 0L2.857 16.5c-.77-.833.192 2.5 1.732 2.5z" /></svg>,
};

// ============================================
// Animated Card - Smooth entrance + hover + press
// Uses shared Card component for consistent hover effect (spinning gradient border + glint)
// ============================================
function AnimatedCard({
  children,
  className = '',
  hover = true,
  delay = 0,
  onClick,
  padding = 'lg',
  ...props
}) {
  const reduce = useReducedMotion();
  const isInteractive = hover || Boolean(onClick);

  // Entrance: plays once, when the card scrolls into view
  const entrance = reduce
    ? {}
    : {
        initial: { opacity: 0, y: 24, scale: 0.98 },
        whileInView: {
          opacity: 1,
          y: 0,
          scale: 1,
          transition: { duration: 0.7, delay, ease: EASE_OUT },
        },
        viewport: { once: true, margin: VIEWPORT_MARGIN },
      };

  // Gestures answer the person's action (lift/scale on hover, press feedback)
  const gestures = reduce
    ? {}
    : {
        whileHover: hover ? { y: -4, scale: 1.01, transition: SPRING.snappy } : undefined,
        whileTap: hover || onClick ? { scale: 0.98, transition: SPRING.press } : undefined,
      };

  return (
    <motion.div
      className={className}
      transition={SPRING.soft}
      onClick={onClick}
      {...entrance}
      {...gestures}
      {...props}
    >
      <Card
        padding={padding}
        interactive={isInteractive}
        onClick={onClick}
        className="h-full"
      >
        <CardContent className="pt-0 h-full">
          {children}
        </CardContent>
      </Card>
    </motion.div>
  );
}

// ============================================
// Animated List - Staggered children
// ============================================
const ListContext = createContext(null);

function AnimatedList({
  children,
  className = '',
  staggerDelay = 0.06,
  delay = 0,
  ...props
}) {
  // Items that enter the viewport in the same frame share one "batch",
  // and are staggered in DOM order within it
  const batch = useRef({ count: 0, scheduled: false });
  const value = useMemo(
    () => ({ staggerDelay, delay, batch }),
    [staggerDelay, delay]
  );

  return (
    <ListContext.Provider value={value}>
      <div className={className} {...props}>
        {children}
      </div>
    </ListContext.Provider>
  );
}

// ============================================
// Animated Item - For use inside AnimatedList
// Each item watches itself, so items added later (after data loads)
// still animate in instead of staying invisible.
// ============================================
function AnimatedItem({
  children,
  className = '',
  ...props
}) {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const list = useContext(ListContext);
  const controls = useAnimationControls();
  const inView = useInView(ref, { once: true, margin: VIEWPORT_MARGIN });

  useEffect(() => {
    if (!inView || reduce) return;

    let order = 0;
    if (list) {
      const batch = list.batch.current;
      order = batch.count++;
      if (!batch.scheduled) {
        batch.scheduled = true;
        requestAnimationFrame(() => {
          batch.count = 0;
          batch.scheduled = false;
        });
      }
    }

    controls.start({
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.6,
        ease: EASE_OUT,
        delay: (list?.delay ?? 0) + order * (list?.staggerDelay ?? 0),
      },
    });
  }, [inView, reduce, controls, list]);

  return (
    <motion.div
      ref={ref}
      className={className}
      initial={reduce ? false : { opacity: 0, y: 24 }}
      animate={controls}
      {...props}
    >
      {children}
    </motion.div>
  );
}

// ============================================
// Page Transition Wrapper
// ============================================
function PageTransition({
  children,
  mode = 'fade', // 'fade' | 'slide' | 'scale'
  className = '',
  ...props
}) {
  const reduce = useReducedMotion();

  const from =
    mode === 'slide' ? { opacity: 0, x: 32 } :
    mode === 'scale' ? { opacity: 0, scale: 0.97 } :
    { opacity: 0, y: 16 };

  return (
    <motion.div
      className={className}
      initial={reduce ? false : from}
      animate={{ opacity: 1, x: 0, y: 0, scale: 1 }}
      transition={{ duration: 0.5, ease: EASE_OUT }}
      {...props}
    >
      {children}
    </motion.div>
  );
}

// ============================================
// Modal/Sheet with spring animation
// ============================================
const FOCUSABLE =
  'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])';

function AnimatedModal({
  isOpen,
  onClose,
  children,
  title,
  size = 'md', // 'sm' | 'md' | 'lg' | 'full'
  className = '',
  ...props
}) {
  const reduce = useReducedMotion();
  const panelRef = useRef(null);
  const titleId = useId();
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  // While open: lock page scroll (without layout shift), close on Escape,
  // keep Tab focus inside the dialog, and restore focus on close.
  useEffect(() => {
    if (!isOpen) return;

    const previouslyFocused = document.activeElement;
    const { overflow, paddingRight } = document.body.style;
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;

    document.body.style.overflow = 'hidden';
    if (scrollbarWidth > 0) document.body.style.paddingRight = `${scrollbarWidth}px`;
    panelRef.current?.focus();

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        onCloseRef.current?.();
        return;
      }
      if (e.key !== 'Tab' || !panelRef.current) return;

      const focusable = panelRef.current.querySelectorAll(FOCUSABLE);
      if (!focusable.length) {
        e.preventDefault();
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;

      if (e.shiftKey && (active === first || active === panelRef.current)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && active === last) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = overflow;
      document.body.style.paddingRight = paddingRight;
      previouslyFocused?.focus?.();
    };
  }, [isOpen]);

  const panelMotion = reduce
    ? {
        initial: { opacity: 0 },
        animate: { opacity: 1, transition: { duration: 0.15 } },
        exit: { opacity: 0, transition: { duration: 0.15 } },
      }
    : {
        initial: { opacity: 0, y: 24, scale: 0.96 },
        animate: { opacity: 1, y: 0, scale: 1, transition: SPRING.sheet },
        exit: {
          opacity: 0,
          y: 12,
          scale: 0.98,
          transition: { duration: 0.2, ease: 'easeIn' },
        },
      };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="modal"
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          {/* The overlay fades on its own so its backdrop blur doesn't pop in */}
          <motion.div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { duration: 0.25 } }}
            exit={{ opacity: 0, transition: { duration: 0.2 } }}
            onClick={() => onClose?.()}
            aria-hidden="true"
          />
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={title ? titleId : undefined}
            tabIndex={-1}
            className={`
              relative w-full ${_sizes[size] ?? _sizes.md}
              bg-tertiary-system bg-system
              border border-separator
              rounded-[var(--radius-2xl)]
              shadow-elevation-4
              outline-none
              ${className}
            `}
            {...panelMotion}
            {...props}
          >
            {(title || onClose) && (
              <div className="flex items-center justify-between p-6 border-b border-separator">
                {title && (
                  <h2 id={titleId} className="text-title-2 font-semibold text-label">
                    {title}
                  </h2>
                )}
                {onClose && (
                  <button
                    onClick={() => onClose()}
                    className="p-2 rounded-[var(--radius-md)] text-tertiary-label hover:text-label hover:bg-system-fill transition-colors duration-150"
                    aria-label="Close"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                )}
              </div>
            )}
            <div className="p-6">{children}</div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ============================================
// Toast Notification
// ============================================
function Toast({
  isOpen,
  onClose,
  message,
  type = 'info', // 'info' | 'success' | 'error' | 'warning'
  duration = 4000,
  className = '',
}) {
  const reduce = useReducedMotion();
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  // Auto-dismiss. Uses a ref so a new `onClose` function on every parent
  // render doesn't keep restarting the timer.
  useEffect(() => {
    if (!isOpen) return;
    const timer = setTimeout(() => onCloseRef.current?.(), duration);
    return () => clearTimeout(timer);
  }, [isOpen, duration, message]);

  const hidden = reduce ? { opacity: 0 } : { opacity: 0, x: 48, scale: 0.95 };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="toast"
          className={`
            fixed bottom-6 right-6 z-50
            flex items-center gap-3 px-4 py-3
            rounded-[var(--radius-lg)]
            border shadow-elevation-3
            ${_typeStyles[type] ?? _typeStyles.info}
            ${className}
          `}
          role={type === 'error' ? 'alert' : 'status'}
          initial={hidden}
          animate={{
            opacity: 1,
            x: 0,
            scale: 1,
            transition: reduce ? { duration: 0.15 } : SPRING.sheet,
          }}
          exit={{ ...hidden, transition: { duration: 0.2, ease: 'easeIn' } }}
        >
          {typeIcons[type] ?? typeIcons.info}
          <p className="text-callout font-medium">{message}</p>
          <button
            onClick={() => onClose?.()}
            className="ml-2 p-1 rounded-[var(--radius-sm)] hover:bg-black/10 dark:hover:bg-white/10 transition-colors"
            aria-label="Dismiss"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ============================================
// Smooth Scroll
// ============================================
let activeScroll = null;

function smoothScrollTo(rawTarget) {
  activeScroll?.stop();

  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  const target = Math.max(0, Math.min(rawTarget, maxScroll));
  const from = window.scrollY;
  const distance = Math.abs(target - from);

  // `behavior: 'instant'` so a CSS `scroll-behavior: smooth` can't fight each frame
  const jump = (top) => window.scrollTo({ top, left: 0, behavior: 'instant' });

  if (prefersReduced() || distance < 2) {
    jump(target);
    return;
  }

  // Longer trips take longer, within a comfortable range
  const duration = Math.min(1.1, Math.max(0.45, distance / 2500));

  // Let the person take over: any wheel/touch/key input cancels the animation
  const interruptEvents = ['wheel', 'touchstart', 'keydown'];
  const cleanup = () =>
    interruptEvents.forEach((evt) => window.removeEventListener(evt, cancel));
  const cancel = () => {
    controls.stop();
    cleanup();
    if (activeScroll === controls) activeScroll = null;
  };
  interruptEvents.forEach((evt) =>
    window.addEventListener(evt, cancel, { passive: true })
  );

  const controls = animate(from, target, {
    duration,
    ease: EASE_IN_OUT,
    onUpdate: jump,
    onComplete: () => {
      cleanup();
      if (activeScroll === controls) activeScroll = null;
    },
  });
  activeScroll = controls;
}

function useSmoothScroll() {
  return useMemo(
    () => ({
      scrollToTop: () => smoothScrollTo(0),
      scrollToElement: (element, offset = 0) => {
        if (!element) return;
        smoothScrollTo(element.getBoundingClientRect().top + window.scrollY - offset);
      },
    }),
    []
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export { AnimatedCard, AnimatedList, AnimatedItem, PageTransition, AnimatedModal, Toast, useSmoothScroll };