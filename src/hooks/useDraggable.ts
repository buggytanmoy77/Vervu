import { useState, useRef, useEffect, useCallback } from 'react';

interface UseDraggableOptions {
  initialX?: number;
  initialY?: number;
  width?: number;
  height?: number;
}

export function useDraggable({
  initialX = 50,
  initialY = 50,
  width = 300,
  height = 200,
}: UseDraggableOptions = {}) {
  const [position, setPosition] = useState({ x: initialX, y: initialY });
  const [isDragging, setIsDragging] = useState(false);
  const dragDataRef = useRef<{
    startX: number;
    startY: number;
    origX: number;
    origY: number;
  } | null>(null);

  // Keep window in bounds if window resizes
  useEffect(() => {
    const handleResize = () => {
      setPosition((prev) => ({
        x: Math.max(10, Math.min(window.innerWidth - (width ? Math.min(width, 200) : 100), prev.x)),
        y: Math.max(10, Math.min(window.innerHeight - (height ? Math.min(height, 100) : 60), prev.y)),
      }));
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [width, height]);

  const handlePointerDown = useCallback((e: React.PointerEvent) => {
    // Only drag with primary mouse button or touch
    if (e.button !== 0) return;
    
    // Prevent dragging if clicking an interactive element (buttons, inputs, select)
    const target = e.target as HTMLElement;
    if (
      target.tagName === 'BUTTON' ||
      target.tagName === 'INPUT' ||
      target.tagName === 'SELECT' ||
      target.tagName === 'A' ||
      target.closest('button') ||
      target.closest('input') ||
      target.closest('select')
    ) {
      return;
    }

    setIsDragging(true);
    dragDataRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      origX: position.x,
      origY: position.y,
    };

    try {
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    } catch {}
  }, [position]);

  const handlePointerMove = useCallback((e: React.PointerEvent) => {
    if (!isDragging || !dragDataRef.current) return;
    e.preventDefault();

    const dx = e.clientX - dragDataRef.current.startX;
    const dy = e.clientY - dragDataRef.current.startY;

    const currentWidth = width || 300;
    const currentHeight = height || 200;

    const minX = 10;
    const maxX = Math.max(minX, window.innerWidth - currentWidth - 10);
    const minY = 10;
    const maxY = Math.max(minY, window.innerHeight - currentHeight - 10);

    const newX = Math.max(minX, Math.min(maxX, dragDataRef.current.origX + dx));
    const newY = Math.max(minY, Math.min(maxY, dragDataRef.current.origY + dy));

    setPosition({ x: newX, y: newY });
  }, [isDragging, width, height]);

  const handlePointerUp = useCallback((e: React.PointerEvent) => {
    if (!isDragging) return;
    setIsDragging(false);
    dragDataRef.current = null;
    try {
      (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
    } catch {}
  }, [isDragging]);

  return {
    position,
    setPosition,
    isDragging,
    handleProps: {
      onPointerDown: handlePointerDown,
      onPointerMove: handlePointerMove,
      onPointerUp: handlePointerUp,
      style: { touchAction: 'none' as const, cursor: isDragging ? 'grabbing' : 'grab' },
    },
  };
}
