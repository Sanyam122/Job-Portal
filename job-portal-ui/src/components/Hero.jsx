import { AnimatedHeading, AnimatedParagraph, Counter, GradientText } from "./ui";
import HeroSearch from "./HeroSearch";

const Hero = () => {
  return (
    // No solid background here: a bg-system (#000) would paint over the body gradient
    <section className="relative py-20 lg:py-32 overflow-hidden">
      {/* Subtle depth gradient */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-secondary-system/50 to-transparent pointer-events-none" />

      <div className="relative max-w-7xl mx-auto px-6">
        <div className="text-center max-w-4xl mx-auto">
          {/* Badge */}
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-system-fill text-secondary-label text-caption-1 font-medium mb-8 animate-fade-slide-up">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
            50,000+ professionals finding their dream jobs
          </span>

          {/* Headline with gradient text */}
          <AnimatedHeading
            level={1}
            variant="lineReveal"
            containerVariant="lineStagger"
            delay={0.2}
            className="mb-6 text-display-large"
          >
            <GradientText
              as="span"
              colors={['var(--color-link)', '#8B5CF6', '#EC4899', '#06B6D4']}
              duration={4}
            >
              Find Your Dream Job Today
            </GradientText>
          </AnimatedHeading>

          {/* Subheadline */}
          <AnimatedParagraph
            variant="wordSlideUp"
            containerVariant="wordStagger"
            delay={0.4}
            className="max-w-2xl mx-auto mb-12 leading-relaxed"
          >
            Discover thousands of opportunities with the details you need. Apply with confidence.
          </AnimatedParagraph>

          {/* Search bar */}
          <HeroSearch />

          {/* Stats with animated counters */}
          <div className="flex flex-wrap items-center justify-center gap-8 lg:gap-16 text-center">
            <div className="animate-fade-slide-up" style={{ animationDelay: '0.8s' }}>
              <Counter
                value={50000}
                duration={2}
                formatter={(v) => (v >= 1000 ? (v/1000).toFixed(0) + 'K+' : v.toLocaleString())}
                as="div"
                className="text-display-small font-semibold text-label"
              />
              <div className="text-footnote text-secondary-label mt-1">Jobs Available</div>
              <div className="text-caption-1 text-tertiary-label">Updated daily</div>
            </div>
            <div className="animate-fade-slide-up" style={{ animationDelay: '0.9s' }}>
              <Counter
                value={10000}
                duration={2}
                formatter={(v) => (v >= 1000 ? (v/1000).toFixed(0) + 'K+' : v.toLocaleString())}
                as="div"
                className="text-display-small font-semibold text-label"
              />
              <div className="text-footnote text-secondary-label mt-1">Active Companies</div>
              <div className="text-caption-1 text-tertiary-label">Top employers</div>
            </div>
            <div className="animate-fade-slide-up" style={{ animationDelay: '1.0s' }}>
              <Counter
                value={5000}
                duration={2}
                formatter={(v) => (v >= 1000 ? (v/1000).toFixed(0) + 'K+' : v.toLocaleString())}
                as="div"
                className="text-display-small font-semibold text-label"
              />
              <div className="text-footnote text-secondary-label mt-1">Success Stories</div>
              <div className="text-caption-1 text-tertiary-label">Happy professionals</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;