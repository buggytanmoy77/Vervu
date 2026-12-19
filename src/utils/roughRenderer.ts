import rough from 'roughjs';
import { CanvasElement, Point, Viewport } from '../types/canvas';
import { getElementBounds, getResizeHandles } from './geometry';

/**
 * Render all elements and viewport helpers onto the HTML5 Canvas
 */
export function renderCanvas(
  ctx: CanvasRenderingContext2D,
  elements: CanvasElement[],
  selectedElementId: string | null,
  selectedElementIds: string[],
  viewport: Viewport,
  theme: 'dark' | 'light',
  isGridVisible: boolean,
  currentHoveredId: string | null,
  editingElementId: string | null = null
) {
  const rc = rough.canvas(ctx.canvas);
  const width = ctx.canvas.width;
  const height = ctx.canvas.height;

  // Clear canvas
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = theme === 'dark' ? '#121212' : '#fcfcfc';
  ctx.fillRect(0, 0, width, height);

  // Draw background grid if enabled
  if (isGridVisible) {
    drawGrid(ctx, viewport, theme);
  }
  ctx.restore();

  // Apply viewport transform (pan and zoom)
  ctx.save();
  ctx.translate(viewport.pan.x, viewport.pan.y);
  ctx.scale(viewport.zoom, viewport.zoom);

  // Render elements in order
  for (const element of elements) {
    const isEditingThis = editingElementId === element.id;
    renderElement(rc, ctx, element, theme, isEditingThis);
  }

  // Render selection indicators & handles
  const activeIds = selectedElementId
    ? [selectedElementId]
    : selectedElementIds;

  for (const id of activeIds) {
    const el = elements.find((e) => e.id === id);
    if (el) {
      renderSelection(ctx, el, viewport.zoom);
    }
  }

  // Render subtle hover outline if not selected
  if (currentHoveredId && !activeIds.includes(currentHoveredId)) {
    const hoverEl = elements.find((e) => e.id === currentHoveredId);
    if (hoverEl) {
      renderHoverIndicator(ctx, hoverEl);
    }
  }

  ctx.restore();
}

/**
 * Render a single element using Rough.js
 */
function renderElement(
  rc: any,
  ctx: CanvasRenderingContext2D,
  element: CanvasElement,
  theme: 'dark' | 'light',
  suppressText: boolean = false
) {
  const options = {
    stroke: element.strokeColor,
    strokeWidth: element.strokeWidth,
    roughness: element.roughness,
    strokeLineDash: element.strokeStyle === 'dashed' ? [8, 8] : undefined,
    fill: element.backgroundColor !== 'transparent' ? element.backgroundColor : undefined,
    fillStyle: 'solid',
    seed: 123456, // Stable seed for consistent hand-drawn shape
  };

  switch (element.type) {
    case 'rectangle': {
      const x = element.width < 0 ? element.x + element.width : element.x;
      const y = element.height < 0 ? element.y + element.height : element.y;
      const w = Math.abs(element.width);
      const h = Math.abs(element.height);
      rc.rectangle(x, y, w, h, options);
      if (element.text && !suppressText) {
        renderTextInside(ctx, element.text, x, y, w, h, element.strokeColor, element.fontSize || 18, element.fontFamily);
      }
      break;
    }

    case 'diamond': {
      const x = element.width < 0 ? element.x + element.width : element.x;
      const y = element.height < 0 ? element.y + element.height : element.y;
      const w = Math.abs(element.width);
      const h = Math.abs(element.height);
      const cx = x + w / 2;
      const cy = y + h / 2;
      rc.polygon(
        [
          [cx, y],
          [x + w, cy],
          [cx, y + h],
          [x, cy],
        ],
        options
      );
      if (element.text && !suppressText) {
        renderTextInside(ctx, element.text, x, y, w, h, element.strokeColor, element.fontSize || 18, element.fontFamily);
      }
      break;
    }

    case 'ellipse': {
      const x = element.width < 0 ? element.x + element.width : element.x;
      const y = element.height < 0 ? element.y + element.height : element.y;
      const w = Math.abs(element.width);
      const h = Math.abs(element.height);
      const cx = x + w / 2;
      const cy = y + h / 2;
      rc.ellipse(cx, cy, w, h, options);
      if (element.text && !suppressText) {
        renderTextInside(ctx, element.text, x, y, w, h, element.strokeColor, element.fontSize || 18, element.fontFamily);
      }
      break;
    }

    case 'line': {
      const x2 = element.x + element.width;
      const y2 = element.y + element.height;
      rc.line(element.x, element.y, x2, y2, options);
      break;
    }

    case 'arrow': {
      const x1 = element.x;
      const y1 = element.y;
      const x2 = element.x + element.width;
      const y2 = element.y + element.height;
      rc.line(x1, y1, x2, y2, options);

      // Draw arrowhead
      const angle = Math.atan2(y2 - y1, x2 - x1);
      const arrowLength = Math.max(14, element.strokeWidth * 4.5);
      const arrowAngle = Math.PI / 6;

      const p1 = {
        x: x2 - arrowLength * Math.cos(angle - arrowAngle),
        y: y2 - arrowLength * Math.sin(angle - arrowAngle),
      };
      const p2 = {
        x: x2 - arrowLength * Math.cos(angle + arrowAngle),
        y: y2 - arrowLength * Math.sin(angle + arrowAngle),
      };

      rc.line(x2, y2, p1.x, p1.y, options);
      rc.line(x2, y2, p2.x, p2.y, options);
      break;
    }

    case 'freedraw': {
      if (!element.points || element.points.length < 2) return;
      ctx.save();
      ctx.strokeStyle = element.strokeColor;
      ctx.lineWidth = element.strokeWidth;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      if (element.strokeStyle === 'dashed') {
        ctx.setLineDash([8, 8]);
      }
      ctx.beginPath();
      ctx.moveTo(element.points[0].x, element.points[0].y);

      for (let i = 1; i < element.points.length - 1; i++) {
        const xc = (element.points[i].x + element.points[i + 1].x) / 2;
        const yc = (element.points[i].y + element.points[i + 1].y) / 2;
        ctx.quadraticCurveTo(element.points[i].x, element.points[i].y, xc, yc);
      }
      const last = element.points[element.points.length - 1];
      ctx.lineTo(last.x, last.y);
      ctx.stroke();
      ctx.restore();
      break;
    }

    case 'text': {
      if (!element.text || suppressText) return;
      ctx.save();
      const fontSize = element.fontSize || 20;
      const fontFamily = element.fontFamily || 'Caveat, cursive';
      ctx.font = `${fontSize}px ${fontFamily}`;
      ctx.fillStyle = element.strokeColor;
      ctx.textBaseline = 'top';

      const lines = element.text.split('\n');
      const lineHeight = fontSize * 1.35;
      for (let i = 0; i < lines.length; i++) {
        ctx.fillText(lines[i], element.x, element.y + i * lineHeight);
      }
      ctx.restore();
      break;
    }
  }
}

/**
 * Centered text inside shape
 */
function renderTextInside(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
  fontSize: number,
  fontFamily: string = 'Caveat, cursive'
) {
  ctx.save();
  ctx.font = `${fontSize}px ${fontFamily}`;
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const lines = text.split('\n');
  const lineHeight = fontSize * 1.3;
  const totalHeight = lines.length * lineHeight;
  const startY = y + h / 2 - totalHeight / 2 + lineHeight / 2;

  for (let i = 0; i < lines.length; i++) {
    ctx.fillText(lines[i], x + w / 2, startY + i * lineHeight);
  }
  ctx.restore();
}

/**
 * Draw background dots grid
 */
function drawGrid(ctx: CanvasRenderingContext2D, viewport: Viewport, theme: 'dark' | 'light') {
  const gridSize = 24 * viewport.zoom;
  const dotColor = theme === 'dark' ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.08)';

  const startX = viewport.pan.x % gridSize;
  const startY = viewport.pan.y % gridSize;

  ctx.fillStyle = dotColor;

  for (let x = startX; x < ctx.canvas.width; x += gridSize) {
    for (let y = startY; y < ctx.canvas.height; y += gridSize) {
      ctx.fillRect(x, y, 1.5, 1.5);
    }
  }
}

/**
 * Draw selection box and resize handles
 */
function renderSelection(ctx: CanvasRenderingContext2D, element: CanvasElement, zoom: number) {
  const bounds = getElementBounds(element);
  const padding = 6;
  const sx = bounds.minX - padding;
  const sy = bounds.minY - padding;
  const sw = bounds.width + padding * 2;
  const sh = bounds.height + padding * 2;

  ctx.save();
  ctx.strokeStyle = '#6366f1'; // Indigo accent
  ctx.lineWidth = 1.5 / zoom;
  ctx.setLineDash([4 / zoom, 4 / zoom]);
  ctx.strokeRect(sx, sy, sw, sh);

  // Draw handles
  const handles = getResizeHandles(element);
  const handleSize = 8 / zoom;

  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#4f46e5';
  ctx.lineWidth = 1.5 / zoom;
  ctx.setLineDash([]);

  for (const h of handles) {
    ctx.fillRect(h.x - handleSize / 2, h.y - handleSize / 2, handleSize, handleSize);
    ctx.strokeRect(h.x - handleSize / 2, h.y - handleSize / 2, handleSize, handleSize);
  }

  ctx.restore();
}

/**
 * Subtle hover indicator
 */
function renderHoverIndicator(ctx: CanvasRenderingContext2D, element: CanvasElement) {
  const bounds = getElementBounds(element);
  const padding = 4;

  ctx.save();
  ctx.strokeStyle = 'rgba(99, 102, 241, 0.4)';
  ctx.lineWidth = 1;
  ctx.setLineDash([2, 2]);
  ctx.strokeRect(
    bounds.minX - padding,
    bounds.minY - padding,
    bounds.width + padding * 2,
    bounds.height + padding * 2
  );
  ctx.restore();
}
