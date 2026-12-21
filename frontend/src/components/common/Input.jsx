import { forwardRef } from 'react';

const Input = forwardRef(function Input(
  {
    label,
    error,
    helperText,
    leftIcon: LeftIcon,
    rightIcon: RightIcon,
    className = '',
    wrapperClassName = '',
    id,
    type = 'text',
    ...props
  },
  ref
) {
  const inputId = id || props.name;

  return (
    <div className={`w-full ${wrapperClassName}`}>
      {label && (
        <label htmlFor={inputId} className="mb-2 block text-sm font-medium text-gray-300">
          {label}
        </label>
      )}

      <div className="relative">
        {LeftIcon && (
          <LeftIcon size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
        )}

        <input
          ref={ref}
          id={inputId}
          type={type}
          className={`
            w-full rounded-lg border bg-[#121821]
            px-3 py-2.5 text-sm text-gray-100
            placeholder:text-gray-500
            transition-colors
            focus:border-blue-500 focus:outline-none
            disabled:cursor-not-allowed disabled:opacity-50
            ${LeftIcon ? 'pl-10' : ''}
            ${RightIcon ? 'pr-10' : ''}
            ${error ? 'border-red-500' : 'border-[#303b49]'}
            ${className}
          `}
          aria-invalid={Boolean(error)}
          aria-describedby={
            error ? `${inputId}-error` : helperText ? `${inputId}-helper` : undefined
          }
          {...props}
        />

        {RightIcon && (
          <RightIcon
            size={17}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500"
          />
        )}
      </div>

      {error && (
        <p id={`${inputId}-error`} className="mt-1.5 text-xs text-red-400">
          {error}
        </p>
      )}

      {!error && helperText && (
        <p id={`${inputId}-helper`} className="mt-1.5 text-xs text-gray-500">
          {helperText}
        </p>
      )}
    </div>
  );
});

export default Input;
