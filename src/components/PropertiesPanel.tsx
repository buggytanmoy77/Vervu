import React, { useState } from 'react';
import { StrokeStyle } from '../types/canvas';
import { Sliders, ChevronDown, ChevronUp } from 'lucide-react';

interface PropertiesPanelProps {
  strokeColor: string;
  setStrokeColor: (color: string) => void;
  backgroundColor: string;
  setBackgroundColor: (color: string) => void;
  strokeWidth: number;
  setStrokeWidth: (width: number) => void;
  strokeStyle: StrokeStyle;
  setStrokeStyle: (style: StrokeStyle) => void;
  roughness: number;
  setRoughness: (roughness: number) => void;
  fontSize: number;
  setFontSize: (size: number) => void;
  isTextOrShapeSelected: boolean;
}

const STROKE_COLORS = [
  { name: 'White', value: '#e2e8f0' },
  { name: 'Gray', value: '#94a3b8' },
  { name: 'Red', value: '#f87171' },
  { name: 'Green', value: '#4ade80' },
  { name: 'Blue', value: '#60a5fa' },
  { name: 'Yellow', value: '#facc15' },
  { name: 'Purple', value: '#c084fc' },
  { name: 'Orange', value: '#fb923c' },
];

const FILL_COLORS = [
  { name: 'Transparent', value: 'transparent' },
  { name: 'Gray', value: 'rgba(100, 116, 139, 0.25)' },
  { name: 'Red', value: 'rgba(239, 68, 68, 0.2)' },
  { name: 'Green', value: 'rgba(34, 197, 94, 0.2)' },
  { name: 'Blue', value: 'rgba(59, 130, 246, 0.2)' },
  { name: 'Yellow', value: 'rgba(234, 179, 8, 0.2)' },
  { name: 'Purple', value: 'rgba(168, 85, 247, 0.2)' },
];

export const PropertiesPanel: React.FC<PropertiesPanelProps> = ({
  strokeColor,
  setStrokeColor,
  backgroundColor,
  setBackgroundColor,
  strokeWidth,
  setStrokeWidth,
  strokeStyle,
  setStrokeStyle,
  roughness,
  setRoughness,
  fontSize,
  setFontSize,
  isTextOrShapeSelected,
}) => {
  const [isCollapsed, setIsCollapsed] = useState(false);

  if (isCollapsed) {
    return (
      <div className="absolute top-20 left-4 z-20">
        <button
          onClick={() => setIsCollapsed(false)}
          title="Expand Properties Panel"
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#1a1a20]/95 backdrop-blur-md border border-neutral-800 text-xs text-neutral-300 hover:text-white hover:bg-neutral-800 shadow-xl transition cursor-pointer"
        >
          <Sliders className="w-3.5 h-3.5 text-indigo-400" />
          <span className="font-semibold text-[11px]">Style</span>
          <ChevronDown className="w-3.5 h-3.5 text-neutral-400" />
        </button>
      </div>
    );
  }

  return (
    <div className="absolute top-20 left-4 z-20 w-56 bg-[#1a1a20]/95 backdrop-blur-md border border-neutral-800 p-3.5 rounded-2xl shadow-2xl flex flex-col gap-3.5 text-xs text-neutral-300">
      {/* Panel Header */}
      <div className="flex items-center justify-between pb-2 border-b border-neutral-800/80">
        <div className="flex items-center gap-1.5">
          <Sliders className="w-3.5 h-3.5 text-indigo-400" />
          <span className="font-semibold text-xs text-white">Element Style</span>
        </div>
        <button
          onClick={() => setIsCollapsed(true)}
          title="Collapse Panel"
          className="p-1 rounded-lg hover:bg-neutral-800 text-neutral-400 hover:text-white transition cursor-pointer"
        >
          <ChevronUp className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Stroke Color */}
      <div>
        <label className="text-[10px] font-semibold text-neutral-400 uppercase tracking-wider block mb-1.5">
          Stroke
        </label>
        <div className="flex flex-wrap gap-1.5">
          {STROKE_COLORS.map((c) => (
            <button
              key={c.value}
              onClick={() => setStrokeColor(c.value)}
              className={`w-5 h-5 rounded-md border transition-transform ${
                strokeColor === c.value
                  ? 'border-white scale-110 shadow-sm ring-1 ring-white/50'
                  : 'border-transparent hover:scale-105'
              }`}
              style={{ backgroundColor: c.value }}
              title={c.name}
            />
          ))}
        </div>
      </div>

      {/* Background Fill */}
      <div>
        <label className="text-[10px] font-semibold text-neutral-400 uppercase tracking-wider block mb-1.5">
          Background
        </label>
        <div className="flex flex-wrap gap-1.5">
          {FILL_COLORS.map((c) => (
            <button
              key={c.value}
              onClick={() => setBackgroundColor(c.value)}
              className={`w-5 h-5 rounded-md border transition-transform relative overflow-hidden ${
                backgroundColor === c.value
                  ? 'border-indigo-400 scale-110 shadow-sm ring-1 ring-indigo-400'
                  : 'border-neutral-700 hover:scale-105'
              }`}
              style={{ backgroundColor: c.value === 'transparent' ? '#262626' : c.value }}
              title={c.name}
            >
              {c.value === 'transparent' && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-[1px] h-full bg-red-400 rotate-45" />
                </div>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Stroke Width */}
      <div>
        <label className="text-[10px] font-semibold text-neutral-400 uppercase tracking-wider block mb-1.5">
          Stroke Width
        </label>
        <div className="grid grid-cols-3 gap-1 bg-neutral-900/80 p-1 rounded-lg border border-neutral-800">
          {[
            { label: 'Thin', val: 1 },
            { label: 'Medium', val: 2 },
            { label: 'Bold', val: 4 },
          ].map((item) => (
            <button
              key={item.val}
              onClick={() => setStrokeWidth(item.val)}
              className={`py-1 text-center rounded text-[11px] font-medium transition-colors ${
                strokeWidth === item.val
                  ? 'bg-indigo-600 text-white font-semibold'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Stroke Style */}
      <div>
        <label className="text-[10px] font-semibold text-neutral-400 uppercase tracking-wider block mb-1.5">
          Stroke Style
        </label>
        <div className="grid grid-cols-2 gap-1 bg-neutral-900/80 p-1 rounded-lg border border-neutral-800">
          <button
            onClick={() => setStrokeStyle('solid')}
            className={`py-1 text-center rounded text-[11px] font-medium transition-colors ${
              strokeStyle === 'solid'
                ? 'bg-indigo-600 text-white font-semibold'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            Solid
          </button>
          <button
            onClick={() => setStrokeStyle('dashed')}
            className={`py-1 text-center rounded text-[11px] font-medium transition-colors ${
              strokeStyle === 'dashed'
                ? 'bg-indigo-600 text-white font-semibold'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            Dashed
          </button>
        </div>
      </div>

      {/* Sloppiness / Roughness */}
      <div>
        <label className="text-[10px] font-semibold text-neutral-400 uppercase tracking-wider block mb-1.5">
          Sloppiness
        </label>
        <div className="grid grid-cols-3 gap-1 bg-neutral-900/80 p-1 rounded-lg border border-neutral-800">
          {[
            { label: 'Architect', val: 0 },
            { label: 'Artist', val: 1 },
            { label: 'Cartoonist', val: 2 },
          ].map((item) => (
            <button
              key={item.val}
              onClick={() => setRoughness(item.val)}
              className={`py-1 text-center rounded text-[10px] font-medium transition-colors ${
                roughness === item.val
                  ? 'bg-indigo-600 text-white font-semibold'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Font Size (only visible if text or shape with text is active) */}
      {isTextOrShapeSelected && (
        <div>
          <label className="text-[10px] font-semibold text-neutral-400 uppercase tracking-wider block mb-1.5">
            Font Size
          </label>
          <div className="grid grid-cols-3 gap-1 bg-neutral-900/80 p-1 rounded-lg border border-neutral-800">
            {[
              { label: 'S', val: 16 },
              { label: 'M', val: 22 },
              { label: 'L', val: 32 },
            ].map((item) => (
              <button
                key={item.val}
                onClick={() => setFontSize(item.val)}
                className={`py-1 text-center rounded text-[11px] font-medium transition-colors ${
                  fontSize === item.val
                    ? 'bg-indigo-600 text-white font-semibold'
                    : 'text-neutral-400 hover:text-white'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
