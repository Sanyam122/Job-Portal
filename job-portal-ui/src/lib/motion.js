import { animate, stagger, inView, scroll } from 'motion/react';

// Spring configurations matching Apple's fluid interface principles
export const springs = {
  default: { type: 'spring', damping: 1, response: 0.35 },
  sheet: { type: 'spring', damping: 0.8, response: 0.3 },
  playful: { type: 'spring', damping: 0.6, response: 0.4 },
  press: { type: 'spring', damping: 1, response: 0.12 },
  release: { type: 'spring', damping: 1, response: 0.25 },
  page: { type: 'spring', damping: 1, response: 0.5 },
  fast: { type: 'spring', damping: 1, response: 0.2 },
  snappy: { type: 'spring', damping: 0.9, response: 0.25 },
  gentle: { type: 'spring', damping: 1.2, response: 0.5 },
  bouncy: { type: 'spring', damping: 0.5, response: 0.4 },
};

// Easing curves
export const easings = {
  easeOut: [0.4, 0, 0.2, 1],
  easeInOut: [0.4, 0, 0.6, 1],
  easeOutExpo: [0.16, 1, 0.3, 1],
  easeInExpo: [0.7, 0, 0.84, 0],
  sharp: [0.4, 0, 0.6, 1],
  easeOutCirc: [0.05, 0.7, 0.1, 1],
  easeOutBack: [0.34, 1.56, 0.64, 1],
};

// Animation variants
export const variants = {
  pageEnter: {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -20 },
    transition: springs.page,
  },
  pageSlide: {
    initial: { opacity: 0, x: 30 },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: -30 },
    transition: springs.page,
  },
  cardEnter: {
    initial: { opacity: 0, y: 20, scale: 0.98 },
    animate: { opacity: 1, y: 0, scale: 1 },
    transition: springs.default,
  },
  cardHover: {
    scale: 1.02,
    y: -4,
    boxShadow: 'var(--shadow-elevation-3)',
    transition: springs.fast,
  },
  listContainer: {
    animate: { transition: { staggerChildren: 0.06 } },
  },
  listItem: {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: springs.default,
  },
  modalOverlay: {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
    transition: { duration: 0.2 },
  },
  modalContent: {
    initial: { opacity: 0, y: 20, scale: 0.95 },
    animate: { opacity: 1, y: 0, scale: 1 },
    exit: { opacity: 0, y: 20, scale: 0.95 },
    transition: springs.sheet,
  },
  toast: {
    initial: { opacity: 0, x: 50, scale: 0.95 },
    animate: { opacity: 1, x: 0, scale: 1 },
    exit: { opacity: 0, x: 50, scale: 0.95 },
    transition: springs.sheet,
  },
  buttonPress: { scale: 0.96, transition: springs.press },
  buttonRelease: { scale: 1, transition: springs.release },
  inputFocus: {
    scale: 1.01,
    boxShadow: '0 0 0 3px var(--color-link)',
    transition: springs.fast,
  },
  fadeIn: {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
    transition: { duration: 0.2 },
  },
  fadeSlideUp: {
    initial: { opacity: 0, y: 10 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -10 },
    transition: springs.default,
  },
};

// ============================================
// TEXT ANIMATIONS
// ============================================
export const textVariants = {
  // Fade in by character
  charFadeIn: {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.03, ease: 'easeOut' },
  },
  charFadeInUp: {
    initial: { opacity: 0, y: 30, rotateX: -90 },
    animate: { opacity: 1, y: 0, rotateX: 0 },
    transition: { duration: 0.4, ease: 'easeOutBack' },
  },

  // Fade in by word
  wordFadeIn: {
    initial: { opacity: 0, y: 10 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.3, ease: 'easeOut' },
  },
  wordSlideUp: {
    initial: { opacity: 0, y: 40 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.5, ease: 'easeOutExpo' },
  },

  // Fade in by line
  lineFadeIn: {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.4, ease: 'easeOut' },
  },
  lineSlideUp: {
    initial: { opacity: 0, y: 30 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.6, ease: 'easeOutExpo' },
  },
  lineReveal: {
    initial: { opacity: 0, y: '100%', clipPath: 'inset(0 0 100% 0)' },
    animate: { opacity: 1, y: 0, clipPath: 'inset(0 0 0% 0)' },
    transition: { duration: 0.8, ease: 'easeOutExpo' },
  },

  // Typewriter effect
  typewriter: {
    initial: { width: 0, opacity: 1 },
    animate: { width: '100%' },
    transition: { duration: 1.5, ease: 'easeInOut' },
  },

  // Gradient text shimmer
  gradientShimmer: {
    initial: { backgroundPosition: '-200% 0' },
    animate: { backgroundPosition: '200% 0' },
    transition: { duration: 2, repeat: Infinity, ease: 'linear' },
  },

  // Text reveal with mask
  textReveal: {
    initial: { opacity: 0, y: 100 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.8, ease: 'easeOutExpo' },
  },

  // Blur to clear
  blurToClear: {
    initial: { opacity: 0, filter: 'blur(20px)', y: 20 },
    animate: { opacity: 1, filter: 'blur(0px)', y: 0 },
    transition: { duration: 0.6, ease: 'easeOut' },
  },

  // Scale in with fade
  scaleFadeIn: {
    initial: { opacity: 0, scale: 0.8 },
    animate: { opacity: 1, scale: 1 },
    transition: { duration: 0.4, ease: 'easeOutBack' },
  },
};

// Text container variants (for staggering children)
export const textContainerVariants = {
  charStagger: {
    animate: { transition: { staggerChildren: 0.02, delayChildren: 0.1 } },
  },
  wordStagger: {
    animate: { transition: { staggerChildren: 0.05, delayChildren: 0.1 } },
  },
  lineStagger: {
    animate: { transition: { staggerChildren: 0.08, delayChildren: 0.1 } },
  },
  wordStaggerFast: {
    animate: { transition: { staggerChildren: 0.03, delayChildren: 0.05 } },
  },
};

// ============================================
// ENTER/EXIT ANIMATIONS
// ============================================
export const enterExitVariants = {
  // Fade variants
  fade: {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
    transition: { duration: 0.2 },
  },
  fadeUp: {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -20 },
    transition: springs.default,
  },
  fadeDown: {
    initial: { opacity: 0, y: -20 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: 20 },
    transition: springs.default,
  },
  fadeLeft: {
    initial: { opacity: 0, x: -20 },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: 20 },
    transition: springs.default,
  },
  fadeRight: {
    initial: { opacity: 0, x: 20 },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: -20 },
    transition: springs.default,
  },

  // Scale variants
  scaleIn: {
    initial: { opacity: 0, scale: 0.9 },
    animate: { opacity: 1, scale: 1 },
    exit: { opacity: 0, scale: 0.9 },
    transition: { duration: 0.2, ease: 'easeOutBack' },
  },
  scaleUp: {
    initial: { opacity: 0, scale: 0.8 },
    animate: { opacity: 1, scale: 1 },
    exit: { opacity: 0, scale: 0.8 },
    transition: springs.snappy,
  },
  scaleDown: {
    initial: { opacity: 0, scale: 1.2 },
    animate: { opacity: 1, scale: 1 },
    exit: { opacity: 0, scale: 1.2 },
    transition: springs.default,
  },

  // Slide variants
  slideUp: {
    initial: { opacity: 0, y: '100%' },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: '-100%' },
    transition: springs.sheet,
  },
  slideDown: {
    initial: { opacity: 0, y: '-100%' },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: '100%' },
    transition: springs.sheet,
  },
  slideLeft: {
    initial: { opacity: 0, x: '-100%' },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: '100%' },
    transition: springs.sheet,
  },
  slideRight: {
    initial: { opacity: 0, x: '100%' },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: '-100%' },
    transition: springs.sheet,
  },

  // 3D Flip variants
  flipX: {
    initial: { opacity: 0, rotateX: -90 },
    animate: { opacity: 1, rotateX: 0 },
    exit: { opacity: 0, rotateX: 90 },
    transition: { duration: 0.5, ease: 'easeOut' },
  },
  flipY: {
    initial: { opacity: 0, rotateY: -90 },
    animate: { opacity: 1, rotateY: 0 },
    exit: { opacity: 0, rotateY: 90 },
    transition: { duration: 0.5, ease: 'easeOut' },
  },

  // Rotate variants
  rotateIn: {
    initial: { opacity: 0, rotate: -180, scale: 0.8 },
    animate: { opacity: 1, rotate: 0, scale: 1 },
    exit: { opacity: 0, rotate: 180, scale: 0.8 },
    transition: springs.playful,
  },
  rotateInUp: {
    initial: { opacity: 0, rotate: -90, y: 20 },
    animate: { opacity: 1, rotate: 0, y: 0 },
    exit: { opacity: 0, rotate: 90, y: -20 },
    transition: springs.playful,
  },

  // Elastic/overshoot
  elasticIn: {
    initial: { opacity: 0, scale: 0.5 },
    animate: { opacity: 1, scale: 1 },
    exit: { opacity: 0, scale: 0.5 },
    transition: { type: 'spring', damping: 0.5, stiffness: 200 },
  },

  // Blur variants
  blurIn: {
    initial: { opacity: 0, filter: 'blur(20px)', scale: 0.95 },
    animate: { opacity: 1, filter: 'blur(0px)', scale: 1 },
    exit: { opacity: 0, filter: 'blur(20px)', scale: 0.95 },
    transition: { duration: 0.5, ease: 'easeOut' },
  },

  // Clip path reveal
  clipReveal: {
    initial: { clipPath: 'inset(0 100% 0 0)', opacity: 0 },
    animate: { clipPath: 'inset(0 0% 0 0)', opacity: 1 },
    exit: { clipPath: 'inset(0 0% 0 100%)', opacity: 0 },
    transition: { duration: 0.7, ease: 'easeOutExpo' },
  },

  // Skew variants
  skewIn: {
    initial: { opacity: 0, skewX: -20, x: -50 },
    animate: { opacity: 1, skewX: 0, x: 0 },
    exit: { opacity: 0, skewX: 20, x: 50 },
    transition: { duration: 0.5, ease: 'easeOutExpo' },
  },
};

// ============================================
// SCROLL ANIMATIONS
// ============================================
export const scrollVariants = {
  // Parallax
  parallaxSlow: { y: [0, -100], transition: { duration: 1 } },
  parallaxMedium: { y: [0, -200], transition: { duration: 1 } },
  parallaxFast: { y: [0, -300], transition: { duration: 1 } },
  parallaxReverse: { y: [0, 100], transition: { duration: 1 } },

  // Opacity on scroll
  fadeInScroll: { opacity: [0, 1], transition: { duration: 0.5 } },
  fadeOutScroll: { opacity: [1, 0], transition: { duration: 0.5 } },

  // Scale on scroll
  scaleOnScroll: { scale: [0.9, 1], transition: { duration: 0.5 } },
  scaleDownScroll: { scale: [1.1, 1], transition: { duration: 0.5 } },

  // Rotate on scroll
  rotateOnScroll: { rotate: [0, 360], transition: { duration: 2 } },
  rotateReverse: { rotate: [0, -360], transition: { duration: 2 } },

  // Horizontal scroll
  scrollX: { x: [0, -500], transition: { duration: 2 } },
  scrollXReverse: { x: [0, 500], transition: { duration: 2 } },

  // Progress-based (for progress bars, etc.)
  progress: { width: ['0%', '100%'], transition: { duration: 1, ease: 'easeOut' } },
  progressReverse: { width: ['100%', '0%'], transition: { duration: 1, ease: 'easeOut' } },

  // Reveal on scroll (clip path)
  revealUp: {
    initial: { clipPath: 'inset(100% 0 0 0)', opacity: 0 },
    whileInView: { clipPath: 'inset(0% 0 0 0)', opacity: 1 },
    transition: { duration: 0.8, ease: 'easeOutExpo' },
  },
  revealDown: {
    initial: { clipPath: 'inset(0 0 100% 0)', opacity: 0 },
    whileInView: { clipPath: 'inset(0 0 0% 0)', opacity: 1 },
    transition: { duration: 0.8, ease: 'easeOutExpo' },
  },
  revealLeft: {
    initial: { clipPath: 'inset(0 100% 0 0)', opacity: 0 },
    whileInView: { clipPath: 'inset(0 0% 0 0)', opacity: 1 },
    transition: { duration: 0.8, ease: 'easeOutExpo' },
  },
  revealRight: {
    initial: { clipPath: 'inset(0 0 0 100%)', opacity: 0 },
    whileInView: { clipPath: 'inset(0 0 0 0%)', opacity: 1 },
    transition: { duration: 0.8, ease: 'easeOutExpo' },
  },

  // Sticky/snap
  sticky: { position: 'sticky', top: 0 },

  // Counter/number animation
  countUp: { initial: 0, animate: (target) => target, transition: { duration: 2, ease: 'easeOutExpo' } },
};

// Utility functions
export function animateElement(element, keyframes, options = springs.default) {
  if (!element) return;
  return animate(element, keyframes, options);
}

export function staggerChildren(elements, keyframes, options = {}) {
  return stagger(elements, keyframes, { stagger: 0.06, ...options });
}

export function onElementInView(element, callback, options = {}) {
  return inView(element, callback, { once: true, margin: '0px 0px -50px 0px', ...options });
}

export function scrollAnimation(element, keyframes, options = {}) {
  return scroll(element, keyframes, options);
}

// Create scroll-linked animation
export function createScrollAnimation(element, animation, options = {}) {
  return scroll(
    element,
    animation,
    { target: element, offset: ['start end', 'end start'], ...options }
  );
}

// Progress-based scroll animation
export function scrollProgress(element, keyframes, options = {}) {
  return scroll(
    element,
    keyframes,
    { target: element, offset: ['start end', 'end start'], ...options }
  );
}

// Intersection observer helper
export function observeElement(element, callback, options = {}) {
  return inView(element, callback, { once: true, margin: '0px 0px -10% 0px', ...options });
}

// ============================================
// ADVANCED PATTERNS
// ============================================
export const patterns = {
  // Shimmer loading
  shimmer: {
    backgroundPosition: ['-200% 0', '200% 0'],
    transition: { duration: 1.5, repeat: Infinity, ease: 'linear' },
  },

  // Pulse
  pulse: {
    opacity: [1, 0.5, 1],
    transition: { duration: 1.5, repeat: Infinity, ease: 'easeInOut' },
  },

  // Bounce
  bounce: {
    scale: [1, 1.1, 1],
    transition: { type: 'spring', damping: 0.6, response: 0.3 },
  },

  // Shake
  shake: {
    x: [-10, 10, -10, 10, 0],
    transition: { duration: 0.4, ease: 'easeOut' },
  },

  // Rotate
  rotate: {
    rotate: 360,
    transition: { duration: 1, repeat: Infinity, ease: 'linear' },
  },

  // Heartbeat
  heartbeat: {
    scale: [1, 1.1, 1, 1.1, 1],
    transition: { duration: 1.5, repeat: Infinity, ease: 'easeInOut' },
  },

  // Breathing
  breathe: {
    scale: [1, 1.02, 1],
    transition: { duration: 3, repeat: Infinity, ease: 'easeInOut' },
  },

  // Floating
  float: {
    y: [0, -10, 0],
    transition: { duration: 3, repeat: Infinity, ease: 'easeInOut' },
  },

  // Wiggle
  wiggle: {
    rotate: [-3, 3, -3, 3, 0],
    transition: { duration: 0.5, repeat: Infinity, ease: 'easeInOut' },
  },

  // Gradient shift
  gradientShift: {
    backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'],
    transition: { duration: 5, repeat: Infinity, ease: 'linear' },
  },

  // Border glow
  borderGlow: {
    boxShadow: [
      '0 0 0 0 var(--color-link)',
      '0 0 20px 5px var(--color-link)',
      '0 0 0 0 var(--color-link)',
    ],
    transition: { duration: 2, repeat: Infinity, ease: 'easeInOut' },
  },
};

// Reduced motion check
export function prefersReducedMotion() {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function getSpringConfig() {
  return prefersReducedMotion()
    ? { type: 'tween', duration: 0.01 }
    : springs.default;
}

// ============================================
// HELPER: Create staggered text animation
// ============================================
export function createTextAnimation(text, options = {}) {
  const {
    type = 'word', // 'char' | 'word' | 'line'
    delay = 0,
    duration = 0.4,
    stagger = 0.03,
    ease = 'easeOut',
    from = { opacity: 0, y: 20 },
    to = { opacity: 1, y: 0 },
  } = options;

  // This is a utility for creating the animation config
  // Actual implementation would split text and animate each part
  return {
    type,
    delay,
    duration,
    stagger,
    ease,
    from,
    to,
  };
}

// ============================================
// SCROLL-BASED ANIMATION HELPERS
// ============================================
export function animateOnScroll(element, animationConfig, options = {}) {
  if (!element) return;

  const {
    trigger = element,
    _start = 'top 80%',
    _end = 'bottom 20%',
    _scrub = false,
    _once = true,
    onEnter,
    onLeave,
    _onEnterBack,
    _onLeaveBack,
  } = options;

  return inView(trigger, ([visible]) => {
    if (visible) {
      onEnter?.();
      animate(element, animationConfig.animate || animationConfig, {
        ...springs.default,
        ...animationConfig.transition,
      });
    } else if (!_once) {
      onLeave?.();
      animate(element, animationConfig.initial || { opacity: 0 }, {
        ...springs.default,
        ...animationConfig.transition,
      });
    }
  }, { _once, margin: '0px 0px -10% 0px' });
}

// Number counter animation
export function animateNumber(element, from, to, options = {}) {
  const { duration = 2, ease = 'easeOutExpo', onUpdate } = options;
  const obj = { value: from };

  return animate(obj, { value: to }, {
    duration,
    ease,
    onUpdate: (latest) => {
      const value = Math.round(latest);
      if (element) element.textContent = value.toLocaleString();
      onUpdate?.(value);
    },
  });
}

// Export everything
export default {
  springs,
  easings,
  variants,
  textVariants,
  textContainerVariants,
  enterExitVariants,
  scrollVariants,
  patterns,
  animateElement,
  staggerChildren: stagger,
  onElementInView,
  scrollAnimation,
  createScrollAnimation,
  scrollProgress,
  observeElement,
  prefersReducedMotion,
  getSpringConfig,
  animateOnScroll,
  animateNumber,
  inView,
  scroll,
  stagger,
  animate,
};