import { useRef, useEffect, useState } from 'react';
import { animate } from 'motion';
import * as Dialog from '@radix-ui/react-dialog';
import { X } from 'lucide-react';

const Sheet = ({
  open,
  onOpenChange,
  children,
  title,
  description,
  side = 'bottom',
  className = '',
}) => {
  const sheetRef = useRef(null);
  const [dragOffset, setDragOffset] = useState(0);
  const [dragVelocity, setDragVelocity] = useState(0);
  const isBottom = side === 'bottom';

  // Spring animation for open/close
  useEffect(() => {
    const el = sheetRef.current;
    if (!el) return;

    const targetY = open ? 0 : (isBottom ? '100%' : '-100%');
    animate(el, { y: targetY }, {
      type: 'spring',
      damping: 0.8,
      response: 0.35
    });
  }, [open, isBottom]);

  // Backdrop animation
  useEffect(() => {
    const backdrop = document.querySelector('[data-radix-dialog-overlay]');
    if (backdrop) {
      animate(backdrop, { opacity: open ? 1 : 0 }, { duration: 0.2 });
    }
  }, [open]);

  const handlePointerDown = (e) => {
    if (e.target.closest('[data-no-drag]')) return;
    if (e.button !== 0) return;
    
    const el = sheetRef.current;
    if (!el) return;

    el.setPointerCapture(e.pointerId);
    
    const startY = e.clientY;
    const startTime = performance.now();
    let lastY = startY;
    let lastTime = startTime;

    const onPointerMove = (e) => {
      const delta = e.clientY - startY;
      if ((isBottom && delta > 0) || (!isBottom && delta < 0)) {
        const absDelta = Math.abs(delta);
        const rubberbanded = rubberband(absDelta, window.innerHeight);
        setDragOffset(isBottom ? rubberbanded : -rubberbanded);
      }

      // Velocity tracking
      const now = performance.now();
      const dt = now - lastTime;
      if (dt > 16) {
        setDragVelocity((e.clientY - lastY) / dt * 1000);
        lastY = e.clientY;
        lastTime = now;
      }
    };

    const onPointerUp = () => {
      el.releasePointerCapture(e.pointerId);
      const shouldDismiss = Math.abs(dragOffset) > 100 || Math.abs(dragVelocity) > 800;
      
      if (shouldDismiss) {
        onOpenChange(false);
      } else {
        animate(el, { y: 0 }, { type: 'spring', damping: 1, response: 0.3 });
      }
      setDragOffset(0);
      setDragVelocity(0);
      
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
  };

  if (!open) return null;

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Overlay
        className={`
          fixed inset-0 z-50 bg-black/40 backdrop-blur-sm
          data-[state=open]:animate-in data-[state=closed]:animate-out
          data-[state=closed]:fade-out-0
        `}
      />
      <Dialog.Portal>
        <Dialog.Content
          ref={sheetRef}
          className={`
            fixed z-50 w-full max-h-[90vh] overflow-y-auto
            bg-tertiary-system bg-system border-t border-separator
            rounded-t-[var(--radius-2xl)]
            shadow-elevation-4
            ${isBottom ? 'bottom-0 left-0 right-0' : 'top-0 left-0 right-0'}
            pb-[max(24px,env(safe-area-inset-bottom))]
            ${className}
          `}
          style={{ transform: `translateY(${dragOffset}px)` }}
          onPointerDown={handlePointerDown}
        >
          {/* Drag handle */}
          <div className="flex items-center justify-center mb-4" data-no-drag>
            <div className="w-10 h-1.5 bg-tertiary-label rounded-full" />
          </div>
          
          {/* Header */}
          {(title || description) && (
            <div className="px-6 mb-4" data-no-drag>
              {title && (
                <Dialog.Title className="text-title-2 font-semibold text-label">
                  {title}
                </Dialog.Title>
              )}
              {description && (
                <Dialog.Description className="mt-1 text-callout text-secondary-label">
                  {description}
                </Dialog.Description>
              )}
            </div>
          )}
          
          {/* Close button - top right */}
          <Dialog.Close
            className={`
              absolute top-4 right-4 p-2 rounded-[var(--radius-md)]
              text-tertiary-label hover:text-label hover:bg-system-fill
              transition-colors duration-100
              focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-link
            `}
            aria-label="Close"
            data-no-drag
          >
            <X className="w-5 h-5" />
          </Dialog.Close>
          
          {/* Content */}
          <div className="px-6 pb-6" data-no-drag>
            {children}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
};

// Rubber band function (Apple's exact formula)
function rubberband(overshoot, dimension, constant = 0.55) {
  return (overshoot * dimension * constant) / (dimension + constant * Math.abs(overshoot));
}

export default Sheet;