'use client';

import * as Separator from '@radix-ui/react-separator';
import { forwardRef } from 'react';

const SeparatorRoot = forwardRef(({ className = '', orientation = 'horizontal', decorative = true, ...props }, ref) => (
  <Separator.Root
    ref={ref}
    orientation={orientation}
    decorative={decorative}
    className={`
      bg-separator
      ${orientation === 'horizontal' ? 'w-full h-px' : 'h-full w-px'}
      ${className}
    `}
    {...props}
  />
));
SeparatorRoot.displayName = 'SeparatorRoot';

export { SeparatorRoot as Separator };