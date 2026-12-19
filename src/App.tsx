import React from 'react';
import { SystemDesignCanvas } from './components/SystemDesignCanvas';

export const App: React.FC = () => {
  return (
    <div className="w-screen h-screen bg-[#121212] text-slate-100 overflow-hidden">
      <SystemDesignCanvas />
    </div>
  );
};

export default App;
