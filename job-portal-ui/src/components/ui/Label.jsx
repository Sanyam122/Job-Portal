'use client';

import * as Label from '@radix-ui/react-label';
import { forwardRef } from 'react';

const LabelRoot = forwardRef(({ className = '', ...props }, ref) => (
  <Label.Root
    ref={ref}
    className={`
      text-footnote font-medium text-secondary-label
      ${className}
    `}
    {...props}
  />
));
LabelRoot.displayName = 'LabelRoot';

export { LabelRoot as Label };