'use client';

import * as Avatar from '@radix-ui/react-avatar';
import { forwardRef } from 'react';

const AvatarRoot = forwardRef(({ className = '', ...props }, ref) => (
  <Avatar.Root
    ref={ref}
    className={`
      relative inline-flex shrink-0 overflow-hidden rounded-full
      ${className}
    `}
    {...props}
  />
));
AvatarRoot.displayName = 'AvatarRoot';

const AvatarImage = forwardRef(({ className = '', ...props }, ref) => (
  <Avatar.Image
    ref={ref}
    className={`
      aspect-square h-full w-full object-cover
      ${className}
    `}
    {...props}
  />
));
AvatarImage.displayName = 'AvatarImage';

const AvatarFallback = forwardRef(({ className = '', delayMs, ...props }, ref) => (
  <Avatar.Fallback
    ref={ref}
    delayMs={delayMs}
    className={`
      flex h-full w-full items-center justify-center rounded-full
      bg-system-fill text-secondary-label font-semibold
      ${className}
    `}
    {...props}
  />
));
AvatarFallback.displayName = 'AvatarFallback';

export { AvatarRoot as Avatar, AvatarImage, AvatarFallback };