import { type CSSProperties, useEffect, useRef } from 'react';

interface EditableTextProps {
  as?: 'p' | 'h1' | 'h2' | 'h3' | 'span';
  id?: string;
  value: string;
  className?: string;
  style?: CSSProperties;
  multiline?: boolean;
  onEdit?: (nextValue: string) => void;
  onEditingChange?: (editing: boolean) => void;
}

export function EditableText({
  as = 'p',
  id,
  value,
  className = '',
  style,
  multiline = false,
  onEdit,
  onEditingChange,
}: EditableTextProps) {
  const ref = useRef<HTMLElement | null>(null);
  const isEditingRef = useRef(false);

  useEffect(() => {
    if (!isEditingRef.current && ref.current && ref.current.textContent !== value) {
      ref.current.textContent = value;
    }
  }, [value]);

  const Tag = as;

  if (!onEdit) {
    return (
      <Tag id={id} className={className} style={style}>
        {value}
      </Tag>
    );
  }

  return (
    <Tag
      ref={(node) => {
        ref.current = node;
      }}
      id={id}
      contentEditable
      suppressContentEditableWarning
      spellCheck={false}
      onClick={(e) => {
        e.stopPropagation();
      }}
      onFocus={() => {
        isEditingRef.current = true;
        onEditingChange?.(true);
      }}
      onBlur={(e) => {
        isEditingRef.current = false;
        onEditingChange?.(false);
        const next = (e.currentTarget.textContent || '').trim();
        if (next !== value) {
          onEdit(next);
        }
      }}
      onKeyDown={(e) => {
        if (!multiline && e.key === 'Enter') {
          e.preventDefault();
          e.currentTarget.blur();
        }
        if (e.key === 'Escape') {
          if (ref.current) ref.current.textContent = value;
          e.currentTarget.blur();
        }
      }}
      className={`${className} cursor-text pointer-events-auto rounded-[4px] transition-shadow hover:outline-1 hover:outline-dashed hover:outline-[#194D2E]/65 hover:outline-offset-2 focus:outline-2 focus:outline-[#194D2E] focus:outline-offset-2`}
      style={style}
    >
      {value}
    </Tag>
  );
}
