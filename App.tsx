import React, { useState, useCallback, useRef, useEffect } from 'react';
import { MindMapNode, MindMapData, AppConfig } from './types';
import MindMapNodeComponent from './components/MindMapNode';
import PropertiesPanel from './components/PropertiesPanel';
import Toolbar from './components/Toolbar';
import { generateSingleFileHTML } from './utils/exporter';
import { Brain } from 'lucide-react';

// ID Generator
const generateId = () => Math.random().toString(36).substr(2, 9);

const INITIAL_DATA: MindMapData = {
  roots: [
    {
      id: 'root-1',
      title: 'Центральная тема',
      description: 'Основная идея начинается здесь.',
      children: [
          {
              id: 'node-1',
              title: 'Идея 1',
              description: 'Под-идея первого уровня.',
              children: [
                {
                    id: 'node-1-1',
                    title: 'Деталь 1',
                    description: '',
                    children: [],
                    isExpanded: false
                }
              ],
              isExpanded: false // Initially collapsed
          },
          {
              id: 'node-2',
              title: 'Идея 2',
              description: 'Еще одна мысль.',
              children: [],
              isExpanded: false // Initially collapsed
          }
      ],
      isExpanded: false, // Initially collapsed (only see root)
      showDescription: false,
    }
  ],
  config: {
    baseColor: '#3b82f6', // Blue default
    autoColor: true,
    layout: 'vertical',
  },
};

export default function App() {
  const [data, setData] = useState<MindMapData>(INITIAL_DATA);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  
  // State for Pan and Zoom
  const [transform, setTransform] = useState({ x: 0, y: 0, scale: 1 });
  const [isDragging, setIsDragging] = useState(false);
  const [lastMousePosition, setLastMousePosition] = useState({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);

  // Helper to find node in specific tree
  const findNodeInTree = (root: MindMapNode, id: string): MindMapNode | null => {
      if (root.id === id) return root;
      for (const child of root.children) {
          const found = findNodeInTree(child, id);
          if (found) return found;
      }
      return null;
  };

  // Helper to find node anywhere
  const findNode = useCallback((id: string): MindMapNode | null => {
    for (const root of data.roots) {
        const found = findNodeInTree(root, id);
        if (found) return found;
    }
    return null;
  }, [data.roots]);

  const getSelectedNode = () => selectedNodeId ? findNode(selectedNodeId) : null;

  // --- NODE ACTIONS ---

  const handleSelectNode = (node: MindMapNode) => {
    setSelectedNodeId(node.id);
  };

  const updateNode = (id: string, updates: Partial<MindMapNode>) => {
    const newRoots = JSON.parse(JSON.stringify(data.roots));
    // Find which tree contains the node
    for (const root of newRoots) {
        const target = findNodeInTree(root, id);
        if (target) {
            Object.assign(target, updates);
            break;
        }
    }
    setData({ ...data, roots: newRoots });
  };

  const deleteNode = (id: string) => {
    let newRoots = JSON.parse(JSON.stringify(data.roots)) as MindMapNode[];
    
    // Check if it's a root node
    const rootIndex = newRoots.findIndex(r => r.id === id);
    if (rootIndex !== -1) {
        if (newRoots.length <= 1) {
            alert("Нельзя удалить единственную корневую тему.");
            return;
        }
        newRoots.splice(rootIndex, 1);
        setData({ ...data, roots: newRoots });
        setSelectedNodeId(null);
        return;
    }

    // Recursive delete for children
    const recursiveDelete = (parent: MindMapNode): boolean => {
      const idx = parent.children.findIndex(c => c.id === id);
      if (idx !== -1) {
        parent.children.splice(idx, 1);
        return true;
      }
      for (const child of parent.children) {
        if (recursiveDelete(child)) return true;
      }
      return false;
    };

    for (const root of newRoots) {
        if (recursiveDelete(root)) break;
    }

    setData({ ...data, roots: newRoots });
    setSelectedNodeId(null);
  };

  const addChild = (parentId: string) => {
    const newRoots = JSON.parse(JSON.stringify(data.roots));
    let parentFound = false;

    for (const root of newRoots) {
        const parent = findNodeInTree(root, parentId);
        if (parent) {
            const newNode: MindMapNode = {
                id: generateId(),
                title: 'Новый блок',
                description: '',
                children: [],
                isExpanded: false,
                showDescription: false,
            };
            parent.children.push(newNode);
            parent.isExpanded = true; // Ensure parent expands
            parentFound = true;
            setTimeout(() => setSelectedNodeId(newNode.id), 50);
            break;
        }
    }
    
    if (parentFound) {
        setData({ ...data, roots: newRoots });
    }
  };

  const handleConfigChange = (updates: Partial<AppConfig>) => {
    setData({ ...data, config: { ...data.config, ...updates } });
  };

  // --- PAN & ZOOM LOGIC ---
  const handleWheel = (e: React.WheelEvent) => {
    if (e.ctrlKey || e.metaKey) return;
    const zoomSensitivity = 0.001;
    const delta = -e.deltaY * zoomSensitivity;
    const newScale = Math.min(Math.max(0.2, transform.scale + delta), 3);
    setTransform(prev => ({ ...prev, scale: newScale }));
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest('.node-interactive')) return;
    setIsDragging(true);
    setLastMousePosition({ x: e.clientX, y: e.clientY });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    const deltaX = e.clientX - lastMousePosition.x;
    const deltaY = e.clientY - lastMousePosition.y;
    setTransform(prev => ({ ...prev, x: prev.x + deltaX, y: prev.y + deltaY }));
    setLastMousePosition({ x: e.clientX, y: e.clientY });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  // Touch Support
  const lastTouchRef = useRef<{x: number, y: number, dist: number} | null>(null);

  const handleTouchStart = (e: React.TouchEvent) => {
      if ((e.target as HTMLElement).closest('.node-interactive')) return;
      if (e.touches.length === 1) {
          lastTouchRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY, dist: 0 };
          setIsDragging(true);
      } else if (e.touches.length === 2) {
          const dist = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
          lastTouchRef.current = { x: 0, y: 0, dist };
          setIsDragging(true);
      }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
      if (!isDragging || !lastTouchRef.current) return;
      if (e.touches.length === 1) {
          const deltaX = e.touches[0].clientX - lastTouchRef.current.x;
          const deltaY = e.touches[0].clientY - lastTouchRef.current.y;
          setTransform(prev => ({ ...prev, x: prev.x + deltaX, y: prev.y + deltaY }));
          lastTouchRef.current = { ...lastTouchRef.current, x: e.touches[0].clientX, y: e.touches[0].clientY };
      } else if (e.touches.length === 2) {
          const dist = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
          const deltaDist = dist - lastTouchRef.current.dist;
          const zoomSensitivity = 0.005;
          const newScale = Math.min(Math.max(0.2, transform.scale + (deltaDist * zoomSensitivity)), 3);
          setTransform(prev => ({ ...prev, scale: newScale }));
          lastTouchRef.current = { ...lastTouchRef.current, dist };
      }
  };

  const handleTouchEnd = () => {
      setIsDragging(false);
      lastTouchRef.current = null;
  };

  const zoomIn = () => setTransform(prev => ({ ...prev, scale: Math.min(prev.scale + 0.2, 3) }));
  const zoomOut = () => setTransform(prev => ({ ...prev, scale: Math.max(prev.scale - 0.2, 0.2) }));
  const resetView = () => setTransform({ x: 0, y: 0, scale: 1 });


  // --- EXPORT / IMPORT ---

  const handleExportHTML = () => {
    const htmlContent = generateSingleFileHTML(data);
    const blob = new Blob([htmlContent], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `mindmap-${data.roots[0].title.replace(/\s+/g, '-').toLowerCase()}.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleExportJSON = () => {
    const jsonContent = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonContent], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `mindmap-data-${Date.now()}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleImportJSON = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
        try {
            const content = e.target?.result as string;
            const parsed = JSON.parse(content);
            
            // Migration logic for old single-root format
            if (parsed.root && !parsed.roots) {
                parsed.roots = [parsed.root];
                delete parsed.root;
            }

            if (parsed.roots && parsed.config) {
                setData(parsed);
                resetView();
            } else {
                alert('Неверный формат JSON файла');
            }
        } catch (err) {
            alert('Ошибка при чтении файла');
        }
    };
    reader.readAsText(file);
  };

  return (
    <div className="h-screen w-screen bg-dots overflow-hidden flex flex-col relative text-slate-800">
      
      {/* Branding */}
      <div className="absolute top-4 left-4 flex items-center gap-2 z-50 pointer-events-none select-none">
          <div className="bg-blue-600 p-2 rounded-lg shadow-lg">
              <Brain className="text-white" size={24} />
          </div>
          <h1 className="font-bold text-slate-700 text-lg bg-white/80 backdrop-blur px-3 py-1 rounded-lg shadow-sm border border-slate-200 hidden sm:block">
              Тут про e-learning MindMap Builder
          </h1>
      </div>

      {/* Toolbar */}
      <Toolbar 
        config={data.config} 
        onConfigChange={handleConfigChange} 
        onExportHTML={handleExportHTML}
        onExportJSON={handleExportJSON}
        onImportJSON={handleImportJSON}
        onZoomIn={zoomIn}
        onZoomOut={zoomOut}
        onResetView={resetView}
      />

      {/* Main Canvas */}
      <div 
        ref={containerRef}
        className={`flex-1 overflow-hidden w-full h-full relative cursor-${isDragging ? 'grabbing' : 'grab'}`}
        onWheel={handleWheel}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onClick={() => setSelectedNodeId(null)}
      >
        <div 
            style={{ 
                transform: `translate(${transform.x}px, ${transform.y}px) scale(${transform.scale})`,
                transformOrigin: 'center center',
                transition: isDragging ? 'none' : 'transform 0.1s ease-out'
            }}
            className="w-full h-full flex items-center justify-center p-20 pt-32 min-h-screen min-w-screen"
        >
            {/* 
               Roots Container 
               REQ: Vertical stack
            */}
            <div className="flex flex-col gap-12 items-center">
                {data.roots.map((root, index) => (
                    <MindMapNodeComponent 
                    key={root.id}
                    node={root} 
                    level={0}
                    baseColor={data.config.baseColor}
                    autoColor={data.config.autoColor}
                    selectedId={selectedNodeId}
                    onSelect={handleSelectNode}
                    onUpdate={updateNode}
                    onAddChild={addChild}
                    />
                ))}
            </div>
           
        </div>
      </div>

      {/* Properties Sidebar (Edit Node) */}
      <PropertiesPanel 
        node={getSelectedNode()} 
        onUpdate={updateNode} 
        onDelete={deleteNode}
        onClose={() => setSelectedNodeId(null)}
      />
      
      <div className="absolute bottom-4 left-4 text-xs text-slate-400 pointer-events-none select-none">
        Масштаб: {Math.round(transform.scale * 100)}%
      </div>

    </div>
  );
}