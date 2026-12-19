export type ToolType =
  | 'select'
  | 'pan'
  | 'rectangle'
  | 'diamond'
  | 'ellipse'
  | 'arrow'
  | 'line'
  | 'freedraw'
  | 'text'
  | 'eraser';

export type StrokeStyle = 'solid' | 'dashed';

export interface Point {
  x: number;
  y: number;
}

export interface CanvasElement {
  id: string;
  type: ToolType;
  x: number;
  y: number;
  width: number;
  height: number;
  points?: Point[]; // For freedraw, line, arrow
  strokeColor: string;
  backgroundColor: string;
  strokeWidth: number;
  strokeStyle: StrokeStyle;
  roughness: number; // 0: crisp, 1: standard hand-drawn, 2: sketchy
  text?: string;
  fontSize?: number;
  fontFamily?: string;
  roughElement?: any; // Cached Rough.js drawable
}

export interface Viewport {
  pan: Point;
  zoom: number;
}

export interface CanvasState {
  elements: CanvasElement[];
  selectedElementId: string | null;
  selectedElementIds: string[];
  activeTool: ToolType;
  strokeColor: string;
  backgroundColor: string;
  strokeWidth: number;
  strokeStyle: StrokeStyle;
  roughness: number;
  fontSize: number;
  isGridVisible: boolean;
  theme: 'dark' | 'light';
}
