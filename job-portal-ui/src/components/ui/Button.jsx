import { useEffect } from 'react';
import { motion, useReducedMotion } from 'motion/react';

// Press feedback: a quick spring with a hint of overshoot on release.
const PRESS = { type: 'spring', duration: 0.25, bounce: 0.1 };

// Motion wrappers are cached so <Button as={Link}> doesn't create a new
// component on every render. Pass a stable component (like Link), never an
// inline one.
const motionComponents = new Map();
const getMotionComponent = (as) => {
  if (as === 'button') return motion.button;
  if (!motionComponents.has(as)) motionComponents.set(as, motion.create(as));
  return motionComponents.get(as);
};

// Colors come from the theme tokens in index.css. The app is dark-only, so
// there are no dark: variants.
const VARIANTS = {
  // Filled system blue: the one main action on a screen
  primary: 'bg-blue text-white hover:bg-link-hover active:bg-link-hover',
  // Gray fill: everything that isn't the main action
  secondary: 'bg-secondary-system-fill text-label hover:bg-system-fill active:bg-system-fill',
  // Tinted: soft blue fill for supporting actions
  tinted: 'bg-link/15 text-link hover:bg-link/25 active:bg-link/25',
  destructive: 'bg-destructive text-white hover:bg-destructive-hover active:bg-destructive-hover',
  // Plain text button
  ghost: 'bg-transparent text-link hover:bg-tertiary-system-fill active:bg-secondary-system-fill',
  'destructive-ghost': 'bg-transparent text-destructive hover:bg-destructive/10 active:bg-destructive/15',
  // Galaxy: dark surface, rotating nebula border, speeds up + stars drift on
  // hover. Standout/hero CTA only — not for repeated or dense UI use.
  galaxy: 'group btn-galaxy bg-[#0c0c14] text-white',
};

// 44px is Apple's minimum hit area. Small buttons stay compact for a mouse
// and grow to 44px on touch screens.
const SIZES = {
  sm: 'min-h-8 px-3 text-subheadline gap-1.5 [@media(pointer:coarse)]:min-h-11',
  md: 'min-h-11 px-4 text-callout gap-2',
  lg: 'min-h-12 px-6 text-body gap-2.5',
  icon: 'size-11 p-0',
};

const CONTENT_GAP = { sm: 'gap-1.5', md: 'gap-2', lg: 'gap-2.5', icon: 'gap-0' };

const BASE = [
  'relative inline-flex select-none items-center justify-center whitespace-nowrap',
  'rounded-md font-semibold continuous-corners touch-manipulation',
  'transition-colors duration-150',
  'disabled:pointer-events-none disabled:opacity-40',
  'aria-disabled:pointer-events-none aria-disabled:opacity-40',
].join(' ');

// Ported from the original galaxy-btn styled-component: ::before is the
// rotating conic-gradient border (blurred for glow), ::after masks it down
// to a thin rim. Both are real CSS animations so they run independently of
// Motion, exactly like the source design. Durations slowed from the
// original 4s/2s/5s for a calmer resting + hover speed.
const GALAXY_CSS = `
.btn-galaxy {
  --btn-bg: #0c0c14;
  --btn-primary: #8553f4;
  --btn-secondary: #3b82f6;
  --btn-accent: #f43f5e;
}
.btn-galaxy__content {
  position: relative;
  z-index: 2;
}
.btn-galaxy__icon {
  transition: transform 0.3s ease;
}
.btn-galaxy:hover .btn-galaxy__icon {
  transform: translateX(0.25em) rotate(-10deg);
}
.btn-galaxy::before {
  content: "";
  position: absolute;
  inset: -4px;
  z-index: 0;
  background: conic-gradient(
    from 0deg,
    var(--btn-bg) 0deg,
    var(--btn-primary) 60deg,
    var(--btn-secondary) 120deg,
    var(--btn-bg) 180deg,
    var(--btn-accent) 240deg,
    var(--btn-primary) 300deg,
    var(--btn-bg) 360deg
  );
  border-radius: inherit;
  animation: btn-galaxy-rotate 7s linear infinite;
  filter: blur(8px);
  opacity: 0.7;
  transition: opacity 0.3s ease;
}
.btn-galaxy:hover::before {
  opacity: 1;
  animation-duration: 4s;
}
.btn-galaxy::after {
  content: "";
  position: absolute;
  inset: 2px;
  background: var(--btn-bg);
  border-radius: inherit;
  z-index: 1;
}
.btn-galaxy__stars {
  position: absolute;
  inset: 0;
  z-index: 1;
  pointer-events: none;
  background-image:
    radial-gradient(circle at 20% 30%, white 1px, transparent 1.5px),
    radial-gradient(circle at 80% 70%, white 1px, transparent 1.5px),
    radial-gradient(circle at 40% 80%, white 0.5px, transparent 1px);
  background-size: 120% 120%;
  opacity: 0.3;
  transition: opacity 0.3s ease, background-position 0.3s ease;
}
.btn-galaxy:hover .btn-galaxy__stars {
  opacity: 0.8;
  animation: btn-galaxy-star-drift 8s linear infinite alternate;
}
.btn-galaxy--reduce-motion::before,
.btn-galaxy--reduce-motion:hover::before {
  animation: none;
}
.btn-galaxy--reduce-motion:hover .btn-galaxy__stars {
  animation: none;
}
@keyframes btn-galaxy-rotate {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}
@keyframes btn-galaxy-star-drift {
  0% { transform: scale(1); }
  100% { transform: scale(1.1) translate(-2%, -2%); }
}
`;

// Inject once, no matter how many galaxy buttons mount.
let galaxyStyleInjected = false;
function useGalaxyStyles(enabled) {
  useEffect(() => {
    if (!enabled || galaxyStyleInjected || typeof document === 'undefined') return;
    const style = document.createElement('style');
    style.setAttribute('data-btn-galaxy', 'true');
    style.textContent = GALAXY_CSS;
    document.head.appendChild(style);
    galaxyStyleInjected = true;
  }, [enabled]);
}

export default function Button({
  as = 'button',
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  className = '',
  type = 'button',
  children,
  ref,
  ...props
}) {
  const reduce = useReducedMotion();
  const Component = getMotionComponent(as);
  const isButton = as === 'button';
  const inactive = disabled || loading;
  const isGalaxy = variant === 'galaxy';

  useGalaxyStyles(isGalaxy);

  // Native buttons get disabled/type. Other elements (links) get aria-disabled.
  const elementProps = isButton
    ? { type, disabled: inactive }
    : { 'aria-disabled': inactive || undefined };

  const content = (
    <>
      {loading && (
        <svg
          className="size-4 animate-spin"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
          />
        </svg>
      )}
      {children}
    </>
  );

  return (
    <Component
      ref={ref}
      whileTap={inactive || reduce ? undefined : { scale: 0.97 }}
      transition={PRESS}
      aria-busy={loading || undefined}
      className={`${BASE} ${isGalaxy ? `overflow-hidden ${reduce ? 'btn-galaxy--reduce-motion' : ''}` : ''} ${VARIANTS[variant] ?? VARIANTS.primary} ${SIZES[size] ?? SIZES.md} ${className}`}
      {...elementProps}
      {...props}
    >
      {isGalaxy ? (
        <>
          <span className="btn-galaxy__stars" aria-hidden="true" />
          <span className={`btn-galaxy__content inline-flex items-center ${CONTENT_GAP[size] ?? CONTENT_GAP.md}`}>
            {content}
          </span>
        </>
      ) : (
        content
      )}
    </Component>
  );
}