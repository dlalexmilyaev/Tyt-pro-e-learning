import React, { useRef } from 'react';
import { AppConfig } from '../types';
import { Download, Upload, FileJson, ZoomIn, ZoomOut, Maximize, Wand2 } from 'lucide-react';

interface Props {
  config: AppConfig;
  onConfigChange: (updates: Partial<AppConfig>) => void;
  onExportHTML: () => void;
  onExportJSON: () => void;
  onImportJSON: (file: File) => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onResetView: () => void;
}

const Toolbar: React.FC<Props> = ({ 
    config, 
    onConfigChange, 
    onExportHTML, 
    onExportJSON,
    onImportJSON,
    onZoomIn,
    onZoomOut,
    onResetView
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
          onImportJSON(file);
      }
      // Reset input so same file can be selected again
      if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="fixed top-20 left-4 md:top-4 md:right-4 md:left-auto md:w-auto bg-white/90 backdrop-blur shadow-xl rounded-2xl border border-slate-200 p-2 px-4 flex flex-col md:flex-row items-center gap-4 z-40">
        
        {/* Color Control */}
        <div className="flex items-center gap-2 md:pr-4 md:border-r border-slate-200 w-full md:w-auto justify-center">
             <div className="flex flex-col gap-0.5 items-center md:items-start">
                <label className="text-[9px] text-slate-500 uppercase font-bold tracking-wider">Цвет</label>
                <div className="flex items-center gap-2">
                    <input 
                        type="color" 
                        value={config.baseColor}
                        onChange={(e) => onConfigChange({ baseColor: e.target.value })}
                        className="w-6 h-6 rounded border-none cursor-pointer"
                        title="Основной цвет"
                    />
                     <label className="relative inline-flex items-center cursor-pointer ml-1" title="Автоматические оттенки">
                        <input 
                            type="checkbox" 
                            checked={config.autoColor}
                            onChange={(e) => onConfigChange({ autoColor: e.target.checked })}
                            className="sr-only peer" 
                        />
                        <div className="w-7 h-4 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:bg-blue-500"></div>
                        <Wand2 size={12} className="ml-1 text-slate-400" />
                    </label>
                </div>
            </div>
        </div>

        {/* Zoom Controls */}
        <div className="flex items-center gap-1 md:pr-4 md:border-r border-slate-200">
             <button onClick={onZoomOut} className="p-2 hover:bg-slate-100 rounded-lg text-slate-600" title="Уменьшить">
                 <ZoomOut size={18} />
             </button>
             <button onClick={onResetView} className="p-2 hover:bg-slate-100 rounded-lg text-slate-600" title="Сбросить масштаб">
                 <Maximize size={16} />
             </button>
             <button onClick={onZoomIn} className="p-2 hover:bg-slate-100 rounded-lg text-slate-600" title="Увеличить">
                 <ZoomIn size={18} />
             </button>
        </div>

        {/* Export/Import Actions */}
        <div className="flex items-center gap-2">
            <input 
                type="file" 
                ref={fileInputRef}
                accept=".json"
                className="hidden"
                onChange={handleFileChange}
            />
            <button 
                onClick={() => fileInputRef.current?.click()}
                className="flex flex-col items-center justify-center p-1 px-2 hover:bg-slate-100 rounded-lg text-slate-600 transition-colors text-[10px]"
                title="Загрузить JSON"
            >
                <Upload size={18} className="mb-0.5" />
                <span>Загр.</span>
            </button>

            <button 
                onClick={onExportJSON}
                className="flex flex-col items-center justify-center p-1 px-2 hover:bg-slate-100 rounded-lg text-slate-600 transition-colors text-[10px]"
                title="Сохранить JSON"
            >
                <FileJson size={18} className="mb-0.5" />
                <span>Сохр.</span>
            </button>
            
            <div className="h-8 w-[1px] bg-slate-200 mx-1"></div>

            <button 
                onClick={onExportHTML}
                className="flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-white px-3 py-1.5 rounded-lg font-medium transition-all hover:scale-105 active:scale-95 shadow-md text-sm"
            >
                <Download size={14} />
                <span className="hidden sm:inline">HTML</span>
            </button>
        </div>
    </div>
  );
};

export default Toolbar;