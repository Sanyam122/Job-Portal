import * as Popover from '@radix-ui/react-popover';
import { forwardRef } from 'react';

const PopoverRoot = Popover.Root;
const PopoverTrigger = Popover.Trigger;
const PopoverPortal = Popover.Portal;
const PopoverContent = forwardRef(({ className = '', sideOffset = 8, align = 'center', ...props }, ref) => (
  <Popover.Portal>
    <Popover.Content
      ref={ref}
      sideOffset={sideOffset}
      align={align}
      className={`
        bg-tertiary-system bg-system border border-separator
        rounded-[var(--radius-lg)] shadow-elevation-3
        p-2 min-w-[200px] max-w-[320px]
        animate-in fade-in-0 zoom-in-95
        data-[state=open]:animate-in data-[state=closed]:animate-out
        data-[side=bottom]:slide-in-from-top-2 data-[side=top]:slide-in-from-bottom-2
        ${className}
      `}
      {...props}
    />
  </Popover.Portal>
));
PopoverContent.displayName = 'PopoverContent';

const PopoverArrow = forwardRef(({ className = '', ...props }, ref) => (
  <Popover.Arrow
    ref={ref}
    className={`
      fill-tertiary-system bg-system stroke-separator
      ${className}
    `}
    {...props}
  />
));
PopoverArrow.displayName = 'PopoverArrow';

export { PopoverRoot, PopoverTrigger, PopoverPortal, PopoverContent, PopoverArrow };