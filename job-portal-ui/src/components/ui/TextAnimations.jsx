'use client';

import { motion, useScroll, useTransform, animate } from 'motion/react';
import React, { useState, useEffect } from 'react';
import {
  textVariants,
  textContainerVariants,
  enterExitVariants,
  scrollVariants,
  prefersReducedMotion,
} from '../../lib/motion';

// Returns the matching motion element for a tag name ('h1', 'p', 'span', ...).
// Falls back to motion.div if the tag isn't a known motion element.
const getMotionTag = (tag) => motion[tag] || motion.div;

// ============================================
// AnimatedText - Text with character/word/line animations
// ============================================
export function AnimatedText({
  children,
  as = 'p',
  type = 'word', // 'char' | 'word' | 'line'
  className = '',
  variant = 'fadeSlideUp', // key from textVariants
  containerVariant = 'wordStagger', // key from textContainerVariants
  delay = 0,
  inline = false, // set true only if the text must flow inside other text
  ...props
}) {
  const reduced = prefersReducedMotion();
  const MotionTag = getMotionTag(as);

  const childVariants = textVariants[variant] || textVariants.fadeSlideUp;
  const baseContainer =
    textContainerVariants[containerVariant] || textContainerVariants.wordStagger;

  // Apply `delay` by pushing back when the children start animating
  const containerVariants = delay
    ? {
        ...baseContainer,
        animate: {
          ...baseContainer.animate,
          transition: {
            ...baseContainer.animate?.transition,
            delayChildren:
              (baseContainer.animate?.transition?.delayChildren ?? 0) + delay,
          },
        },
      }
    : baseContainer;

  const splitText = (text) => {
    switch (type) {
      case 'char':
        return text.split('').map((char, i) => (
          <motion.span
            key={`char-${i}`}
            custom={i}
            variants={childVariants}
            style={{ display: 'inline-block', whiteSpace: 'pre' }}
          >
            {char === ' ' ? '\u00A0' : char}
          </motion.span>
        ));
      case 'word':
        return text.split(/(\s+)/).map((word, i) => (
          <motion.span
            key={`word-${i}`}
            custom={i}
            variants={childVariants}
            style={{ display: 'inline-block', whiteSpace: 'pre-wrap' }}
          >
            {word}
          </motion.span>
        ));
      case 'line':
        // span + display:block keeps the HTML valid inside <h1>/<p>
        return text.split('\n').map((line, i) => (
          <motion.span
            key={`line-${i}`}
            custom={i}
            variants={childVariants}
            style={{ display: 'block' }}
          >
            {line || '\u00A0'}
          </motion.span>
        ));
      default:
        return text;
    }
  };

  const content = typeof children === 'string' ? splitText(children) : children;

  return (
    <MotionTag
      variants={containerVariants}
      initial="initial"
      animate="animate"
      className={className}
      // block by default: `display: inline` makes the browser ignore the
      // element's vertical margins/padding (e.g. mb-6 under a paragraph)
      style={{ display: inline ? 'inline' : 'block' }}
      {...props}
    >
      {reduced ? children : content}
    </MotionTag>
  );
}

// ============================================
// AnimatedHeading - Pre-configured animated headings
// ============================================
export function AnimatedHeading({
  children,
  level = 1,
  className = '',
  variant = 'lineReveal',
  containerVariant = 'lineStagger',
  delay = 0,
  ...props
}) {
  const Tag = `h${level}`;

  return (
    <AnimatedText
      as={Tag}
      type="line"
      variant={variant}
      containerVariant={containerVariant}
      delay={delay}
      className={className}
      {...props}
    >
      {children}
    </AnimatedText>
  );
}

// ============================================
// AnimatedParagraph - Pre-configured animated paragraphs
// ============================================
export function AnimatedParagraph({
  children,
  className = '',
  variant = 'wordSlideUp',
  containerVariant = 'wordStagger',
  delay = 0,
  ...props
}) {
  return (
    <AnimatedText
      as="p"
      type="word"
      variant={variant}
      containerVariant={containerVariant}
      delay={delay}
      className={className}
      {...props}
    >
      {children}
    </AnimatedText>
  );
}

// ============================================
// TypewriterText - Typewriter effect with a real blinking cursor
// ============================================
export function TypewriterText({
  children,
  as = 'p',
  className = '',
  style,
  speed = 50, // ms per character
  delay = 0, // seconds before typing starts
  cursor = true,
  cursorClass = '',
  keepCursor = true, // keep blinking after typing finishes
  ...props
}) {
  const reduced = prefersReducedMotion();
  const text = typeof children === 'string' ? children : '';
  const [count, setCount] = useState(0);
  const [started, setStarted] = useState(false);
  const MotionTag = getMotionTag(as);

  // (Re)start whenever the text or delay changes
  useEffect(() => {
    setCount(0);
    setStarted(false);
    const timer = setTimeout(() => setStarted(true), delay * 1000);
    return () => clearTimeout(timer);
  }, [text, delay]);

  // Type one character at a time once started
  useEffect(() => {
    if (!started || count >= text.length) return;
    const timer = setTimeout(() => setCount((c) => c + 1), speed);
    return () => clearTimeout(timer);
  }, [started, count, text, speed]);

  const done = count >= text.length;
  const typed = reduced ? text : text.slice(0, count);
  const showCursor = cursor && !reduced && (!done || keepCursor);

  return (
    <MotionTag className={className} style={{ position: 'relative', ...style }} {...props}>
      {/* Invisible full text reserves the final size, so nothing below jumps
          as characters appear. It's also what screen readers read. */}
      <span style={{ opacity: 0 }}>{text}</span>

      {/* Visible typed text sits on top of the reserved space */}
      <span
        aria-hidden="true"
        style={{ position: 'absolute', top: 0, left: 0, right: 0 }}
      >
        {typed}
        {showCursor && (
          <motion.span
            className={cursorClass}
            style={{ marginLeft: 2 }}
            // hard on/off blink (opacity 1 for half the cycle, 0 for the rest)
            animate={{ opacity: [1, 1, 0, 0] }}
            transition={{
              duration: 1,
              times: [0, 0.5, 0.5, 1],
              repeat: Infinity,
              ease: 'linear',
            }}
          >
            |
          </motion.span>
        )}
      </span>
    </MotionTag>
  );
}

// ============================================
// GradientText - Animated gradient text
// ============================================
export function GradientText({
  children,
  as = 'h1',
  className = '',
  colors = ['var(--color-link)', 'var(--color-link-hover)', '#8B5CF6', '#EC4899'],
  duration = 3,
  ...props
}) {
  const MotionTag = getMotionTag(as);

  return (
    <MotionTag
      className={`${className} bg-clip-text text-transparent`}
      style={{
        // backgroundImage (not the `background` shorthand) so the shorthand
        // doesn't reset background-clip back to border-box
        backgroundImage: `linear-gradient(90deg, ${colors.join(', ')})`,
        backgroundSize: '200% auto',
        backgroundClip: 'text',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
      }}
      animate={{ backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'] }}
      transition={{ duration, repeat: Infinity, ease: 'linear' }}
      {...props}
    >
      {children}
    </MotionTag>
  );
}

// ============================================
// RevealText - Text that reveals on scroll
// ============================================
export function RevealText({
  children,
  as = 'p',
  className = '',
  threshold = 0.1,
  rootMargin = '0px 0px -10% 0px',
  ...props
}) {
  const reduced = prefersReducedMotion();

  if (reduced) {
    const Tag = as;
    return <Tag className={className} {...props}>{children}</Tag>;
  }

  const MotionTag = getMotionTag(as);

  return (
    <MotionTag
      className={className}
      variants={scrollVariants}
      initial="initial"
      whileInView="whileInView"
      viewport={{ once: true, margin: rootMargin, amount: threshold }}
      {...props}
    >
      {children}
    </MotionTag>
  );
}

// ============================================
// Counter - Animated number counter
// ============================================
export function Counter({
  value,
  from = 0,
  duration = 2,
  ease = 'easeOut',
  formatter = (v) => Math.round(v).toLocaleString(),
  className = '',
  as = 'span',
  ...props
}) {
  const [displayValue, setDisplayValue] = useState(from);

  useEffect(() => {
    const controls = animate(from, value, {
      duration,
      ease,
      onUpdate: (latest) => setDisplayValue(Math.round(latest)),
    });
    return () => controls.stop();
  }, [value, from, duration, ease]);

  const Tag = as;

  return (
    <Tag className={className} {...props}>
      {formatter(displayValue)}
    </Tag>
  );
}

// ============================================
// ScrollProgress - Scroll progress indicator
// ============================================
export function ScrollProgress({
  className = '',
  color = 'var(--color-link)',
  height = 3,
  position = 'top', // 'top' | 'bottom'
  ...props
}) {
  const { scrollYProgress } = useScroll();

  const positions = {
    top: { top: 0, left: 0, right: 0 },
    bottom: { bottom: 0, left: 0, right: 0 },
  };

  return (
    <motion.div
      className={className}
      style={{
        position: 'fixed',
        zIndex: 9999,
        height,
        background: color,
        ...positions[position],
        borderRadius: 'var(--radius-full)',
        transformOrigin: 'left center',
        scaleX: scrollYProgress, // motion values go in `style`, not `animate`
      }}
      {...props}
    />
  );
}

// ============================================
// Parallax - Parallax scroll effect
// ============================================
export function Parallax({
  children,
  className = '',
  speed = 0.5, // 0.1 - 1
  direction = 'up', // 'up' | 'down' | 'left' | 'right'
  ...props
}) {
  const { scrollY } = useScroll();
  const isHorizontal = direction === 'left' || direction === 'right';
  const sign = direction === 'up' || direction === 'left' ? -1 : 1;

  // Fixed scroll range avoids touching `window` during render (breaks SSR)
  const offset = useTransform(scrollY, [0, 1000], [0, sign * 300 * speed]);

  return (
    <motion.div
      className={className}
      style={isHorizontal ? { x: offset } : { y: offset }}
      {...props}
    >
      {children}
    </motion.div>
  );
}

// ============================================
// ScrollReveal - Element that reveals on scroll
// ============================================
export function ScrollReveal({
  children,
  className = '',
  threshold = 0.1,
  rootMargin = '0px 0px -10% 0px',
  once = true,
  ...props
}) {
  const reduced = prefersReducedMotion();

  if (reduced) {
    return <div className={className} {...props}>{children}</div>;
  }

  return (
    <motion.div
      className={className}
      variants={scrollVariants}
      initial="initial"
      whileInView="whileInView"
      viewport={{ once, margin: rootMargin, amount: threshold }}
      {...props}
    >
      {children}
    </motion.div>
  );
}

// ============================================
// StaggeredList - List with staggered children
// NOTE: children should be motion elements (e.g. <motion.li>) so they can
// receive the `variants` prop.
// ============================================
export function StaggeredList({
  children,
  className = '',
  staggerDelay = 0.06,
  delayChildren = 0.1,
  variant = 'fadeSlideUp',
  ...props
}) {
  const reduced = prefersReducedMotion();

  const containerVariants = {
    initial: {},
    animate: {
      transition: {
        staggerChildren: staggerDelay,
        delayChildren,
      },
    },
  };

  const itemVariants = enterExitVariants[variant] || enterExitVariants.fadeSlideUp;

  if (reduced) {
    return (
      <div className={className} {...props}>
        {children}
      </div>
    );
  }

  return (
    <motion.div
      className={className}
      variants={containerVariants}
      initial="initial"
      animate="animate"
      {...props}
    >
      {React.Children.map(children, (child) =>
        React.isValidElement(child)
          ? React.cloneElement(child, {
              variants: itemVariants,
              className: `${child.props.className || ''}`,
            })
          : child
      )}
    </motion.div>
  );
}

// ============================================
// Floating - Floating animation
// ============================================
export function Floating({
  children,
  className = '',
  y = [-10, 10],
  x = [0, 0],
  rotate = [0, 0],
  duration = 3,
  delay = 0,
  ...props
}) {
  const reduced = prefersReducedMotion();

  return (
    <motion.div
      className={className}
      animate={{
        y: reduced ? 0 : y,
        x: reduced ? 0 : x,
        rotate: reduced ? 0 : rotate,
      }}
      transition={{
        duration,
        delay,
        repeat: Infinity,
        repeatType: 'mirror',
        ease: 'easeInOut',
      }}
      {...props}
    >
      {children}
    </motion.div>
  );
}

// ============================================
// HoverScale - Scale on hover
// ============================================
export function HoverScale({
  children,
  className = '',
  scale = 1.02,
  y = -4,
  boxShadow = 'var(--shadow-elevation-3)',
  duration = 0.2,
  ...props
}) {
  const reduced = prefersReducedMotion();

  return (
    <motion.div
      className={className}
      whileHover={reduced ? {} : { scale, y, boxShadow }}
      transition={{ duration, ease: 'easeOut' }}
      {...props}
    >
      {children}
    </motion.div>
  );
}

// ============================================
// TapScale - Scale on tap/press
// ============================================
export function TapScale({
  children,
  className = '',
  scale = 0.96,
  duration = 0.1,
  ...props
}) {
  const reduced = prefersReducedMotion();

  return (
    <motion.div
      className={className}
      whileTap={reduced ? {} : { scale }}
      transition={{ duration, ease: 'easeOut' }}
      {...props}
    >
      {children}
    </motion.div>
  );
}

// ============================================
// FocusRing - Animated focus ring
// ============================================
export function FocusRing({
  children,
  className = '',
  color = 'var(--color-link)',
  width = 2,
  ...props
}) {
  return (
    <motion.div
      className={className}
      whileFocus={{
        boxShadow: `0 0 0 ${width}px ${color}`,
        outline: 'none',
      }}
      transition={{ duration: 0.15 }}
      {...props}
    >
      {children}
    </motion.div>
  );
}

export default {
  AnimatedText,
  AnimatedHeading,
  AnimatedParagraph,
  TypewriterText,
  GradientText,
  RevealText,
  Counter,
  ScrollProgress,
  Parallax,
  ScrollReveal,
  StaggeredList,
  Floating,
  HoverScale,
  TapScale,
  FocusRing,
};