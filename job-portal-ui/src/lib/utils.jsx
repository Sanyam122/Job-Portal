/**
 * Common utility functions used across multiple pages
 */

/**
 * Format salary range for display
 * @param {number} min - Minimum salary
 * @param {number} max - Maximum salary
 * @param {string} currency - Currency code (default: 'USD')
 * @returns {string} Formatted salary string
 */
export function formatSalary(min, max, currency = 'USD') {
  const formatNumber = (num) => {
    if (num >= 1000000) {
      return `${(num / 1000000).toFixed(1)}M`;
    }
    if (num >= 1000) {
      return `${(num / 1000).toFixed(0)}k`;
    }
    return num.toString();
  };

  const currencySymbols = {
    USD: '$',
    EUR: '€',
    GBP: '£',
    CAD: 'CA$',
    AUD: 'A$',
    INR: '₹',
  };

  const symbol = currencySymbols[currency] || currency;
  return `${symbol}${formatNumber(min)} - ${symbol}${formatNumber(max)}`;
}

/**
 * Get time ago string from date
 * @param {string} dateString - ISO date string
 * @returns {string} Time ago string (e.g., "2h ago", "5d ago")
 */
export function getTimeAgo(dateString) {
  const date = new Date(dateString);
  const now = new Date();
  const diffInHours = Math.floor((now - date) / (1000 * 60 * 60));

  if (diffInHours < 24) {
    return `${diffInHours}h ago`;
  }

  const diffInDays = Math.floor(diffInHours / 24);
  if (diffInDays < 30) {
    return `${diffInDays}d ago`;
  }

  const diffInMonths = Math.floor(diffInDays / 30);
  if (diffInMonths < 12) {
    return `${diffInMonths}mo ago`;
  }

  const diffInYears = Math.floor(diffInMonths / 12);
  return `${diffInYears}y ago`;
}

/**
 * Get status color classes for application status badges
 * Uses semantic theme tokens (OKLCH) with low-opacity backgrounds for contrast.
 * @param {string} status - Application status
 * @returns {string} Tailwind CSS classes for badge
 */
export function getStatusColor(status) {
  switch (status?.toUpperCase()) {
    case 'PENDING':
    case 'APPLIED':
      return 'bg-link/15 text-link';
    case 'REVIEWED':
    case 'IN REVIEW':
    case 'IN_REVIEW':
      return 'bg-warning/15 text-warning';
    case 'SHORTLISTED':
      return 'bg-link/15 text-link';
    case 'INTERVIEWED':
    case 'INTERVIEW':
      return 'bg-link/15 text-link';
    case 'OFFERED':
    case 'HIRED':
      return 'bg-success/15 text-success';
    case 'REJECTED':
      return 'bg-destructive/15 text-destructive';
    case 'WITHDRAWN':
      return 'bg-system-fill text-secondary-label';
    case 'ACTIVE':
      return 'bg-success/15 text-success';
    case 'CLOSED':
      return 'bg-destructive/15 text-destructive';
    case 'DRAFT':
      return 'bg-warning/15 text-warning';
    default:
      return 'bg-system-fill text-secondary-label';
  }
}

/**
 * Render star rating
 * @param {number} rating - Rating value (0-5)
 * @returns {React.ReactNode} Star icons
 */
export function renderStars(rating) {
  const fullStars = Math.floor(rating);
  const hasHalfStar = rating % 1 >= 0.5;
  const stars = [];

  for (let i = 0; i < fullStars; i++) {
    stars.push(<span key={i} className="text-warning">★</span>);
  }

  if (hasHalfStar) {
    stars.push(<span key="half" className="text-warning">☆</span>);
  }

  const emptyStars = 5 - Math.ceil(rating);
  for (let i = 0; i < emptyStars; i++) {
    stars.push(<span key={`empty-${i}`} className="text-tertiary-label">☆</span>);
  }

  return stars;
}

/**
 * Get work type badge variant
 * @param {string} workType - Work type (Remote, Hybrid, On-site)
 * @returns {string} Badge variant
 */
export function getWorkTypeVariant(workType) {
  switch (workType) {
    case 'Remote':
      return 'success';
    case 'Hybrid':
      return 'primary';
    case 'On-site':
      return 'secondary';
    default:
      return 'secondary';
  }
}

/**
 * Get work type badge colors
 * Uses semantic theme tokens (OKLCH) with low-opacity backgrounds for contrast.
 * @param {string} workType - Work type (Remote, Hybrid, On-site)
 * @returns {string} Tailwind CSS classes
 */
export function getWorkTypeColors(workType) {
  switch (workType) {
    case 'Remote':
      return 'bg-success/15 text-success';
    case 'Hybrid':
      return 'bg-link/15 text-link';
    case 'On-site':
      return 'bg-system-fill text-secondary-label';
    default:
      return 'bg-system-fill text-secondary-label';
  }
}

/**
 * Truncate text to specified length
 * @param {string} text - Text to truncate
 * @param {number} maxLength - Maximum length
 * @returns {string} Truncated text
 */
export function truncateText(text, maxLength = 100) {
  if (!text || text.length <= maxLength) return text;
  return text.slice(0, maxLength).trim() + '...';
}

/**
 * Generate slug from string
 * @param {string} text - Text to slugify
 * @returns {string} Slug
 */
export function slugify(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}