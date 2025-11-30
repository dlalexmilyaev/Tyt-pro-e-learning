
export interface MindMapNode {
  id: string;
  title: string;
  description: string;
  children: MindMapNode[];
  isExpanded: boolean;
  color?: string; // Hex code override
  showDescription?: boolean; // UI state for popup
  image?: {
    type: 'url' | 'base64';
    value: string;
  };
}

export interface AppConfig {
  baseColor: string;
  autoColor: boolean;
  layout: 'horizontal' | 'vertical';
}

export interface MindMapData {
  roots: MindMapNode[];
  config: AppConfig;
}
