import { forwardRef, useId } from 'react';

const Input = forwardRef((
  {
    label,
    type = 'text',
    placeholder,
    error,
    required = false,
    className = '',
    disabled = false,
    ...props
  },
  ref
) => {
  const generatedId = useId();
  const id = props.id || generatedId;
  const errorId = `${id}-error`;
  const describedBy = error ? errorId : undefined;

  return (
    <div className="relative w-full">
      <label
        htmlFor={id}
        className={`
          absolute left-3 top-1/2 -translate-y-1/2
          text-body text-tertiary-label
          transition-all duration-150 ease-out
          pointer-events-none
          peer-placeholder-shown:top-1/2 peer-placeholder-shown:-translate-y-1/2
          peer-placeholder-shown:text-body peer-placeholder-shown:text-secondary-label
          peer-focus:top-[6px] peer-focus:-translate-y-full peer-focus:text-caption-1 peer-focus:text-link
          peer-focus:dark:text-link
          ${required ? 'peer-placeholder-shown:after:content-["*"] peer-placeholder-shown:after:text-destructive peer-placeholder-shown:after:ml-1' : ''}
          ${error ? 'text-destructive dark:text-destructive' : ''}
        `}
      >
        {label}
      </label>
      <input
        ref={ref}
        id={id}
        type={type}
        placeholder={placeholder ? ' ' : undefined}
        disabled={disabled}
        required={required}
        aria-invalid={error ? 'true' : 'false'}
        aria-describedby={describedBy}
        className={`
          peer w-full h-12 px-3 bg-tertiary-system bg-system
          border border-separator rounded-[var(--radius-md)]
          text-body text-label placeholder-transparent
          focus:outline-none focus:ring-2 focus:ring-link/30 focus:border-link
          dark:focus:ring-link/30 dark:focus:border-link
          disabled:bg-secondary-system-fill disabled:text-quaternary-label disabled:cursor-not-allowed
          transition-colors duration-100
          ${error ? 'border-destructive focus:border-destructive focus:ring-destructive/30' : ''}
          ${className}
        `}
        {...props}
      />
      {error && (
        <p id={errorId} className="mt-1.5 text-caption-1 text-destructive dark:text-destructive" role="alert">
          {error}
        </p>
      )}
    </div>
  );
});

Input.displayName = 'Input';

export default Input;