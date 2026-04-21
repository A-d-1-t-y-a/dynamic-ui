// Import schema types
import type {
  Component,
  Layout,
  Theme,
  ApiBinding,
  Platform,
} from "../schemas/platform";

// Re-export schema types
export type {
  Component,
  Layout,
  Theme,
  ApiBinding,
  Platform,
} from "../schemas/platform";

// Additional utility types
export interface User {
  id: string;
  email: string;
  name: string;
  role: "admin" | "editor" | "viewer";
  platforms: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface BuilderState {
  selectedComponent: Component | null;
  draggedComponent: Component | null;
  currentPlatform: Platform | null;
  previewMode: boolean;
  showGrid: boolean;
  zoom: number;
}

export interface PreviewState {
  platform: Platform | null;
  viewportSize: "mobile" | "tablet" | "desktop";
  darkMode: boolean;
  isLoading: boolean;
}

export interface PublishState {
  isPublishing: boolean;
  publishedUrl: string | null;
  error: string | null;
}

// Component property types for different component types
export interface ComponentProps {
  heading: {
    text: string;
    level: 1 | 2 | 3 | 4 | 5 | 6;
    className?: string;
  };
  paragraph: {
    text: string;
    className?: string;
  };
  button: {
    text: string;
    variant: "primary" | "secondary" | "ghost" | "destructive";
    size: "sm" | "md" | "lg";
    disabled?: boolean;
    className?: string;
  };
  textfield: {
    placeholder?: string;
    label?: string;
    type?: "text" | "email" | "password" | "number";
    required?: boolean;
    disabled?: boolean;
    className?: string;
  };
  select: {
    placeholder?: string;
    label?: string;
    options: Array<{ value: string; label: string }>;
    required?: boolean;
    disabled?: boolean;
    className?: string;
  };
  image: {
    src: string;
    alt: string;
    width?: number;
    height?: number;
    className?: string;
  };
  card: {
    title?: string;
    description?: string;
    className?: string;
  };
  table: {
    headers: string[];
    data: Record<string, any>[];
    className?: string;
  };
}

// Drag and drop types
export interface DragItem {
  id: string;
  type: Component["type"];
  component?: Component;
}

// API related types
export interface APIResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

// Theme preset types
export interface ThemePreset {
  name: string;
  description?: string;
  theme: Theme;
  preview?: string;
}

// Template types
export interface PlatformTemplate {
  id: string;
  name: string;
  description: string;
  category: string;
  preview: string;
  platform: Omit<Platform, "_id" | "userId" | "createdAt" | "updatedAt">;
}
