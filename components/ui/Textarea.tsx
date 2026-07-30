import { forwardRef, type TextareaHTMLAttributes } from 'react';

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  hint?: string;
  charCount?: number;
  maxChars?: number;
}

const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ label, error, hint, charCount, maxChars, className = '', id, ...props }, ref) => {
    const textareaId = id || props.name;
    return (
      <div className="space-y-1.5">
        {label && (
          <label htmlFor={textareaId} className="block text-sm font-medium text-ink font-body">
            {label}
          </label>
        )}
        <textarea
          ref={ref}
          id={textareaId}
          className={`input-base min-h-[120px] resize-y ${error ? 'input-error' : ''} ${className}`}
          {...props}
        />
        <div className="flex items-center justify-between">
          <div>
            {hint && !error && (
              <p className="text-xs text-muted">{hint}</p>
            )}
            {error && (
              <p className="text-xs text-status-rejected font-medium">{error}</p>
            )}
          </div>
          {maxChars !== undefined && (
            <p className={`text-xs ${(charCount || 0) > maxChars ? 'text-status-rejected' : 'text-muted'}`}>
              {charCount || 0}/{maxChars}
            </p>
          )}
        </div>
      </div>
    );
  }
);

Textarea.displayName = 'Textarea';
export default Textarea;
