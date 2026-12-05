import { forwardRef } from 'react';

// On black, Apple's card surface is the secondary background (#1c1c1e).
// Interactive cards carry a spinning gradient bar sealed behind a 1px
// gap (`p-px` on the outer layer), so hovering reveals a thin glowing
// border ring rather than the card itself moving or a cursor-tracked
// light. Pure CSS via Tailwind arbitrary properties — no JS-driven
// animation, so `motion-reduce:` handles reduced motion for free.
const PADDINGS = {
  none: 'p-0',
  sm: 'p-4',
  md: 'p-6',
  lg: 'p-8',
};

const Card = forwardRef(
  (
    {
      className = '',
      children,
      padding = 'md',
      interactive = false,
      onClick,
      ...props
    },
    ref
  ) => {
    const isInteractive = interactive || Boolean(onClick);

    return (
      <div
        ref={ref}
        role={onClick ? 'button' : undefined}
        tabIndex={onClick ? 0 : undefined}
        onClick={onClick}
        onKeyDown={
          onClick
            ? (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onClick(e);
                }
              }
            : undefined
        }
        className={`
          group relative continuous-corners rounded-xl overflow-hidden
          shadow-elevation-1
          ${isInteractive ? 'p-px bg-separator/50 cursor-pointer' : 'border border-separator/50'}
          ${isInteractive ? 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-primary-system' : ''}
          ${className}
        `}
        {...props}
      >
        {/* Spinning gradient bar — lives in the 1px gap left by the
            parent's `p-px`, invisible (opacity 0) at rest so the gap just
            reads as the plain separator-colored ring above. Paused at
            rest so it never spends cycles off-screen; runs on hover.
            motion-reduce:hidden drops it for reduced-motion users, who
            keep the static ring instead. */}
        {isInteractive && (
          <div
            aria-hidden="true"
            className="
              pointer-events-none absolute left-1/2 top-1/2 -z-0
              h-[360px] w-20 -translate-x-1/2 -translate-y-1/2
              bg-gradient-to-b from-[#ff2288] to-[#387ef0]
              opacity-0 transition-opacity duration-300
              [animation-duration:8000ms] [animation-play-state:paused]
              motion-safe:animate-spin motion-safe:group-hover:[animation-play-state:running]
              group-hover:opacity-100 motion-reduce:hidden
            "
          />
        )}

        <div
          className={`
            relative z-10 continuous-corners rounded-[11px]
            bg-secondary-system
            transition-shadow duration-200 ease-out
            ${isInteractive ? 'group-hover:shadow-elevation-3' : ''}
            ${PADDINGS[padding] ?? PADDINGS.md}
          `}
        >
          {/* Soft blurred glint behind the content, matching the source
              effect's inner highlight — fades in with the border glow. */}
          {isInteractive && (
            <div
              aria-hidden="true"
              className="
                pointer-events-none absolute left-1/2 top-1/2 -z-0
                h-[50px] w-[5px] -translate-x-1/2 -translate-y-1/2
                rounded-full bg-white opacity-0 blur-[50px]
                transition-opacity duration-300
                group-hover:opacity-70 motion-reduce:hidden
              "
            />
          )}
          <div className="relative z-10">{children}</div>
        </div>
      </div>
    );
  }
);
Card.displayName = 'Card';

const CardHeader = forwardRef(({ className = '', children, ...props }, ref) => (
  <div ref={ref} className={`${className}`} {...props}>
    {children}
  </div>
));
CardHeader.displayName = 'CardHeader';

const CardTitle = forwardRef(({ className = '', children, ...props }, ref) => (
  <h3 ref={ref} className={`text-title-2 text-label ${className}`} {...props}>
    {children}
  </h3>
));
CardTitle.displayName = 'CardTitle';

const CardDescription = forwardRef(({ className = '', children, ...props }, ref) => (
  <p ref={ref} className={`mt-1 text-callout text-secondary-label ${className}`} {...props}>
    {children}
  </p>
));
CardDescription.displayName = 'CardDescription';

// The top margin only applies when content follows a header. As the first
// child it sits flush inside the card's padding, so callers no longer need
// pt-0 (which never cancelled the old mt-4 anyway).
const CardContent = forwardRef(({ className = '', children, ...props }, ref) => (
  <div ref={ref} className={`not-first:mt-4 ${className}`} {...props}>
    {children}
  </div>
));
CardContent.displayName = 'CardContent';

const CardFooter = forwardRef(({ className = '', children, ...props }, ref) => (
  <div
    ref={ref}
    className={`mt-4 flex items-center gap-3 border-t border-separator pt-4 ${className}`}
    {...props}
  >
    {children}
  </div>
));
CardFooter.displayName = 'CardFooter';

export { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter };