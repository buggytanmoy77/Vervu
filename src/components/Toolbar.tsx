import React from 'react';
import {
  MousePointer2,
  Hand,
  Square,
  Diamond,
  Circle,
  MoveRight,
  Minus,
  Pencil,
  Type,
  Eraser
} from 'lucide-react';
import { ToolType } from '../types/canvas';

interface ToolbarProps {
  activeTool: ToolType;
  setActiveTool: (tool: ToolType) => void;
  compactMode?: boolean;
}

interface ToolItem {
  id: ToolType;
  label: string;
  icon: React.ReactNode;
}

export const Toolbar: React.FC<ToolbarProps> = ({ activeTool, setActiveTool, compactMode = false }) => {
  const tools: ToolItem[] = [
    { id: 'select', label: 'Select', icon: <MousePointer2 className="w-4 h-4" /> },
    { id: 'pan', label: 'Hand (Pan)', icon: <Hand className="w-4 h-4" /> },
    { id: 'rectangle', label: 'Rectangle', icon: <Square className="w-4 h-4" /> },
    { id: 'diamond', label: 'Diamond', icon: <Diamond className="w-4 h-4" /> },
    { id: 'ellipse', label: 'Ellipse', icon: <Circle className="w-4 h-4" /> },
    { id: 'arrow', label: 'Arrow', icon: <MoveRight className="w-4 h-4" /> },
    { id: 'line', label: 'Line', icon: <Minus className="w-4 h-4" /> },
    { id: 'freedraw', label: 'Draw', icon: <Pencil className="w-4 h-4" /> },
    { id: 'text', label: 'Text', icon: <Type className="w-4 h-4" /> },
    { id: 'eraser', label: 'Eraser', icon: <Eraser className="w-4 h-4" /> },
  ];

  return (
    <div className={`absolute ${compactMode ? 'top-16 md:top-16' : 'top-4'} left-1/2 -translate-x-1/2 z-30 transition-all duration-150`}>
      <div className="flex items-center gap-1 bg-[#1e1e24]/90 backdrop-blur-md border border-neutral-700/60 p-1.5 rounded-2xl shadow-2xl">
        {tools.map((tool) => {
          const isActive = activeTool === tool.id;
          return (
            <button
              key={tool.id}
              onClick={() => setActiveTool(tool.id)}
              title={tool.label}
              className={`relative flex items-center justify-center w-10 h-10 rounded-xl transition-all duration-150 cursor-pointer ${
                isActive
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                  : 'text-neutral-400 hover:text-white hover:bg-neutral-800/70'
              }`}
            >
              {tool.icon}
            </button>
          );
        })}
      </div>
    </div>
  );
};
