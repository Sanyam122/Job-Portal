import React from 'react';
import { Toast } from './ui/Animated';
import { useToast } from '../context/useToast';

export function ToastProvider({ children }) {
  const { toasts, dismiss } = useToast();

  return (
    <React.Fragment>
      {children}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-2 pointer-events-none">
        {toasts.map(toast => (
          <Toast
            key={toast.id}
            isOpen={true}
            onClose={() => dismiss(toast.id)}
            message={toast.message}
            type={toast.type}
          />
        ))}
      </div>
    </React.Fragment>
  );
}

export default ToastProvider;