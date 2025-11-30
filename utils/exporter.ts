import { MindMapData } from "../types";
import { generateLevelColor, getTextColorForBackground } from "./colors";

/**
 * This function generates a complete, standalone HTML string.
 */
export const generateSingleFileHTML = (data: MindMapData): string => {
  const jsonString = JSON.stringify(data);

  return `<!DOCTYPE html>
<html lang="ru">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Карта Мыслей - Экспорт</title>
    <style>
        body {
            margin: 0;
            padding: 0;
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
            background-color: #f8fafc;
            /* Dot pattern */
            background-image: radial-gradient(#cbd5e1 1.5px, transparent 1.5px);
            background-size: 24px 24px;
            color: #334155;
            height: 100vh;
            width: 100vw;
            overflow: hidden;
            display: flex;
        }

        #mindmap-container {
            flex: 1;
            overflow: auto;
            padding: 0;
            display: flex;
            align-items: center;
            justify-content: center;
            flex-direction: column;
            cursor: grab;
            position: relative;
        }
        
        #mindmap-container:active {
            cursor: grabbing;
        }

        #canvas {
            transform-origin: center center;
            transition: transform 0.1s ease-out;
            padding: 100px;
            display: flex;
            flex-direction: column; /* Vertical roots */
            gap: 50px;
            justify-content: center;
            align-items: center;
        }

        /* Mind Map Nodes Structure */
        .node-wrapper {
            display: flex;
            flex-direction: row; 
            align-items: flex-start;
            position: relative;
            padding-bottom: 16px;
        }
        
        .children-container {
            display: flex;
            flex-direction: column;
            position: relative;
            margin-left: 48px; /* Space for connectors */
            padding-top: 4px; /* Align slightly */
        }
        
        /* Connector Lines (CSS based) */
        
        .child-wrapper-outer {
            position: relative;
            padding-left: 32px; /* Space for horizontal connector */
            padding-bottom: 16px;
        }
        
        /* Horizontal connector from vertical line to child */
        .connector-h {
            position: absolute;
            left: 0;
            top: 24px; /* Center of 48px box */
            width: 32px;
            height: 2px;
            background-color: #cbd5e1;
        }

        /* Arrow head */
        .connector-arrow {
            position: absolute;
            right: -1px;
            top: 0;
            margin-top: -3px; /* Center on 2px line */
            width: 0; 
            height: 0; 
            border-top: 4px solid transparent;
            border-bottom: 4px solid transparent;
            border-left: 6px solid #cbd5e1;
        }
        
        /* Parent outgoing line (Left side of node) */
        .incoming-line {
            position: absolute;
            left: -32px;
            top: 24px;
            width: 32px;
            height: 2px;
            background-color: #cbd5e1;
        }

        /* Rounded corners for tree structure */
        .corner-top {
            position: absolute;
            left: 0;
            top: 24px; /* Start from center of first child */
            height: calc(100% - 24px); /* Go down */
            width: 2px;
            background: #cbd5e1;
            border-top-left-radius: 8px;
        }
        
        .corner-bottom {
             position: absolute;
            left: 0;
            top: 0;
            height: 24px; /* Stop at center of last child */
            width: 2px;
            background: #cbd5e1;
            border-bottom-left-radius: 8px;
        }
        
        .line-full {
             position: absolute;
            left: 0;
            top: 0;
            height: 100%;
            width: 2px;
            background: #cbd5e1;
        }

        /* Node Column (Box + Desc) */
        .node-column {
            display: flex;
            flex-direction: column;
            align-items: center;
            margin-right: 16px;
            position: relative;
            z-index: 20;
        }

        /* Node Box Styles */
        .node-box {
            padding: 0 24px;
            height: 48px;
            display: flex;
            align-items: center;
            justify-content: center;
            border-radius: 12px;
            cursor: pointer;
            box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 4px 0px 0px rgba(0,0,0,0.1);
            transition: all 0.2s;
            font-weight: 700;
            min-width: 140px;
            max-width: 300px;
            text-align: center;
            position: relative;
            z-index: 10;
            border-bottom: 1px solid rgba(0,0,0,0.1);
            background-image: linear-gradient(to bottom, rgba(255,255,255,0.1), rgba(0,0,0,0.05));
        }

        .node-box:hover {
            transform: translateY(-2px);
            box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
        }
        
        /* Relative Description Panel */
        .desc-panel {
            position: relative;
            margin-top: 12px;
            width: 250px;
            background: rgba(255, 255, 255, 0.95);
            backdrop-filter: blur(4px);
            padding: 12px;
            border-radius: 8px;
            box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1);
            border: 1px solid #e2e8f0;
            font-size: 14px;
            font-weight: 400;
            text-align: left;
            display: none;
            color: #334155;
            animation: fadeIn 0.2s ease-out;
        }
        
        .desc-panel.active {
            display: block;
        }

        .desc-panel img {
            width: 100%;
            height: auto;
            border-radius: 4px;
            border: 1px solid #f1f5f9;
            margin-bottom: 8px;
            cursor: zoom-in;
        }
        
        .desc-arrow {
            position: absolute;
            top: -6px;
            left: 50%;
            margin-left: -6px;
            width: 12px;
            height: 12px;
            background: white;
            border-top: 1px solid #e2e8f0;
            border-left: 1px solid #e2e8f0;
            transform: rotate(45deg);
        }
        
        .close-desc {
            position: absolute;
            top: 4px;
            right: 4px;
            width: 20px;
            height: 20px;
            display: flex;
            align-items: center;
            justify-content: center;
            cursor: pointer;
            color: #94a3b8;
            border-radius: 50%;
        }
        .close-desc:hover { background: #f1f5f9; color: #64748b; }
        
        @keyframes fadeIn {
            from { opacity: 0; transform: translateY(-10px); }
            to { opacity: 1; transform: translateY(0); }
        }

        .toggle-btn {
            width: 20px;
            height: 20px;
            border-radius: 50%;
            background: white;
            border: 1px solid #cbd5e1;
            color: #64748b;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 10px;
            position: absolute;
            right: -25px; /* Position next to node */
            top: 50%;
            transform: translateY(-50%);
            cursor: pointer;
            z-index: 20;
            box-shadow: 0 1px 2px rgba(0,0,0,0.1);
        }

        .toggle-btn:hover {
            background: #f1f5f9;
            color: #3b82f6;
            border-color: #3b82f6;
        }

        .hidden {
            display: none !important;
        }
        
        /* Zoom Controls */
        #controls {
            position: fixed;
            bottom: 20px;
            right: 20px;
            background: white;
            padding: 5px;
            border-radius: 8px;
            box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1);
            display: flex;
            gap: 5px;
            z-index: 100;
        }
        
        .ctrl-btn {
            width: 30px;
            height: 30px;
            border: 1px solid #e2e8f0;
            background: white;
            border-radius: 4px;
            cursor: pointer;
            font-weight: bold;
            color: #475569;
        }
        .ctrl-btn:hover { background: #f8fafc; }

        /* Lightbox */
        #lightbox {
            position: fixed;
            top: 0; left: 0; width: 100%; height: 100%;
            background: rgba(0,0,0,0.85);
            z-index: 1000;
            display: none;
            align-items: center;
            justify-content: center;
            cursor: zoom-out;
            opacity: 0;
            transition: opacity 0.2s ease;
        }
        #lightbox.visible {
            opacity: 1;
        }
        #lightbox img {
            max-width: 90%;
            max-height: 90%;
            border-radius: 8px;
            box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.3);
        }

    </style>
</head>
<body>

<div id="mindmap-container">
    <div id="canvas">
        <!-- Map Rendered Here -->
    </div>
</div>

<div id="controls">
    <button class="ctrl-btn" onclick="zoomIn()">+</button>
    <button class="ctrl-btn" onclick="resetZoom()">R</button>
    <button class="ctrl-btn" onclick="zoomOut()">-</button>
</div>

<div id="lightbox" onclick="closeLightbox()">
    <img id="lightbox-img" src="" alt="Zoom">
</div>

<script>
    // Embedded Data
    const mindMapData = ${jsonString};

    // --- Color Logic ---
    function hexToHSL(H){let r=0,g=0,b=0;if(4==H.length){r="0x"+H[1]+H[1];g="0x"+H[2]+H[2];b="0x"+H[3]+H[3]}else if(7==H.length){r="0x"+H[1]+H[2];g="0x"+H[3]+H[4];b="0x"+H[5]+H[6]}r/=255,g/=255,b/=255;let c=Math.min(r,g,b),d=Math.max(r,g,b),e=d-c,h=0,s=0,l=(d+c)/2;return 0==e?h=0:d==r?h=(g-b)/e%6:d==g?h=(b-r)/e+2:h=(r-g)/e+4,h=Math.round(60*h),h<0&&(h+=360),l=(d+c)/2,s=0==e?0:e/(1-Math.abs(2*l-1)),s=+(100*s).toFixed(1),l=+(100*l).toFixed(1),{h:h,s:s,l:l}}
    function hslToHex(h,s,l){l/=100;const a=s*Math.min(l,1-l)/100;const f=n=>{const k=(n+h/30)%12;const color=l-a*Math.max(Math.min(k-3,9-k,1),-1);return Math.round(255*color).toString(16).padStart(2,"0")};return "#"+f(0)+f(8)+f(4)}
    function generateLevelColor(base, level) {
        if(level === 0) return base;
        const hsl = hexToHSL(base);
        const newL = Math.min(96, hsl.l + (level * 6));
        const newS = Math.max(20, hsl.s - (level * 2));
        return hslToHex(hsl.h, newS, newL);
    }
    function getTextColor(hex) {
        const hsl = hexToHSL(hex);
        return hsl.l > 60 ? '#1e293b' : '#f8fafc';
    }

    const container = document.getElementById('mindmap-container');
    const canvas = document.getElementById('canvas');
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightbox-img');

    // --- Lightbox ---
    function openLightbox(src) {
        lightboxImg.src = src;
        lightbox.style.display = 'flex';
        // force reflow
        void lightbox.offsetWidth;
        lightbox.classList.add('visible');
    }
    
    function closeLightbox() {
        lightbox.classList.remove('visible');
        setTimeout(() => {
            lightbox.style.display = 'none';
        }, 200);
    }

    // --- Interaction Logic ---
    
    function toggleNode(nodeId, btn, childrenDiv, popupDiv, isLeaf) {
        let isExpanded = false;
        
        // Toggle Children
        if (childrenDiv) {
            const isHidden = childrenDiv.classList.contains('hidden');
            if (isHidden) {
                childrenDiv.classList.remove('hidden');
                if(btn) btn.innerText = 'v';
                isExpanded = true;
            } else {
                childrenDiv.classList.add('hidden');
                if(btn) btn.innerText = '>';
            }
        }
        
        // Toggle Popup logic matches React:
        // If leaf -> toggle popup
        // If has children -> expanding opens popup too, collapsing hides children
        if (popupDiv) {
            const isActive = popupDiv.classList.contains('active');
            if (isLeaf) {
                if (isActive) popupDiv.classList.remove('active');
                else popupDiv.classList.add('active');
            } else {
                if (isExpanded) popupDiv.classList.add('active');
                // Optional: Hide popup on collapse? 
                // Usually keeping it open is fine, but for strictness we might want to keep it
            }
        }
    }

    function createNodeElement(node, level, isFirstChild = false, isLastChild = false, hasMultipleChildren = false) {
        const wrapper = document.createElement('div');
        wrapper.className = 'node-wrapper';

        // Color Logic
        let bgColor = node.color;
        if (!bgColor) {
           if (mindMapData.config.autoColor) {
               bgColor = generateLevelColor(mindMapData.config.baseColor, level);
           } else {
               bgColor = '#ffffff'; 
           }
        }
        const textColor = getTextColor(bgColor);

        // --- Connector Logic (Visuals) ---
        if (level > 0) {
            // Line from parent side entering THIS wrapper
            const incoming = document.createElement('div');
            incoming.className = 'incoming-line';
            // Logic for wrapper styling to accommodate line is in CSS
        }

        // Column for Box + Description
        const nodeColumn = document.createElement('div');
        nodeColumn.className = 'node-column';

        // Node Box Wrapper
        const boxWrapper = document.createElement('div');
        boxWrapper.style.position = 'relative';
        
        const box = document.createElement('div');
        box.className = 'node-box';
        box.style.backgroundColor = bgColor;
        box.style.color = textColor;
        
        const titleSpan = document.createElement('span');
        titleSpan.innerText = node.title;
        box.appendChild(titleSpan);

        boxWrapper.appendChild(box);
        nodeColumn.appendChild(boxWrapper);

        // Relative Description Panel
        let popup = null;
        if (node.description || node.image) {
            popup = document.createElement('div');
            popup.className = 'desc-panel';
            
            const arrow = document.createElement('div');
            arrow.className = 'desc-arrow';
            popup.appendChild(arrow);
            
            const close = document.createElement('div');
            close.className = 'close-desc';
            close.innerText = 'x';
            close.onclick = (e) => { e.stopPropagation(); popup.classList.remove('active'); };
            popup.appendChild(close);
            
            // Image Rendering
            if (node.image) {
                const img = document.createElement('img');
                img.src = node.image.value;
                img.onclick = (e) => { e.stopPropagation(); openLightbox(node.image.value); };
                popup.appendChild(img);
            }

            const txt = document.createElement('div');
            txt.innerText = node.description;
            popup.appendChild(txt);
            
            if (node.showDescription) popup.classList.add('active'); 
            
            nodeColumn.appendChild(popup);
        }

        wrapper.appendChild(nodeColumn);

        // Children logic
        const hasChildren = node.children && node.children.length > 0;
        let childrenContainer = null;
        let toggleBtn = null;

        if (hasChildren) {
            toggleBtn = document.createElement('div');
            toggleBtn.className = 'toggle-btn';
            toggleBtn.innerText = node.isExpanded ? 'v' : '>'; 
            boxWrapper.appendChild(toggleBtn); // Attach to box wrapper

            childrenContainer = document.createElement('div');
            childrenContainer.className = 'children-container';
            if (!node.isExpanded) childrenContainer.classList.add('hidden');

            // Logic: Children loop
            node.children.forEach((child, idx) => {
                const childWrapperOuter = document.createElement('div');
                childWrapperOuter.className = 'child-wrapper-outer';

                // Tree Lines (Vertical Spine)
                // If there are multiple children, we need a vertical spine
                if (node.children.length > 1) {
                    const vLine = document.createElement('div');
                    if (idx === 0) vLine.className = 'corner-top';
                    else if (idx === node.children.length - 1) vLine.className = 'corner-bottom';
                    else vLine.className = 'line-full';
                    childWrapperOuter.appendChild(vLine);
                }

                // Horizontal connector from spine to child
                const horizontal = document.createElement('div');
                horizontal.className = 'connector-h';
                childWrapperOuter.appendChild(horizontal);
                
                const arrow = document.createElement('div');
                arrow.className = 'connector-arrow';
                horizontal.appendChild(arrow);

                childWrapperOuter.appendChild(createNodeElement(child, level + 1, idx === 0, idx === node.children.length - 1, node.children.length > 1));
                childrenContainer.appendChild(childWrapperOuter);
            });

            wrapper.appendChild(childrenContainer);
        }

        const toggleAction = (e) => {
            e.stopPropagation();
            toggleNode(node.id, toggleBtn, childrenContainer, popup, !hasChildren);
        };

        if (toggleBtn) toggleBtn.onclick = toggleAction;
        box.onclick = toggleAction; 

        return wrapper;
    }

    // --- Render ---
    // Handle multiple roots
    const roots = mindMapData.roots || [mindMapData.root]; 
    
    roots.forEach(root => {
        const rootNode = createNodeElement(root, 0);
        canvas.appendChild(rootNode);
    });


    // --- Pan & Zoom ---
    let scale = 1;
    let panning = false;
    let startX = 0, startY = 0, x = 0, y = 0;

    function setTransform() {
        canvas.style.transform = "translate(" + x + "px, " + y + "px) scale(" + scale + ")";
    }

    container.onmousedown = function (e) {
        if(e.target.closest('.node-box') || e.target.closest('.toggle-btn') || e.target.closest('.desc-panel') || e.target.closest('#lightbox')) return;
        e.preventDefault();
        startX = e.clientX - x;
        startY = e.clientY - y;
        panning = true;
    }
    container.onmouseup = function (e) { panning = false; }
    container.onmousemove = function (e) {
        e.preventDefault();
        if (!panning) return;
        x = e.clientX - startX;
        y = e.clientY - startY;
        setTransform();
    }
    container.onwheel = function (e) {
        if(e.ctrlKey) return; 
        e.preventDefault();
        var xs = (e.clientX - x) / scale, ys = (e.clientY - y) / scale, delta = -e.deltaY;
        (delta > 0) ? (scale *= 1.1) : (scale /= 1.1);
        x = e.clientX - xs * scale;
        y = e.clientY - ys * scale;
        setTransform();
    }
    
    window.zoomIn = function() { scale *= 1.2; setTransform(); }
    window.zoomOut = function() { scale /= 1.2; setTransform(); }
    window.resetZoom = function() { scale = 1; x = 0; y = 0; setTransform(); }

</script>
</body>
</html>`;
};