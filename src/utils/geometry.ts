import { CanvasElement, Point } from '../types/canvas';

/**
 * Convert screen coordinates (clientX, clientY) to world canvas coordinates
 */
export function screenToCanvas(
  clientX: number,
  clientY: number,
  pan: Point,
  zoom: number,
  canvasRect: DOMRect
): Point {
  const x = (clientX - canvasRect.left - pan.x) / zoom;
  const y = (clientY - canvasRect.top - pan.y) / zoom;
  return { x, y };
}

/**
 * Distance between two points
 */
export function distance(p1: Point, p2: Point): number {
  return Math.hypot(p1.x - p2.x, p1.y - p2.y);
}

/**
 * Shortest distance from point P to line segment AB
 */
export function distanceToSegment(p: Point, a: Point, b: Point): number {
  const l2 = (b.x - a.x) ** 2 + (b.y - a.y) ** 2;
  if (l2 === 0) return distance(p, a);
  let t = ((p.x - a.x) * (b.x - a.x) + (p.y - a.y) * (b.y - a.y)) / l2;
  t = Math.max(0, Math.min(1, t));
  const projection = {
    x: a.x + t * (b.x - a.x),
    y: a.y + t * (b.y - a.y)
  };
  return distance(p, projection);
}

/**
 * Get normalized bounding box { minX, minY, maxX, maxY, width, height }
 */
export function getElementBounds(element: CanvasElement) {
  if (element.type === 'freedraw' && element.points && element.points.length > 0) {
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    for (const pt of element.points) {
      minX = Math.min(minX, pt.x);
      minY = Math.min(minY, pt.y);
      maxX = Math.max(maxX, pt.x);
      maxY = Math.max(maxY, pt.y);
    }
    const pad = Math.max(element.strokeWidth, 8);
    return {
      minX: minX - pad,
      minY: minY - pad,
      maxX: maxX + pad,
      maxY: maxY + pad,
      width: Math.max(20, maxX - minX + pad * 2),
      height: Math.max(20, maxY - minY + pad * 2)
    };
  }

  if (element.type === 'line' || element.type === 'arrow') {
    const x2 = element.x + element.width;
    const y2 = element.y + element.height;
    const minX = Math.min(element.x, x2);
    const minY = Math.min(element.y, y2);
    const maxX = Math.max(element.x, x2);
    const maxY = Math.max(element.y, y2);
    const pad = Math.max(element.strokeWidth, 10);
    return {
      minX: minX - pad,
      minY: minY - pad,
      maxX: maxX + pad,
      maxY: maxY + pad,
      width: Math.max(20, maxX - minX + pad * 2),
      height: Math.max(20, maxY - minY + pad * 2)
    };
  }

  const minX = Math.min(element.x, element.x + element.width);
  const minY = Math.min(element.y, element.y + element.height);
  const maxX = Math.max(element.x, element.x + element.width);
  const maxY = Math.max(element.y, element.y + element.height);

  return {
    minX,
    minY,
    maxX,
    maxY,
    width: Math.abs(element.width),
    height: Math.abs(element.height)
  };
}

/**
 * Check if a point hits an element
 */
export function isPointHittingElement(point: Point, element: CanvasElement): boolean {
  const bounds = getElementBounds(element);
  const hitTolerance = Math.max(8, element.strokeWidth * 2);

  // Quick bounding box check
  if (
    point.x < bounds.minX - hitTolerance ||
    point.x > bounds.maxX + hitTolerance ||
    point.y < bounds.minY - hitTolerance ||
    point.y > bounds.maxY + hitTolerance
  ) {
    return false;
  }

  switch (element.type) {
    case 'rectangle': {
      // If filled, anywhere inside. If transparent, near edges or inside with generous tolerance
      const isFilled = element.backgroundColor && element.backgroundColor !== 'transparent';
      const insideX = point.x >= bounds.minX && point.x <= bounds.maxX;
      const insideY = point.y >= bounds.minY && point.y <= bounds.maxY;
      if (insideX && insideY) {
        if (isFilled) return true;
        // Check near borders
        const nearLeft = Math.abs(point.x - bounds.minX) <= hitTolerance;
        const nearRight = Math.abs(point.x - bounds.maxX) <= hitTolerance;
        const nearTop = Math.abs(point.y - bounds.minY) <= hitTolerance;
        const nearBottom = Math.abs(point.y - bounds.maxY) <= hitTolerance;
        return nearLeft || nearRight || nearTop || nearBottom;
      }
      return false;
    }

    case 'diamond': {
      const cx = bounds.minX + bounds.width / 2;
      const cy = bounds.minY + bounds.height / 2;
      const rx = bounds.width / 2;
      const ry = bounds.height / 2;
      if (rx <= 0 || ry <= 0) return false;
      const d = Math.abs(point.x - cx) / rx + Math.abs(point.y - cy) / ry;
      const isFilled = element.backgroundColor && element.backgroundColor !== 'transparent';
      if (isFilled) {
        return d <= 1.05;
      }
      return Math.abs(d - 1) <= 0.2;
    }

    case 'ellipse': {
      const cx = bounds.minX + bounds.width / 2;
      const cy = bounds.minY + bounds.height / 2;
      const rx = bounds.width / 2;
      const ry = bounds.height / 2;
      if (rx <= 0 || ry <= 0) return false;
      const d = ((point.x - cx) ** 2) / (rx ** 2) + ((point.y - cy) ** 2) / (ry ** 2);
      const isFilled = element.backgroundColor && element.backgroundColor !== 'transparent';
      if (isFilled) {
        return d <= 1.1;
      }
      return Math.abs(Math.sqrt(d) - 1) <= 0.25;
    }

    case 'line':
    case 'arrow': {
      const a = { x: element.x, y: element.y };
      const b = { x: element.x + element.width, y: element.y + element.height };
      return distanceToSegment(point, a, b) <= hitTolerance;
    }

    case 'freedraw': {
      if (!element.points || element.points.length < 2) return false;
      for (let i = 0; i < element.points.length - 1; i++) {
        if (distanceToSegment(point, element.points[i], element.points[i + 1]) <= hitTolerance) {
          return true;
        }
      }
      return false;
    }

    case 'text': {
      return (
        point.x >= bounds.minX &&
        point.x <= bounds.maxX &&
        point.y >= bounds.minY &&
        point.y <= bounds.maxY
      );
    }

    default:
      return false;
  }
}

/**
 * Handle positions for resizing:
 * 'nw' | 'ne' | 'se' | 'sw' | 'n' | 's' | 'e' | 'w'
 */
export type ResizeHandle = 'nw' | 'ne' | 'se' | 'sw' | 'start' | 'end';

export function getResizeHandles(element: CanvasElement): { handle: ResizeHandle; x: number; y: number }[] {
  if (element.type === 'line' || element.type === 'arrow') {
    return [
      { handle: 'start', x: element.x, y: element.y },
      { handle: 'end', x: element.x + element.width, y: element.y + element.height }
    ];
  }

  const bounds = getElementBounds(element);
  return [
    { handle: 'nw', x: bounds.minX, y: bounds.minY },
    { handle: 'ne', x: bounds.maxX, y: bounds.minY },
    { handle: 'se', x: bounds.maxX, y: bounds.maxY },
    { handle: 'sw', x: bounds.minX, y: bounds.maxY }
  ];
}

export function getHitResizeHandle(
  point: Point,
  element: CanvasElement,
  zoom: number
): ResizeHandle | null {
  const handles = getResizeHandles(element);
  const handleRadius = 9 / zoom;

  for (const h of handles) {
    if (distance(point, { x: h.x, y: h.y }) <= handleRadius) {
      return h.handle;
    }
  }
  return null;
}

/**
 * Find the top-most (last drawn) element hitting a point
 */
export function findTopElementAtPoint(
  point: Point,
  elements: CanvasElement[]
): CanvasElement | null {
  for (let i = elements.length - 1; i >= 0; i--) {
    if (isPointHittingElement(point, elements[i])) {
      return elements[i];
    }
  }
  return null;
}

/**
 * Find the index of the top-most (last drawn) element hitting a point
 */
export function findTopElementIndexAtPoint(
  point: Point,
  elements: CanvasElement[]
): number {
  for (let i = elements.length - 1; i >= 0; i--) {
    if (isPointHittingElement(point, elements[i])) {
      return i;
    }
  }
  return -1;
}

