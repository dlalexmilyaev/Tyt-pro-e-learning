import React, { useState } from 'react';
import { MindMapNode as NodeType } from '../types';
import { generateLevelColor, getTextColorForBackground } from '../utils/colors';
import { ChevronRight, ChevronDown, PlusCircle, X, ArrowRight } from 'lucide-react';
import { clsx } from 'clsx';
import { createPortal } from 'react-dom';

interface Props {
  node: NodeType;
  level: number;
  baseColor: string;
  autoColor: boolean;
  selectedId: string | null;
  onSelect: (node: NodeType) => void;
  onUpdate: (id: string, updates: Partial<NodeType>) => void;
  onAddChild: (parentId: string) => void;
  isLastChild?: boolean;
}

const MindMapNode: React.FC<Props> = ({
  node,
  level,
  baseColor,
  autoColor,
  selectedId,
  onSelect,
  onUpdate,
  onAddChild,
  isLastChild = false,
}) => {
  const [isImageExpanded, setIsImageExpanded] = useState(false);

  // Determine color
  const bgColor = node.color
    ? node.color
    : autoColor
    ? generateLevelColor(baseColor, level)
    : '#ffffff';
    
  const textColor = getTextColorForBackground(bgColor);
  const isSelected = selectedId === node.id;
  const hasChildren = node.children.length > 0;
  
  // Handlers
  const handleToggleExpand = (e: React.MouseEvent) => {
      e.stopPropagation();
      const newExpandedState = !node.isExpanded;
      
      onUpdate(node.id, { 
          isExpanded: newExpandedState,
          // Toggle description if leaf node, otherwise just expand
          showDescription: !hasChildren ? !node.showDescription : newExpandedState ? true : false
      });
      onSelect(node);
  };

  const closeDescription = (e: React.MouseEvent) => {
      e.stopPropagation();
      onUpdate(node.id, { showDescription: false });
  };

  return (
    <div className="flex flex-row items-center relative">
      
      {/* 
          Connector Line (Left side - entering the node group) 
          We position this absolutely relative to the group, but aligned to the top 
          Because the Node Box is always at the top of the flex-col group.
      */}
      {level > 0 && (
          <div className="absolute -left-8 top-6 w-8 h-[2px] bg-slate-300"></div>
      )}

      {/* Main Node Column: Box + Description */}
      <div className="flex flex-col items-center z-20 relative group node-interactive mr-4">
        
        {/* Node Box Wrapper (Relative for button positioning) */}
        <div className="relative">
            <div
            onClick={handleToggleExpand}
            className={clsx(
                "flex flex-col px-6 py-3 rounded-xl cursor-pointer transition-all duration-200 min-w-[160px] max-w-[300px] text-center select-none relative h-12 justify-center",
                "bg-gradient-to-b from-white/20 to-black/5",
                isSelected ? "ring-4 ring-blue-400/50 scale-105" : "hover:-translate-y-1 hover:shadow-xl",
            )}
            style={{
                backgroundColor: bgColor,
                color: textColor,
                boxShadow: isSelected 
                    ? '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)' 
                    : '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -2px rgba(0, 0, 0, 0.1), 0 4px 0px 0px rgba(0,0,0,0.1)',
                borderBottom: '1px solid rgba(0,0,0,0.1)'
            }}
            >
            <span className="font-bold text-base tracking-tight drop-shadow-sm truncate w-full">{node.title}</span>
            </div>
            
             {/* Quick Add Button */}
            <button 
                onClick={(e) => {
                    e.stopPropagation();
                    onAddChild(node.id);
                    // Ensure expanded when adding child
                    if (!node.isExpanded) onUpdate(node.id, { isExpanded: true });
                }}
                className="absolute -top-3 -right-3 bg-white text-green-600 rounded-full p-1 shadow-lg border border-green-100 opacity-0 group-hover:opacity-100 transition-all hover:scale-110 hover:bg-green-50 z-30"
                title="Добавить дочерний блок"
            >
                <PlusCircle size={20} fill="currentColor" className="text-white" stroke="green" />
            </button>

             {/* Expander Indicator */}
            {hasChildren && (
            <button
                onClick={handleToggleExpand}
                className="absolute -right-3 top-1/2 translate-x-full -translate-y-1/2 w-5 h-5 bg-white border border-slate-300 rounded-full flex items-center justify-center text-slate-500 hover:text-blue-600 hover:border-blue-400 z-30 shadow-sm transition-colors node-interactive"
            >
                {node.isExpanded ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
            </button>
            )}
        </div>


        {/* Description Panel (Static / Relative) - Pushes content */}
        {node.showDescription && (node.description || node.image) && (
             <div 
                className="relative mt-3 w-64 bg-white/95 backdrop-blur text-slate-700 text-sm p-3 rounded-lg shadow-xl border border-slate-200 z-50 animate-in fade-in slide-in-from-top-2 text-left"
             >
                 {/* Arrow pointer for popup pointing up to box */}
                 <div className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-3 h-3 bg-white border-t border-l border-slate-200 rotate-45"></div>
                 
                 <div className="relative z-10 flex flex-col gap-2">
                    <button 
                        onClick={closeDescription}
                        className="absolute -top-1 -right-1 text-slate-400 hover:text-slate-600"
                    >
                        <X size={14} />
                    </button>
                    
                    {/* Image Rendering */}
                    {node.image && (
                        <div className="rounded-md overflow-hidden border border-slate-100 mb-1 cursor-zoom-in" onClick={() => setIsImageExpanded(true)}>
                            <img src={node.image.value} alt="Node attachment" className="w-full h-auto object-cover max-h-48" />
                        </div>
                    )}
                    
                    {node.description && <p className="whitespace-pre-wrap">{node.description}</p>}
                 </div>
             </div>
        )}
      </div>

      {/* Lightbox for Image */}
      {isImageExpanded && node.image && createPortal(
          <div 
            className="fixed inset-0 z-[100] bg-black/80 flex items-center justify-center p-4 cursor-zoom-out animate-in fade-in duration-200"
            onClick={() => setIsImageExpanded(false)}
          >
              <img 
                src={node.image.value} 
                className="max-w-full max-h-full rounded-lg shadow-2xl scale-100 transition-transform" 
                alt="Full size" 
              />
          </div>,
          document.body
      )}

      {/* Children Recursion */}
      {hasChildren && node.isExpanded && (
        <div className="flex flex-col ml-12 relative self-start pt-1">
          {/* Vertical Line Container */}
           <div className="absolute top-6 bottom-6 left-0 w-[2px] bg-slate-300/0"></div>

          {node.children.map((child, index) => {
              const isFirst = index === 0;
              const isLast = index === node.children.length - 1;
              const singleChild = node.children.length === 1;

              return (
                <div key={child.id} className="relative flex flex-row items-start pl-8 pb-4">
                    {/* Tree Connector Lines using CSS */}
                    
                    {/* Horizontal line from parent direction */}
                    {/* Aligns with the top of the child node (approx 24px down which is center of 48px box) */}
                    <div className="absolute left-0 top-6 w-8 h-[2px] bg-slate-300"></div>
                    
                    {/* Vertical Line Segment */}
                    {/* 
                        The Parent connects from the left.
                        The vertical line runs along the left edge of this container.
                        We need to connect from Parent's exit (handled by parent logic? No, parent draws horizontal to here)
                        Actually, the vertical spine is here.
                    */}
                    {!singleChild && (
                        <div 
                            className={clsx(
                                "absolute w-[2px] bg-slate-300 left-0",
                                // If first child, line goes from center (top-6) downwards
                                isFirst ? "top-6 h-[calc(100%-24px)] rounded-tl-lg" : "",
                                // If last child, line goes from top to center (top-6)
                                isLast ? "top-0 h-6 rounded-bl-lg" : "",
                                // Middle child, full height
                                !isFirst && !isLast ? "top-0 h-full" : ""
                            )}
                        ></div>
                    )}
                    
                    {/* Fix for weird gaps if parent is tall: 
                        We need a line connecting the PARENT to this vertical spine.
                        The parent draws a horizontal line to the right. 
                        We assume that line meets our vertical spine.
                    */}

                    {/* Arrow head */}
                    <ArrowRight size={12} className="absolute left-6 top-6 -translate-y-1/2 text-slate-300 -ml-[5px]" />

                    <MindMapNode
                        node={child}
                        level={level + 1}
                        baseColor={baseColor}
                        autoColor={autoColor}
                        selectedId={selectedId}
                        onSelect={onSelect}
                        onUpdate={onUpdate}
                        onAddChild={onAddChild}
                        isLastChild={isLast}
                    />
                </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MindMapNode;