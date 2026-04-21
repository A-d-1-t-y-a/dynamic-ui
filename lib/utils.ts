import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Component type utilities
export const getComponentDisplayName = (type: string): string => {
  const displayNames: Record<string, string> = {
    heading: "Heading",
    paragraph: "Paragraph",
    image: "Image",
    video: "Video",
    avatar: "Avatar",
    navbar: "Navigation Bar",
    breadcrumb: "Breadcrumb",
    menu: "Menu",
    textfield: "Text Field",
    select: "Select",
    checkbox: "Checkbox",
    radio: "Radio Group",
    toggle: "Toggle",
    card: "Card",
    table: "Table",
    badge: "Badge",
    accordion: "Accordion",
    button: "Button",
    icon: "Icon",
    modal: "Modal",
    drawer: "Drawer",
    tooltip: "Tooltip",
    grid: "Grid Container",
    flex: "Flex Container",
    stack: "Stack Container",
  };
  return displayNames[type] || type;
};

export const getComponentIcon = (type: string): string => {
  const icons: Record<string, string> = {
    heading: "Type",
    paragraph: "AlignLeft",
    image: "Image",
    video: "Video",
    avatar: "User",
    navbar: "Navigation",
    breadcrumb: "ChevronRight",
    menu: "Menu",
    textfield: "Type",
    select: "ChevronDown",
    checkbox: "CheckSquare",
    radio: "Circle",
    toggle: "ToggleLeft",
    card: "Square",
    table: "Table",
    badge: "Tag",
    accordion: "ChevronDown",
    button: "MousePointer",
    icon: "Star",
    modal: "Square",
    drawer: "SidebarOpen",
    tooltip: "HelpCircle",
    grid: "Grid3x3",
    flex: "AlignHorizontalSpaceAround",
    stack: "AlignVerticalSpaceAround",
  };
  return icons[type] || "Square";
};

// Theme utilities
export const getThemeColors = (themeName: string) => {
  const themes: Record<string, any> = {
    default: {
      primary: "#3b82f6",
      secondary: "#64748b",
      accent: "#8b5cf6",
      background: "#ffffff",
      foreground: "#0f172a",
      muted: "#f1f5f9",
      border: "#e2e8f0",
    },
    dark: {
      primary: "#3b82f6",
      secondary: "#64748b",
      accent: "#8b5cf6",
      background: "#0f172a",
      foreground: "#f8fafc",
      muted: "#1e293b",
      border: "#334155",
    },
    emerald: {
      primary: "#10b981",
      secondary: "#64748b",
      accent: "#8b5cf6",
      background: "#ffffff",
      foreground: "#0f172a",
      muted: "#f0fdf4",
      border: "#d1fae5",
    },
    rose: {
      primary: "#f43f5e",
      secondary: "#64748b",
      accent: "#8b5cf6",
      background: "#ffffff",
      foreground: "#0f172a",
      muted: "#fdf2f8",
      border: "#fce7f3",
    },
  };
  return themes[themeName] || themes.default;
};

// API utilities
export const validateApiEndpoint = (endpoint: string): boolean => {
  try {
    new URL(endpoint);
    return true;
  } catch {
    return false;
  }
};

export const formatApiMethod = (method: string): string => {
  return method.toUpperCase();
};

// Component validation
export const validateComponentProps = (
  type: string,
  props: Record<string, any>
): boolean => {
  switch (type) {
    case "heading":
      return typeof props.text === "string" && props.text.length > 0;
    case "button":
      return typeof props.text === "string" && props.text.length > 0;
    case "image":
      return typeof props.src === "string" && props.src.length > 0;
    default:
      return true;
  }
};
