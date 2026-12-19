import React from 'react';
import {
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Undo2,
  Redo2,
  Trash2,
  Download,
  Upload,
  Grid,
  Sun,
  Moon,
  Sparkles
} from 'lucide-react';
import { Viewport } from '../types/canvas';

interface CanvasControlsProps {
  viewport: Viewport;
  setViewport: React.Dispatch<React.SetStateAction<Viewport>>;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  onClear: () => void;
  onDeleteSelected: () => void;
  hasSelection: boolean;
  isGridVisible: boolean;
  setIsGridVisible: (visible: boolean | ((prev: boolean) => boolean)) => void;
  theme: 'dark' | 'light';
  setTheme: (theme: 'dark' | 'light') => void;
  onExportPNG: () => void;
  onExportJSON: () => void;
  onImportJSON?: (elements: any[]) => void;
  compactMode?: boolean;
}

export const CanvasControls: React.FC<CanvasControlsProps> = ({
  viewport,
  setViewport,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  onClear,
  onDeleteSelected,
  hasSelection,
  isGridVisible,
  setIsGridVisible,
  theme,
  setTheme,
  onExportPNG,
  onExportJSON,
  onImportJSON,
  compactMode = false,
}) => {
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if (Array.isArray(parsed)) {
          onImportJSON?.(parsed);
        }
      } catch (err) {
        console.warn('Failed to parse imported JSON diagram:', err);
      }
    };
    reader.readAsText(file);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };
  const handleZoom = (delta: number) => {
    setViewport((prev) => {
      const newZoom = Math.min(3.0, Math.max(0.15, prev.zoom + delta));
      return { ...prev, zoom: Number(newZoom.toFixed(2)) };
    });
  };

  const handleResetZoom = () => {
    setViewport((prev) => ({ ...prev, zoom: 1.0, pan: { x: 0, y: 0 } }));
  };

  return (
    <>
      {/* Top Left: Brand & Room status (only in standalone mode) */}
      {!compactMode && (
        <div className="absolute top-4 left-4 z-20 flex items-center gap-2">
          <div className="flex items-center gap-2.5 bg-[#1a1a20]/90 backdrop-blur-md border border-neutral-800 px-3.5 py-2 rounded-2xl shadow-xl">
            <div className="w-6 h-6 rounded-lg bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center text-white shadow-sm shadow-indigo-500/50">
              <Sparkles className="w-3.5 h-3.5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-sm tracking-tight text-white">Vervu</span>
                <span className="text-[10px] bg-indigo-500/20 text-indigo-400 font-medium px-1.5 py-0.5 rounded-full border border-indigo-500/30">
                  Canvas
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Undo, Redo, Delete, Clear, Theme, Export controls: placed at top-right if standalone, or bottom-right if compactMode */}
      <div className={`absolute ${compactMode ? 'bottom-4 right-4' : 'top-4 right-4'} z-20 flex items-center gap-2`}>
        {/* Selection Delete button */}
        {hasSelection && (
          <button
            onClick={onDeleteSelected}
            title="Delete Selected (Del / Backspace)"
            className="flex items-center gap-1.5 bg-red-950/80 hover:bg-red-900 border border-red-800/60 text-red-200 px-3 py-2 rounded-xl text-xs font-medium shadow-xl transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Delete</span>
          </button>
        )}

        {/* Undo / Redo group */}
        <div className="flex items-center bg-[#1a1a20]/90 backdrop-blur-md border border-neutral-800 p-1 rounded-xl shadow-xl">
          <button
            onClick={onUndo}
            disabled={!canUndo}
            title="Undo (Ctrl+Z)"
            className="p-1.5 text-neutral-400 hover:text-white disabled:opacity-30 disabled:hover:text-neutral-400 rounded-lg hover:bg-neutral-800/80 transition-colors"
          >
            <Undo2 className="w-4 h-4" />
          </button>
          <button
            onClick={onRedo}
            disabled={!canRedo}
            title="Redo (Ctrl+Shift+Z)"
            className="p-1.5 text-neutral-400 hover:text-white disabled:opacity-30 disabled:hover:text-neutral-400 rounded-lg hover:bg-neutral-800/80 transition-colors"
          >
            <Redo2 className="w-4 h-4" />
          </button>
        </div>

        {/* Actions Menu (Grid, Theme, Export, Clear) */}
        <div className="flex items-center gap-1 bg-[#1a1a20]/90 backdrop-blur-md border border-neutral-800 p-1 rounded-xl shadow-xl">
          <button
            onClick={() => setIsGridVisible((prev) => !prev)}
            title="Toggle Grid"
            className={`p-1.5 rounded-lg transition-colors ${
              isGridVisible ? 'text-indigo-400 bg-indigo-500/10' : 'text-neutral-400 hover:text-white hover:bg-neutral-800'
            }`}
          >
            <Grid className="w-4 h-4" />
          </button>

          <button
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            title="Toggle Theme"
            className="p-1.5 text-neutral-400 hover:text-white rounded-lg hover:bg-neutral-800 transition-colors"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          {/* Hidden JSON file input for Import */}
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileImport}
            accept=".json,application/json"
            className="hidden"
          />

          <button
            onClick={() => fileInputRef.current?.click()}
            title="Import diagram JSON"
            className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs text-neutral-300 hover:text-white hover:bg-neutral-800 rounded-lg transition-colors font-medium cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5 text-indigo-400" />
            <span>Import</span>
          </button>

          <button
            onClick={onExportPNG}
            title="Export as PNG image"
            className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs text-neutral-300 hover:text-white hover:bg-neutral-800 rounded-lg transition-colors font-medium cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-emerald-400" />
            <span>Export</span>
          </button>

          <button
            onClick={onExportJSON}
            title="Export diagram as JSON"
            className="hidden sm:flex items-center gap-1.5 px-2 py-1.5 text-xs text-neutral-400 hover:text-white hover:bg-neutral-800 rounded-lg transition-colors font-mono cursor-pointer"
          >
            <span>.JSON</span>
          </button>

          <button
            onClick={onClear}
            title="Clear Canvas"
            className="p-1.5 text-neutral-400 hover:text-red-400 rounded-lg hover:bg-neutral-800 transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Bottom Left: Zoom controls & Pan reset */}
      <div className="absolute bottom-4 left-4 z-20 flex items-center gap-1 bg-[#1a1a20]/90 backdrop-blur-md border border-neutral-800 p-1 rounded-xl shadow-xl">
        <button
          onClick={() => handleZoom(-0.1)}
          title="Zoom Out (Ctrl+-)"
          className="p-1.5 text-neutral-400 hover:text-white rounded-lg hover:bg-neutral-800 transition-colors"
        >
          <ZoomOut className="w-4 h-4" />
        </button>

        <button
          onClick={handleResetZoom}
          title="Reset Zoom & Pan (100%)"
          className="px-2 py-1 text-xs font-mono font-medium text-neutral-300 hover:text-white hover:bg-neutral-800 rounded-lg transition-colors"
        >
          {Math.round(viewport.zoom * 100)}%
        </button>

        <button
          onClick={() => handleZoom(0.1)}
          title="Zoom In (Ctrl++)"
          className="p-1.5 text-neutral-400 hover:text-white rounded-lg hover:bg-neutral-800 transition-colors"
        >
          <ZoomIn className="w-4 h-4" />
        </button>
      </div>

      {/* Bottom Center / Info Hint */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 hidden sm:flex items-center gap-3 text-[11px] text-neutral-500 bg-neutral-950/60 backdrop-blur-sm px-3.5 py-1.5 rounded-full border border-neutral-800/40 pointer-events-none">
        <span>Space + Drag to Pan</span>
        <span>•</span>
        <span>Double-click to edit text</span>
        <span>•</span>
        <span>Del to delete</span>
      </div>
    </>
  );
};
