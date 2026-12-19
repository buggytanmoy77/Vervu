import React, { useEffect, useRef, useState, useMemo } from 'react';
import { Point, Viewport } from '../types/canvas';

interface TextInputOverlayProps {
  position: Point;
  viewport: Viewport;
  initialText: string;
  fontSize: number;
  fontFamily: string;
  color: string;
  onChange?: (text: string) => void;
  onCommit: (text: string) => void;
  onCancel: () => void;
}

function measureTextDimensions(
  text: string,
  scaledFontSize: number,
  fontFamily: string
): { width: number; height: number } {
  const lines = (text || '').split('\n');
  const lineHeight = scaledFontSize * 1.35;
  const height = Math.max(lineHeight, lines.length * lineHeight);

  try {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.font = `${scaledFontSize}px ${fontFamily || 'Caveat, cursive'}`;
      let maxLineWidth = 20;
      for (const line of lines) {
        const w = ctx.measureText(line || ' ').width;
        if (w > maxLineWidth) maxLineWidth = w;
      }
      return { width: Math.ceil(maxLineWidth) + 24, height: Math.ceil(height) };
    }
  } catch {}

  const maxLen = Math.max(...lines.map((l) => l.length), 1);
  return {
    width: Math.ceil(maxLen * scaledFontSize * 0.65) + 24,
    height: Math.ceil(height),
  };
}

export const TextInputOverlay: React.FC<TextInputOverlayProps> = ({
  position,
  viewport,
  initialText,
  fontSize,
  fontFamily,
  color,
  onChange,
  onCommit,
  onCancel,
}) => {
  const [text, setText] = useState(initialText);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const screenX = position.x * viewport.zoom + viewport.pan.x;
  const screenY = position.y * viewport.zoom + viewport.pan.y;
  const scaledFontSize = Math.max(14, fontSize * viewport.zoom);
  const effectiveFontFamily = fontFamily || 'Caveat, cursive';

  const { width, height } = useMemo(
    () => measureTextDimensions(text, scaledFontSize, effectiveFontFamily),
    [text, scaledFontSize, effectiveFontFamily]
  );

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.focus();
      const len = textareaRef.current.value.length;
      textareaRef.current.setSelectionRange(len, len);
    }
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value;
    setText(val);
    onChange?.(val);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onCommit(text);
    }
    // Enter naturally creates a new line without submitting
  };

  const handleBlur = () => {
    onCommit(text);
  };

  return (
    <textarea
      ref={textareaRef}
      value={text}
      onChange={handleChange}
      onKeyDown={handleKeyDown}
      onBlur={handleBlur}
      autoFocus
      spellCheck={false}
      style={{
        left: `${screenX}px`,
        top: `${screenY}px`,
        width: `${width}px`,
        height: `${height}px`,
        fontSize: `${scaledFontSize}px`,
        fontFamily: effectiveFontFamily,
        color: color || '#ffffff',
        lineHeight: 1.35,
        caretColor: color || '#ffffff',
        whiteSpace: 'pre',
        wordWrap: 'normal',
        overflowWrap: 'normal',
      }}
      className="absolute z-50 bg-transparent outline-none border-none resize-none overflow-hidden p-0 m-0 shadow-none leading-[1.35]"
    />
  );
};
