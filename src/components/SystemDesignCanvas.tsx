import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  CanvasElement,
  Point,
  StrokeStyle,
  ToolType,
  Viewport
} from '../types/canvas';
import {
  screenToCanvas,
  isPointHittingElement,
  getHitResizeHandle,
  ResizeHandle,
  getElementBounds,
  findTopElementAtPoint,
  findTopElementIndexAtPoint,
} from '../utils/geometry';
import { renderCanvas } from '../utils/roughRenderer';
import { Toolbar } from './Toolbar';
import { PropertiesPanel } from './PropertiesPanel';
import { CanvasControls } from './CanvasControls';
import { TextInputOverlay } from './TextInputOverlay';
import { RemoteCursor } from '../types/meeting';

interface SystemDesignCanvasProps {
  compactMode?: boolean;
  remoteCursors?: RemoteCursor[];
  onCursorMove?: (canvasPoint: Point) => void;
  sharedElements?: CanvasElement[];
  onElementsChange?: (elements: CanvasElement[]) => void;
}

export const SystemDesignCanvas: React.FC<SystemDesignCanvasProps> = ({
  compactMode = false,
  remoteCursors = [],
  onCursorMove,
  sharedElements,
  onElementsChange
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Canvas elements and history
  const [elements, setElements] = useState<CanvasElement[]>(sharedElements || []);
  const [history, setHistory] = useState<CanvasElement[][]>([sharedElements || []]);
  const [historyIndex, setHistoryIndex] = useState<number>(0);
  const elementsRef = useRef<CanvasElement[]>(elements);

  useEffect(() => {
    elementsRef.current = elements;
  }, [elements]);

  // Sync elements if updated remotely
  useEffect(() => {
    if (sharedElements && sharedElements !== elements) {
      if (!isInteractingRef.current) {
        setElements(sharedElements);
      }
    }
  }, [sharedElements]);

  // Active Tool & Properties
  const [activeTool, setActiveTool] = useState<ToolType>('select');
  const [strokeColor, setStrokeColor] = useState<string>('#e2e8f0');
  const [backgroundColor, setBackgroundColor] = useState<string>('transparent');
  const [strokeWidth, setStrokeWidth] = useState<number>(2);
  const [strokeStyle, setStrokeStyle] = useState<StrokeStyle>('solid');
  const [roughness, setRoughness] = useState<number>(1);
  const [fontSize, setFontSize] = useState<number>(20);

  // Viewport: pan & zoom
  const [viewport, setViewport] = useState<Viewport>({
    pan: { x: 0, y: 0 },
    zoom: 1.0,
  });

  // Theme & Grid
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [isGridVisible, setIsGridVisible] = useState<boolean>(true);

  // Selection & Interactions
  const [selectedElementId, setSelectedElementId] = useState<string | null>(null);
  const [hoveredElementId, setHoveredElementId] = useState<string | null>(null);
  const [cursorStyle, setCursorStyle] = useState<string>('default');

  // Text overlay editing state
  const [editingTextState, setEditingTextState] = useState<{
    elementId?: string;
    isNew?: boolean;
    position: Point;
    text: string;
    fontSize: number;
    color: string;
  } | null>(null);

  // Action states
  const isInteractingRef = useRef(false);
  const actionTypeRef = useRef<
    'none' | 'drawing' | 'moving' | 'resizing' | 'panning' | 'erasing'
  >('none');
  const activeHandleRef = useRef<ResizeHandle | null>(null);
  const dragStartPointRef = useRef<Point>({ x: 0, y: 0 });
  const elementBeforeDragRef = useRef<CanvasElement | null>(null);
  const currentDrawingElementRef = useRef<CanvasElement | null>(null);
  const isSpacePressedRef = useRef<boolean>(false);

  // Push state to history
  const pushToHistory = useCallback((newElements: CanvasElement[]) => {
    setHistory((prev) => {
      const upToCurrent = prev.slice(0, historyIndex + 1);
      return [...upToCurrent, newElements];
    });
    setHistoryIndex((prev) => prev + 1);
    onElementsChange?.(newElements);
  }, [historyIndex, onElementsChange]);

  // Live broadcast throttled for smooth real-time element drag/resize/draw (~30fps)
  const broadcastThrottleRef = useRef<number>(0);
  const broadcastLiveChange = useCallback(
    (updated: CanvasElement[]) => {
      const now = Date.now();
      if (now - broadcastThrottleRef.current > 30) {
        broadcastThrottleRef.current = now;
        onElementsChange?.(updated);
      }
    },
    [onElementsChange]
  );

  // Undo / Redo
  const handleUndo = useCallback(() => {
    if (historyIndex > 0) {
      const newIndex = historyIndex - 1;
      const targetElements = history[newIndex];
      setHistoryIndex(newIndex);
      setElements(targetElements);
      elementsRef.current = targetElements;
      onElementsChange?.(targetElements);
      setSelectedElementId(null);
    }
  }, [historyIndex, history, onElementsChange]);

  const handleRedo = useCallback(() => {
    if (historyIndex < history.length - 1) {
      const newIndex = historyIndex + 1;
      const targetElements = history[newIndex];
      setHistoryIndex(newIndex);
      setElements(targetElements);
      elementsRef.current = targetElements;
      onElementsChange?.(targetElements);
      setSelectedElementId(null);
    }
  }, [historyIndex, history, onElementsChange]);

  // Delete selected
  const handleDeleteSelected = useCallback(() => {
    if (!selectedElementId) return;
    const updated = elementsRef.current.filter((el) => el.id !== selectedElementId);
    setElements(updated);
    elementsRef.current = updated;
    pushToHistory(updated);
    setSelectedElementId(null);
  }, [selectedElementId, pushToHistory]);

  // Clear canvas
  const handleClear = useCallback(() => {
    if (elements.length === 0) return;
    setElements([]);
    pushToHistory([]);
    setSelectedElementId(null);
  }, [elements.length, pushToHistory]);

  // Sync properties change to selected element
  const updateSelectedElementProps = useCallback(
    (props: Partial<CanvasElement>) => {
      if (!selectedElementId) return;
      setElements((prev) => {
        const updated = prev.map((el) =>
          el.id === selectedElementId ? { ...el, ...props } : el
        );
        pushToHistory(updated);
        return updated;
      });
    },
    [selectedElementId, pushToHistory]
  );

  const handleStrokeColorChange = (color: string) => {
    setStrokeColor(color);
    updateSelectedElementProps({ strokeColor: color });
  };

  const handleBackgroundColorChange = (color: string) => {
    setBackgroundColor(color);
    updateSelectedElementProps({ backgroundColor: color });
  };

  const handleStrokeWidthChange = (width: number) => {
    setStrokeWidth(width);
    updateSelectedElementProps({ strokeWidth: width });
  };

  const handleStrokeStyleChange = (style: StrokeStyle) => {
    setStrokeStyle(style);
    updateSelectedElementProps({ strokeStyle: style });
  };

  const handleRoughnessChange = (rough: number) => {
    setRoughness(rough);
    updateSelectedElementProps({ roughness: rough });
  };

  const handleFontSizeChange = (size: number) => {
    setFontSize(size);
    updateSelectedElementProps({ fontSize: size });
  };

  // Convert pointer event to world coordinates
  const getWorldPoint = useCallback(
    (e: React.MouseEvent | MouseEvent): Point => {
      const canvas = canvasRef.current;
      if (!canvas) return { x: 0, y: 0 };
      const rect = canvas.getBoundingClientRect();
      return screenToCanvas(e.clientX, e.clientY, viewport.pan, viewport.zoom, rect);
    },
    [viewport]
  );

  // Redraw canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    renderCanvas(
      ctx,
      elements,
      selectedElementId,
      [],
      viewport,
      theme,
      isGridVisible,
      hoveredElementId,
      editingTextState?.elementId || null
    );
  }, [elements, selectedElementId, hoveredElementId, viewport, theme, isGridVisible, editingTextState]);

  // Resize canvas to window
  useEffect(() => {
    const handleResize = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const dpr = window.devicePixelRatio || 1;
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.scale(dpr, dpr);
      }
      // Re-trigger render
      setViewport((v) => ({ ...v }));
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't intercept if typing in input/textarea
      if (
        document.activeElement?.tagName === 'INPUT' ||
        document.activeElement?.tagName === 'TEXTAREA'
      ) {
        return;
      }

      if (e.code === 'Space' && !isSpacePressedRef.current) {
        isSpacePressedRef.current = true;
        setCursorStyle('grab');
      } else if (e.key === 'Delete' || e.key === 'Backspace') {
        handleDeleteSelected();
      } else if ((e.ctrlKey || e.metaKey) && (e.key.toLowerCase() === 'z' || e.code === 'KeyZ')) {
        e.preventDefault();
        if (e.shiftKey) {
          handleRedo();
        } else {
          handleUndo();
        }
      } else if ((e.ctrlKey || e.metaKey) && (e.key.toLowerCase() === 'y' || e.code === 'KeyY')) {
        e.preventDefault();
        handleRedo();
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        isSpacePressedRef.current = false;
        setCursorStyle('default');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [handleDeleteSelected, handleUndo, handleRedo]);

  // Pointer Down
  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const worldPoint = getWorldPoint(e);
    isInteractingRef.current = true;
    dragStartPointRef.current = { x: e.clientX, y: e.clientY };

    // Pan with space or middle click or Pan tool
    if (
      isSpacePressedRef.current ||
      e.button === 1 ||
      activeTool === 'pan'
    ) {
      actionTypeRef.current = 'panning';
      setCursorStyle('grabbing');
      return;
    }

    // Eraser Tool
    if (activeTool === 'eraser') {
      actionTypeRef.current = 'erasing';
      // Find element under cursor
      const hitIndex = findTopElementIndexAtPoint(worldPoint, elements);
      if (hitIndex !== -1) {
        const updated = elements.filter((_, idx) => idx !== hitIndex);
        setElements(updated);
        pushToHistory(updated);
      }
      return;
    }

    // Text Tool: Click to create new text element
    if (activeTool === 'text') {
      const newId = crypto.randomUUID();
      const newTextElement: CanvasElement = {
        id: newId,
        type: 'text',
        x: worldPoint.x,
        y: worldPoint.y,
        width: 120,
        height: 30,
        strokeColor,
        backgroundColor: 'transparent',
        strokeWidth: 2,
        strokeStyle: 'solid',
        roughness: 1,
        text: '',
        fontSize: fontSize,
        fontFamily: 'Caveat, cursive',
      };
      const updated = [...elementsRef.current, newTextElement];
      setElements(updated);
      elementsRef.current = updated;
      broadcastLiveChange(updated);

      setEditingTextState({
        elementId: newId,
        isNew: true,
        position: worldPoint,
        text: '',
        fontSize: fontSize,
        color: strokeColor,
      });
      setActiveTool('select');
      actionTypeRef.current = 'none';
      return;
    }

    // Select Tool
    if (activeTool === 'select') {
      // 1. Check if clicking on resize handle of selected element
      if (selectedElementId) {
        const selected = elements.find((el) => el.id === selectedElementId);
        if (selected) {
          const handle = getHitResizeHandle(worldPoint, selected, viewport.zoom);
          if (handle) {
            actionTypeRef.current = 'resizing';
            activeHandleRef.current = handle;
            elementBeforeDragRef.current = { ...selected };
            return;
          }
        }
      }

      // 2. Check if clicking on an element
      const hitElement = findTopElementAtPoint(worldPoint, elements);
      if (hitElement) {
        setSelectedElementId(hitElement.id);
        actionTypeRef.current = 'moving';
        elementBeforeDragRef.current = { ...hitElement };
        // Sync properties panel with selected element
        setStrokeColor(hitElement.strokeColor);
        setBackgroundColor(hitElement.backgroundColor);
        setStrokeWidth(hitElement.strokeWidth);
        setStrokeStyle(hitElement.strokeStyle);
        setRoughness(hitElement.roughness);
        if (hitElement.fontSize) setFontSize(hitElement.fontSize);
      } else {
        setSelectedElementId(null);
        actionTypeRef.current = 'none';
      }
      return;
    }

    // Drawing shapes or freedraw
    const newElement: CanvasElement = {
      id: crypto.randomUUID(),
      type: activeTool,
      x: worldPoint.x,
      y: worldPoint.y,
      width: 0,
      height: 0,
      points: activeTool === 'freedraw' ? [{ x: worldPoint.x, y: worldPoint.y }] : undefined,
      strokeColor,
      backgroundColor,
      strokeWidth,
      strokeStyle,
      roughness,
      fontSize,
      fontFamily: 'Caveat, cursive',
    };

    currentDrawingElementRef.current = newElement;
    actionTypeRef.current = 'drawing';
    setElements((prev) => [...prev, newElement]);
  };

  // Pointer Move
  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const worldPoint = getWorldPoint(e);
    onCursorMove?.(worldPoint);

    // 1. Panning
    if (actionTypeRef.current === 'panning') {
      const dx = e.clientX - dragStartPointRef.current.x;
      const dy = e.clientY - dragStartPointRef.current.y;
      setViewport((prev) => ({
        ...prev,
        pan: { x: prev.pan.x + dx, y: prev.pan.y + dy },
      }));
      dragStartPointRef.current = { x: e.clientX, y: e.clientY };
      return;
    }

    // 2. Erasing
    if (actionTypeRef.current === 'erasing') {
      const hitIndex = findTopElementIndexAtPoint(worldPoint, elements);
      if (hitIndex !== -1) {
        const updated = elements.filter((_, idx) => idx !== hitIndex);
        setElements(updated);
        pushToHistory(updated);
      }
      return;
    }

    // 3. Drawing new element
    if (actionTypeRef.current === 'drawing' && currentDrawingElementRef.current) {
      const current = currentDrawingElementRef.current;
      let nextElements: CanvasElement[];
      if (current.type === 'freedraw') {
        const updatedPoints = [...(current.points || []), worldPoint];
        current.points = updatedPoints;
        nextElements = elements.map((el) => (el.id === current.id ? { ...el, points: updatedPoints } : el));
      } else {
        const width = worldPoint.x - current.x;
        const height = worldPoint.y - current.y;
        current.width = width;
        current.height = height;
        nextElements = elements.map((el) => (el.id === current.id ? { ...el, width, height } : el));
      }
      setElements(nextElements);
      elementsRef.current = nextElements;
      broadcastLiveChange(nextElements);
      return;
    }

    // 4. Moving selected element
    if (actionTypeRef.current === 'moving' && elementBeforeDragRef.current) {
      const original = elementBeforeDragRef.current;
      const dx = (e.clientX - dragStartPointRef.current.x) / viewport.zoom;
      const dy = (e.clientY - dragStartPointRef.current.y) / viewport.zoom;

      let nextElements: CanvasElement[];
      if (original.type === 'freedraw' && original.points) {
        const movedPoints = original.points.map((pt) => ({
          x: pt.x + dx,
          y: pt.y + dy,
        }));
        nextElements = elements.map((el) =>
          el.id === original.id ? { ...el, x: original.x + dx, y: original.y + dy, points: movedPoints } : el
        );
      } else {
        nextElements = elements.map((el) =>
          el.id === original.id ? { ...el, x: original.x + dx, y: original.y + dy } : el
        );
      }
      setElements(nextElements);
      elementsRef.current = nextElements;
      broadcastLiveChange(nextElements);
      return;
    }

    // 5. Resizing selected element
    if (actionTypeRef.current === 'resizing' && elementBeforeDragRef.current && activeHandleRef.current) {
      const original = elementBeforeDragRef.current;
      const handle = activeHandleRef.current;
      const dx = (e.clientX - dragStartPointRef.current.x) / viewport.zoom;
      const dy = (e.clientY - dragStartPointRef.current.y) / viewport.zoom;

      let nextElements: CanvasElement[];
      if (original.type === 'line' || original.type === 'arrow') {
        if (handle === 'start') {
          nextElements = elements.map((el) =>
            el.id === original.id
              ? {
                  ...el,
                  x: original.x + dx,
                  y: original.y + dy,
                  width: original.width - dx,
                  height: original.height - dy,
                }
              : el
          );
        } else {
          nextElements = elements.map((el) =>
            el.id === original.id
              ? {
                  ...el,
                  width: original.width + dx,
                  height: original.height + dy,
                }
              : el
          );
        }
      } else {
        let newX = original.x;
        let newY = original.y;
        let newW = original.width;
        let newH = original.height;

        if (handle === 'se') {
          newW = original.width + dx;
          newH = original.height + dy;
        } else if (handle === 'sw') {
          newX = original.x + dx;
          newW = original.width - dx;
          newH = original.height + dy;
        } else if (handle === 'ne') {
          newY = original.y + dy;
          newW = original.width + dx;
          newH = original.height - dy;
        } else if (handle === 'nw') {
          newX = original.x + dx;
          newY = original.y + dy;
          newW = original.width - dx;
          newH = original.height - dy;
        }

        nextElements = elements.map((el) =>
          el.id === original.id ? { ...el, x: newX, y: newY, width: newW, height: newH } : el
        );
      }
      setElements(nextElements);
      elementsRef.current = nextElements;
      broadcastLiveChange(nextElements);
      return;
    }

    // 6. Hover cursor & element detection
    if (actionTypeRef.current === 'none') {
      if (isSpacePressedRef.current || activeTool === 'pan') {
        setCursorStyle('grab');
        return;
      }
      if (activeTool === 'eraser') {
        setCursorStyle('crosshair');
        return;
      }
      if (activeTool !== 'select') {
        setCursorStyle('crosshair');
        return;
      }

      // Check handle hover
      if (selectedElementId) {
        const selected = elements.find((el) => el.id === selectedElementId);
        if (selected) {
          const handle = getHitResizeHandle(worldPoint, selected, viewport.zoom);
          if (handle) {
            setCursorStyle('nwse-resize');
            return;
          }
        }
      }

      // Check element hover
      const hit = findTopElementAtPoint(worldPoint, elements);
      setHoveredElementId(hit ? hit.id : null);
      setCursorStyle(hit ? 'move' : 'default');
    }
  };

  // Pointer Up
  const handleMouseUp = () => {
    isInteractingRef.current = false;

    if (actionTypeRef.current === 'drawing' && currentDrawingElementRef.current) {
      const drawn = currentDrawingElementRef.current;
      // Filter out empty clicks
      if (
        (drawn.type === 'freedraw' && (!drawn.points || drawn.points.length < 2)) ||
        (drawn.type !== 'freedraw' && Math.abs(drawn.width) < 5 && Math.abs(drawn.height) < 5)
      ) {
        setElements((prev) => prev.filter((el) => el.id !== drawn.id));
      } else {
        pushToHistory(elementsRef.current);
        setSelectedElementId(drawn.id);
        setActiveTool('select');
      }
      currentDrawingElementRef.current = null;
    } else if (actionTypeRef.current === 'moving' || actionTypeRef.current === 'resizing') {
      pushToHistory(elementsRef.current);
    }

    actionTypeRef.current = 'none';
    activeHandleRef.current = null;
    elementBeforeDragRef.current = null;
    setCursorStyle(isSpacePressedRef.current ? 'grab' : 'default');
  };

  // Wheel (Pan & Zoom)
  const handleWheel = (e: React.WheelEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    if (e.ctrlKey || e.metaKey) {
      // Zoom centered on cursor
      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const mouseX = e.clientX - rect.left;
      const mouseY = e.clientY - rect.top;

      const zoomFactor = e.deltaY < 0 ? 1.08 : 0.92;
      setViewport((prev) => {
        const newZoom = Math.min(3.0, Math.max(0.15, prev.zoom * zoomFactor));
        const newPanX = mouseX - (mouseX - prev.pan.x) * (newZoom / prev.zoom);
        const newPanY = mouseY - (mouseY - prev.pan.y) * (newZoom / prev.zoom);
        return {
          zoom: Number(newZoom.toFixed(2)),
          pan: { x: newPanX, y: newPanY },
        };
      });
    } else {
      // Pan
      setViewport((prev) => ({
        ...prev,
        pan: {
          x: prev.pan.x - e.deltaX,
          y: prev.pan.y - e.deltaY,
        },
      }));
    }
  };

  // Double Click: edit text inside shape or existing text element
  const handleDoubleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const worldPoint = getWorldPoint(e);
    const hitElement = findTopElementAtPoint(worldPoint, elementsRef.current);

    if (hitElement) {
      const bounds = getElementBounds(hitElement);
      const isShape = ['rectangle', 'diamond', 'ellipse'].includes(hitElement.type);
      setEditingTextState({
        elementId: hitElement.id,
        isNew: false,
        position: isShape
          ? { x: bounds.minX + bounds.width / 2 - 40, y: bounds.minY + bounds.height / 2 - 12 }
          : { x: hitElement.x, y: hitElement.y },
        text: hitElement.text || '',
        fontSize: hitElement.fontSize || 20,
        color: hitElement.strokeColor,
      });
    } else {
      // Click empty space -> create new text element
      const newId = crypto.randomUUID();
      const newTextElement: CanvasElement = {
        id: newId,
        type: 'text',
        x: worldPoint.x,
        y: worldPoint.y,
        width: 120,
        height: 30,
        strokeColor,
        backgroundColor: 'transparent',
        strokeWidth: 2,
        strokeStyle: 'solid',
        roughness: 1,
        text: '',
        fontSize: fontSize,
        fontFamily: 'Caveat, cursive',
      };
      const updated = [...elementsRef.current, newTextElement];
      setElements(updated);
      elementsRef.current = updated;
      broadcastLiveChange(updated);

      setEditingTextState({
        elementId: newId,
        isNew: true,
        position: worldPoint,
        text: '',
        fontSize: fontSize,
        color: strokeColor,
      });
    }
  };

  // Real-time text broadcasting as characters are typed
  const handleTextChange = useCallback((currentText: string) => {
    if (!editingTextState?.elementId) return;
    const targetId = editingTextState.elementId;

    const updated = elementsRef.current.map((el) => {
      if (el.id === targetId) {
        const lines = currentText.split('\n');
        const maxLen = Math.max(...lines.map((l) => l.length), 1);
        const fSize = el.fontSize || 20;
        const calcWidth = Math.max(100, maxLen * fSize * 0.65);
        const calcHeight = Math.max(32, lines.length * fSize * 1.35);
        return {
          ...el,
          text: currentText,
          width: el.type === 'text' ? calcWidth : el.width,
          height: el.type === 'text' ? calcHeight : el.height,
        };
      }
      return el;
    });
    setElements(updated);
    elementsRef.current = updated;
    broadcastLiveChange(updated);
  }, [editingTextState, broadcastLiveChange]);

  // Commit text
  const handleCommitText = (text: string) => {
    if (!editingTextState) return;
    const targetId = editingTextState.elementId;

    const currentEl = elementsRef.current.find((el) => el.id === targetId);
    if (text.trim().length === 0 && (editingTextState.isNew || currentEl?.type === 'text')) {
      // Discard empty text element
      const filtered = elementsRef.current.filter((el) => el.id !== targetId);
      setElements(filtered);
      elementsRef.current = filtered;
      pushToHistory(filtered);
      broadcastLiveChange(filtered);
      if (selectedElementId === targetId) setSelectedElementId(null);
    } else {
      const updated = elementsRef.current.map((el) => {
        if (el.id === targetId) {
          const lines = text.split('\n');
          const maxLen = Math.max(...lines.map((l) => l.length), 1);
          const fSize = el.fontSize || 20;
          const calcWidth = Math.max(100, maxLen * fSize * 0.65);
          const calcHeight = Math.max(32, lines.length * fSize * 1.35);
          return {
            ...el,
            text,
            width: el.type === 'text' ? calcWidth : el.width,
            height: el.type === 'text' ? calcHeight : el.height,
          };
        }
        return el;
      });
      setElements(updated);
      elementsRef.current = updated;
      pushToHistory(updated);
      broadcastLiveChange(updated);
      if (targetId) setSelectedElementId(targetId);
    }
    setEditingTextState(null);
  };

  const handleCancelText = () => {
    if (!editingTextState) return;
    const targetId = editingTextState.elementId;

    if (editingTextState.isNew) {
      const filtered = elementsRef.current.filter((el) => el.id !== targetId);
      setElements(filtered);
      elementsRef.current = filtered;
      broadcastLiveChange(filtered);
    } else {
      const updated = elementsRef.current.map((el) =>
        el.id === targetId ? { ...el, text: editingTextState.text } : el
      );
      setElements(updated);
      elementsRef.current = updated;
      broadcastLiveChange(updated);
    }
    setEditingTextState(null);
  };

  // Export as PNG (asynchronous to keep UI and video playback 60fps)
  const handleExportPNG = () => {
    if (elements.length === 0) return;

    requestAnimationFrame(() => {
      // Calculate overall bounding box
      let minX = Infinity;
      let minY = Infinity;
      let maxX = -Infinity;
      let maxY = -Infinity;

      for (const el of elements) {
        const b = getElementBounds(el);
        minX = Math.min(minX, b.minX);
        minY = Math.min(minY, b.minY);
        maxX = Math.max(maxX, b.maxX);
        maxY = Math.max(maxY, b.maxY);
      }

      const padding = 50;
      const exportWidth = maxX - minX + padding * 2;
      const exportHeight = maxY - minY + padding * 2;

      const offscreen = document.createElement('canvas');
      const dpr = 2; // High resolution export
      offscreen.width = exportWidth * dpr;
      offscreen.height = exportHeight * dpr;

      const ctx = offscreen.getContext('2d');
      if (!ctx) return;
      ctx.scale(dpr, dpr);

      const exportViewport: Viewport = {
        pan: { x: -minX + padding, y: -minY + padding },
        zoom: 1.0,
      };

      renderCanvas(ctx, elements, null, [], exportViewport, theme, false, null);

      const link = document.createElement('a');
      link.download = `vervu-diagram-${Date.now()}.png`;
      link.href = offscreen.toDataURL('image/png');
      link.click();
    });
  };

  // Export as JSON
  const handleExportJSON = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(elements, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `vervu-diagram-${Date.now()}.json`);
    downloadAnchor.click();
  };

  // Import JSON diagram
  const handleImportJSON = (importedElements: CanvasElement[]) => {
    if (!Array.isArray(importedElements) || importedElements.length === 0) return;
    setElements(importedElements);
    pushToHistory(importedElements);
    onElementsChange?.(importedElements);
  };

  const selectedElement = elements.find((el) => el.id === selectedElementId);
  const isTextOrShapeSelected = Boolean(
    selectedElement &&
      (['text', 'rectangle', 'diamond', 'ellipse'].includes(selectedElement.type) ||
        activeTool === 'text')
  );

  return (
    <div className={`relative w-full h-full overflow-hidden ${theme === 'dark' ? 'bg-[#121212]' : 'bg-[#fcfcfc]'}`}>
      {/* Top Floating Toolbar */}
      <Toolbar activeTool={activeTool} setActiveTool={setActiveTool} compactMode={compactMode} />

      {/* Floating Properties Sidebar */}
      <PropertiesPanel
        strokeColor={strokeColor}
        setStrokeColor={handleStrokeColorChange}
        backgroundColor={backgroundColor}
        setBackgroundColor={handleBackgroundColorChange}
        strokeWidth={strokeWidth}
        setStrokeWidth={handleStrokeWidthChange}
        strokeStyle={strokeStyle}
        setStrokeStyle={handleStrokeStyleChange}
        roughness={roughness}
        setRoughness={handleRoughnessChange}
        fontSize={fontSize}
        setFontSize={handleFontSizeChange}
        isTextOrShapeSelected={isTextOrShapeSelected}
      />

      {/* Navigation & Action Controls */}
      <CanvasControls
        viewport={viewport}
        setViewport={setViewport}
        canUndo={historyIndex > 0}
        canRedo={historyIndex < history.length - 1}
        onUndo={handleUndo}
        onRedo={handleRedo}
        onClear={handleClear}
        onDeleteSelected={handleDeleteSelected}
        hasSelection={Boolean(selectedElementId)}
        isGridVisible={isGridVisible}
        setIsGridVisible={setIsGridVisible}
        theme={theme}
        setTheme={setTheme}
        onExportPNG={handleExportPNG}
        onExportJSON={handleExportJSON}
        onImportJSON={handleImportJSON}
        compactMode={compactMode}
      />

      {/* Inline Text Overlay */}
      {editingTextState && (
        <TextInputOverlay
          position={editingTextState.position}
          viewport={viewport}
          initialText={editingTextState.text}
          fontSize={editingTextState.fontSize}
          fontFamily="Caveat, cursive"
          color={editingTextState.color}
          onChange={handleTextChange}
          onCommit={handleCommitText}
          onCancel={handleCancelText}
        />
      )}

      {/* Remote Collaborative Cursors */}
      {remoteCursors && remoteCursors.map((cursor) => {
        const sx = cursor.x * viewport.zoom + viewport.pan.x;
        const sy = cursor.y * viewport.zoom + viewport.pan.y;
        return (
          <div
            key={cursor.userId}
            style={{
              transform: `translate(${sx}px, ${sy}px)`,
              transition: 'transform 0.06s ease-out'
            }}
            className="pointer-events-none absolute top-0 left-0 z-30 select-none flex flex-col items-start"
          >
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              style={{ filter: 'drop-shadow(0px 2px 4px rgba(0,0,0,0.6))' }}
            >
              <path
                d="M5.65376 12.3673H5.46026L5.31717 12.4976L0.500002 16.8829L0.500002 1.19841L11.7841 12.3673H5.65376Z"
                fill={cursor.color}
                stroke="#ffffff"
                strokeWidth="1.5"
              />
            </svg>
            <div
              style={{ backgroundColor: cursor.color }}
              className="ml-3.5 -mt-1 px-2 py-0.5 rounded-full text-white text-[10px] font-bold shadow-lg shadow-black/50 whitespace-nowrap flex items-center gap-1"
            >
              <span>{cursor.userName}</span>
            </div>
          </div>
        );
      })}

      {/* Main Interactive HTML5 Canvas */}
      <canvas
        ref={canvasRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onWheel={handleWheel}
        onDoubleClick={handleDoubleClick}
        style={{ cursor: cursorStyle }}
        className="block w-full h-full touch-none"
      />
    </div>
  );
};
