import {
  useEffect,
  useLayoutEffect,
  useRef,
  type CSSProperties,
  type KeyboardEvent,
} from 'react';

interface AutoTextareaProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  style?: CSSProperties;
  ariaLabel: string;
  layoutKey?: string;
  onEnter?: () => void;
  onBackspaceEmpty?: () => void;
  focusToken?: number;
}

export function AutoTextarea({
  value,
  onChange,
  placeholder,
  className = '',
  style,
  ariaLabel,
  layoutKey,
  onEnter,
  onBackspaceEmpty,
  focusToken,
}: AutoTextareaProps) {
  const ref = useRef<HTMLTextAreaElement>(null);

  const syncHeight = () => {
    const el = ref.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`;
  };

  useLayoutEffect(() => {
    syncHeight();
  }, [value, layoutKey, style?.fontSize, style?.lineHeight, style?.fontFamily]);

  useEffect(() => {
    if (focusToken && ref.current) {
      ref.current.focus();
    }
  }, [focusToken]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let frame = 0;
    const observer = new ResizeObserver(() => {
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(syncHeight);
    });
    observer.observe(el);
    window.addEventListener('resize', syncHeight);
    return () => {
      window.cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener('resize', syncHeight);
    };
  }, []);

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey && onEnter) {
      e.preventDefault();
      onEnter();
    } else if (e.key === 'Backspace' && value === '' && onBackspaceEmpty) {
      e.preventDefault();
      onBackspaceEmpty();
    }
  };

  return (
    <textarea
      ref={ref}
      rows={1}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      onKeyDown={handleKeyDown}
      placeholder={placeholder}
      aria-label={ariaLabel}
      spellCheck={false}
      style={style}
      className={`doc-inline-field block w-full resize-none overflow-hidden ${className}`}
    />
  );
}

interface InlineSpanInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  style?: CSSProperties;
  ariaLabel: string;
  align?: 'left' | 'center' | 'right';
}

export function InlineSpanInput({
  value,
  onChange,
  placeholder,
  className = '',
  style,
  ariaLabel,
  align = 'left',
}: InlineSpanInputProps) {
  const widthChars = Math.max((value || placeholder || '').length + 1, 4);

  return (
    <input
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      onKeyDown={(e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          e.currentTarget.blur();
        }
      }}
      placeholder={placeholder}
      aria-label={ariaLabel}
      spellCheck={false}
      style={{
        ...style,
        width: style?.width ?? `${widthChars}ch`,
        maxWidth: '100%',
        textAlign: align,
      }}
      className={`doc-inline-field ${className}`}
    />
  );
}
