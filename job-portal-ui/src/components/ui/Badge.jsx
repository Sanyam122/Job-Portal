// Capsule tag. Colors come from the theme tokens in index.css. The app is
// dark-only, so there are no dark: variants (the old *-dark tokens didn't exist).
const VARIANTS = {
  default: 'bg-system-fill text-secondary-label',
  primary: 'bg-link/15 text-link',
  success: 'bg-success/15 text-success',
  destructive: 'bg-destructive/15 text-destructive',
  warning: 'bg-warning/15 text-warning',
  outline: 'border border-separator bg-transparent text-secondary-label',
};

// Nothing below 12px: smaller text is hard to read.
const SIZES = {
  sm: 'px-2.5 py-0.5 text-caption-1',
  md: 'px-3 py-1 text-footnote',
  lg: 'px-3.5 py-1.5 text-subheadline',
};

const Badge = ({
  children,
  variant = 'default',
  size = 'md',
  className = '',
  ...props
}) => {
  return (
    <span
      className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full font-medium tabular-nums ${VARIANTS[variant] ?? VARIANTS.default} ${SIZES[size] ?? SIZES.md} ${className}`}
      {...props}
    >
      {children}
    </span>
  );
};

export default Badge;