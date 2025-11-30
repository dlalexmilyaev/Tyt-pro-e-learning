
import React, { useEffect, useState } from 'react';
import { MindMapNode } from '../types';
import { X, Trash2, Image as ImageIcon, Link, Upload } from 'lucide-react';

interface Props {
  node: MindMapNode | null;
  onUpdate: (id: string, updates: Partial<MindMapNode>) => void;
  onDelete: (id: string) => void;
  onClose: () => void;
}

const PropertiesPanel: React.FC<Props> = ({ node, onUpdate, onDelete, onClose }) => {
  // Local state for hex input to allow typing without jitter
  const [hexInput, setHexInput] = useState('');
  const [activeTab, setActiveTab] = useState<'upload' | 'url'>('upload');
  const [urlInput, setUrlInput] = useState('');

  useEffect(() => {
    if (node?.color) {
        setHexInput(node.color);
    } else {
        setHexInput('');
    }
    if (node?.image?.type === 'url') {
        setUrlInput(node.image.value);
        setActiveTab('url');
    } else {
        setUrlInput('');
    }
  }, [node?.color, node?.id, node?.image]);

  if (!node) return null;

  const handleHexChange = (val: string) => {
      setHexInput(val);
      if (/^#[0-9A-F]{6}$/i.test(val)) {
          onUpdate(node.id, { color: val });
      }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
          if (file.size > 5000000) {
              alert("Файл слишком большой. Пожалуйста, используйте изображение менее 5 МБ.");
              return;
          }
          const reader = new FileReader();
          reader.onloadend = () => {
              const base64 = reader.result as string;
              onUpdate(node.id, { image: { type: 'base64', value: base64 } });
          };
          reader.readAsDataURL(file);
      }
  };

  const handleUrlSubmit = () => {
      if(urlInput) {
          onUpdate(node.id, { image: { type: 'url', value: urlInput } });
      }
  };

  return (
    <div className="fixed right-4 top-24 bottom-16 w-80 bg-white/95 backdrop-blur-md shadow-2xl rounded-2xl border border-slate-200 p-6 flex flex-col gap-6 z-50 animate-in slide-in-from-right duration-300">
      <div className="flex justify-between items-center border-b border-slate-100 pb-4">
        <h2 className="text-lg font-bold text-slate-800">Редактирование</h2>
        <button 
            onClick={onClose}
            className="p-1 hover:bg-slate-100 rounded-full text-slate-400 hover:text-slate-600 transition-colors"
        >
          <X size={20} />
        </button>
      </div>

      <div className="space-y-4 flex-1 overflow-y-auto pr-1 custom-scrollbar">
        {/* Title Input */}
        <div className="space-y-1">
          <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Заголовок</label>
          <input
            type="text"
            value={node.title}
            onChange={(e) => onUpdate(node.id, { title: e.target.value })}
            className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all text-slate-800 font-medium"
            placeholder="Название блока"
          />
        </div>

        {/* Color Override */}
        <div className="space-y-1">
          <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
            Цвет блока
          </label>
          <div className="flex gap-2 items-center">
             <input
                type="color"
                value={node.color || '#ffffff'}
                onChange={(e) => {
                    handleHexChange(e.target.value);
                    onUpdate(node.id, { color: e.target.value });
                }}
                className="w-10 h-10 p-0.5 rounded-md border border-slate-200 cursor-pointer shadow-sm"
            />
            <input 
                type="text" 
                value={hexInput}
                onChange={(e) => handleHexChange(e.target.value)}
                placeholder="#FFFFFF"
                maxLength={7}
                className="w-24 px-2 py-2 border border-slate-200 rounded-md text-sm uppercase font-mono focus:outline-none focus:border-blue-400"
            />
            
            {node.color && (
                <button 
                    onClick={() => {
                        onUpdate(node.id, { color: undefined });
                        setHexInput('');
                    }}
                    className="text-xs text-red-500 hover:text-red-600 underline ml-auto"
                >
                    Сбросить
                </button>
            )}
          </div>
        </div>

        {/* Image Section */}
        <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide flex items-center justify-between">
                <span>Изображение</span>
                {node.image && (
                    <button 
                        onClick={() => onUpdate(node.id, { image: undefined })}
                        className="text-red-500 hover:text-red-600 text-[10px] underline"
                    >
                        Удалить
                    </button>
                )}
            </label>
            
            <div className="flex bg-slate-100 p-1 rounded-lg mb-2">
                <button 
                    onClick={() => setActiveTab('upload')}
                    className={`flex-1 flex items-center justify-center gap-1 py-1 text-xs font-medium rounded-md transition-all ${activeTab === 'upload' ? 'bg-white shadow text-blue-600' : 'text-slate-500 hover:text-slate-700'}`}
                >
                    <Upload size={12} /> Загрузка
                </button>
                <button 
                     onClick={() => setActiveTab('url')}
                     className={`flex-1 flex items-center justify-center gap-1 py-1 text-xs font-medium rounded-md transition-all ${activeTab === 'url' ? 'bg-white shadow text-blue-600' : 'text-slate-500 hover:text-slate-700'}`}
                >
                    <Link size={12} /> Ссылка
                </button>
            </div>

            {activeTab === 'upload' ? (
                <div className="border-2 border-dashed border-slate-200 rounded-lg p-4 text-center hover:bg-slate-50 transition-colors relative">
                    <input 
                        type="file" 
                        accept="image/*"
                        onChange={handleFileUpload}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    />
                    <div className="flex flex-col items-center gap-1">
                        <ImageIcon className="text-slate-400" size={24} />
                        <span className="text-xs text-slate-500">Нажмите для выбора файла</span>
                        <span className="text-[10px] text-slate-400">(Картинка сохранится внутри файла)</span>
                    </div>
                </div>
            ) : (
                <div className="flex gap-2">
                    <input 
                        type="text"
                        value={urlInput}
                        onChange={(e) => setUrlInput(e.target.value)}
                        placeholder="https://example.com/image.jpg"
                        className="flex-1 px-3 py-2 border border-slate-200 rounded-lg text-sm"
                    />
                    <button 
                        onClick={handleUrlSubmit}
                        className="px-3 py-2 bg-slate-100 hover:bg-slate-200 rounded-lg text-slate-600"
                    >
                        OK
                    </button>
                </div>
            )}
            
            {node.image && (
                <div className="mt-2 rounded-lg overflow-hidden border border-slate-200 h-32 relative">
                    <img src={node.image.value} alt="Preview" className="w-full h-full object-cover" />
                </div>
            )}
        </div>

        {/* Description Textarea */}
        <div className="space-y-1">
          <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Описание</label>
          <textarea
            value={node.description}
            onChange={(e) => onUpdate(node.id, { description: e.target.value })}
            className="w-full h-32 px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all text-slate-600 text-sm resize-none"
            placeholder="Добавьте детали..."
          />
        </div>

      </div>

      <div className="pt-4 border-t border-slate-100">
        <button
            onClick={() => {
                if(window.confirm('Удалить этот блок и все вложенные элементы?')) {
                    onDelete(node.id);
                }
            }}
            className="w-full py-2.5 flex items-center justify-center gap-2 text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition-colors font-medium text-sm"
        >
            <Trash2 size={16} />
            Удалить блок
        </button>
      </div>
    </div>
  );
};

export default PropertiesPanel;
