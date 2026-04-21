"use client";

import { useState } from "react";
import {
  Type,
  AlignLeft,
  Image,
  Video,
  User,
  Navigation,
  ChevronRight,
  Menu,
  CheckSquare,
  Circle,
  ToggleLeft,
  Square,
  Table,
  Tag,
  ChevronDown,
  MousePointer,
  Star,
  SidebarOpen,
  HelpCircle,
  Grid3x3,
  AlignHorizontalSpaceAround,
  AlignVerticalSpaceAround,
  Search,
} from "lucide-react";
import { usePlatformStore } from "../../store/platform-store";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { ScrollArea } from "../../components/ui/scroll-area";
import { Badge } from "../../components/ui/badge";
import { Separator } from "../../components/ui/separator";
import { Component } from "../../types";
import { getComponentDisplayName, getComponentIcon } from "../../lib/utils";
import { useDraggable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";

interface ComponentItem {
  type: Component["type"];
  label: string;
  icon: string;
  category: "layout" | "content" | "form" | "navigation" | "display";
  description: string;
}

const componentItems: ComponentItem[] = [
  // Layout Components
  {
    type: "grid",
    label: "Grid Container",
    icon: "Grid3x3",
    category: "layout",
    description: "Responsive grid layout",
  },
  {
    type: "flex",
    label: "Flex Container",
    icon: "AlignHorizontalSpaceAround",
    category: "layout",
    description: "Flexible box layout",
  },
  {
    type: "stack",
    label: "Stack Container",
    icon: "AlignVerticalSpaceAround",
    category: "layout",
    description: "Vertical stack layout",
  },

  // Content Components
  {
    type: "heading",
    label: "Heading",
    icon: "Type",
    category: "content",
    description: "Text heading (H1-H6)",
  },
  {
    type: "paragraph",
    label: "Paragraph",
    icon: "AlignLeft",
    category: "content",
    description: "Text paragraph",
  },
  {
    type: "image",
    label: "Image",
    icon: "Image",
    category: "content",
    description: "Image display",
  },
  {
    type: "video",
    label: "Video",
    icon: "Video",
    category: "content",
    description: "Video player",
  },
  {
    type: "avatar",
    label: "Avatar",
    icon: "User",
    category: "content",
    description: "User avatar",
  },

  // Form Components
  {
    type: "textfield",
    label: "Text Field",
    icon: "Type",
    category: "form",
    description: "Text input field",
  },
  {
    type: "select",
    label: "Select",
    icon: "ChevronDown",
    category: "form",
    description: "Dropdown select",
  },
  {
    type: "checkbox",
    label: "Checkbox",
    icon: "CheckSquare",
    category: "form",
    description: "Checkbox input",
  },
  {
    type: "radio",
    label: "Radio Group",
    icon: "Circle",
    category: "form",
    description: "Radio button group",
  },
  {
    type: "toggle",
    label: "Toggle",
    icon: "ToggleLeft",
    category: "form",
    description: "Toggle switch",
  },
  {
    type: "button",
    label: "Button",
    icon: "MousePointer",
    category: "form",
    description: "Action button",
  },

  // Navigation Components
  {
    type: "navbar",
    label: "Navigation Bar",
    icon: "Navigation",
    category: "navigation",
    description: "Top navigation bar",
  },
  {
    type: "breadcrumb",
    label: "Breadcrumb",
    icon: "ChevronRight",
    category: "navigation",
    description: "Breadcrumb navigation",
  },
  {
    type: "menu",
    label: "Menu",
    icon: "Menu",
    category: "navigation",
    description: "Navigation menu",
  },

  // Display Components
  {
    type: "card",
    label: "Card",
    icon: "Square",
    category: "display",
    description: "Content card",
  },
  {
    type: "table",
    label: "Table",
    icon: "Table",
    category: "display",
    description: "Data table",
  },
  {
    type: "badge",
    label: "Badge",
    icon: "Tag",
    category: "display",
    description: "Status badge",
  },
  {
    type: "accordion",
    label: "Accordion",
    icon: "ChevronDown",
    category: "display",
    description: "Collapsible content",
  },
  {
    type: "modal",
    label: "Modal",
    icon: "Square",
    category: "display",
    description: "Modal dialog",
  },
  {
    type: "drawer",
    label: "Drawer",
    icon: "SidebarOpen",
    category: "display",
    description: "Side drawer",
  },
  {
    type: "tooltip",
    label: "Tooltip",
    icon: "HelpCircle",
    category: "display",
    description: "Hover tooltip",
  },
  {
    type: "icon",
    label: "Icon",
    icon: "Star",
    category: "display",
    description: "Icon display",
  },
];

const categoryColors = {
  layout: "bg-primary/10 text-primary",
  content: "bg-secondary/10 text-secondary-foreground",
  form: "bg-accent/10 text-accent-foreground",
  navigation: "bg-muted/30 text-muted-foreground",
  display: "bg-card text-card-foreground",
};

function DraggableComponentItem({ component }: { component: ComponentItem }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } =
    useDraggable({
      id: `palette-${component.type}`,
      data: {
        type: "palette-item",
        componentType: component.type,
      },
    });

  const style = {
    transform: CSS.Translate.toString(transform),
    opacity: isDragging ? 0.5 : 1,
  };

  const renderIcon = (iconName: string) => {
    const iconMap: Record<string, any> = {
      Type,
      AlignLeft,
      Image,
      Video,
      User,
      Navigation,
      ChevronRight,
      Menu,
      CheckSquare,
      Circle,
      ToggleLeft,
      Square,
      Table,
      Tag,
      ChevronDown,
      MousePointer,
      Star,
      SidebarOpen,
      HelpCircle,
      Grid3x3,
      AlignHorizontalSpaceAround,
      AlignVerticalSpaceAround,
    };

    const IconComponent = iconMap[iconName] || Square;
    return <IconComponent className="w-4 h-4" />;
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      className="group relative p-3 border border-border rounded-lg hover:border-primary hover:shadow-sm cursor-grab active:cursor-grabbing transition-all"
    >
      <div className="flex items-start space-x-3">
        <div className={`p-2 rounded-md ${categoryColors[component.category]}`}>
          {renderIcon(component.icon)}
        </div>
        <div className="flex-1 min-w-0">
          <h5 className="text-sm font-medium text-foreground group-hover:text-primary">
            {component.label}
          </h5>
          <p className="text-xs text-muted-foreground mt-1">
            {component.description}
          </p>
        </div>
      </div>

      {/* Drag indicator */}
      <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
        <div className="w-6 h-6 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-xs">
          ⋮⋮
        </div>
      </div>
    </div>
  );
}

export function ComponentPalette() {
  const { actions } = usePlatformStore();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  const categories = [
    "all",
    "layout",
    "content",
    "form",
    "navigation",
    "display",
  ];

  const filteredComponents = componentItems.filter((component) => {
    const matchesSearch =
      component.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
      component.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory =
      selectedCategory === "all" || component.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const getDefaultProps = (type: Component["type"]): Record<string, any> => {
    switch (type) {
      case "heading":
        return { text: "Heading Text", level: 1 };
      case "paragraph":
        return {
          text: "Lorem ipsum dolor sit amet, consectetur adipiscing elit.",
        };
      case "button":
        return { text: "Button", variant: "primary", size: "md" };
      case "textfield":
        return { placeholder: "Enter text...", label: "Text Field" };
      case "image":
        return {
          src: "https://via.placeholder.com/300x200",
          alt: "Placeholder Image",
        };
      case "card":
        return {
          title: "Card Title",
          description: "Card description goes here.",
        };
      default:
        return {};
    }
  };

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-border flex-shrink-0">
        <h3 className="text-lg font-semibold mb-3">Components</h3>

        {/* Search */}
        <div className="relative mb-3">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
          <Input
            placeholder="Search components..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>

        {/* Category Filter */}
        <div className="flex flex-wrap gap-1">
          {categories.map((category) => (
            <Button
              key={category}
              variant={selectedCategory === category ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedCategory(category)}
              className="text-xs"
            >
              {category.charAt(0).toUpperCase() + category.slice(1)}
            </Button>
          ))}
        </div>
      </div>

      {/* Component List */}
      <ScrollArea className="flex-1 h-0">
        <div className="p-4 space-y-4">
          {categories
            .filter((cat) => cat !== "all")
            .map((category) => {
              const categoryComponents = filteredComponents.filter(
                (comp) => comp.category === category
              );

              if (categoryComponents.length === 0) return null;

              return (
                <div key={category}>
                  <div className="flex items-center space-x-2 mb-2">
                    <h4 className="text-sm font-medium text-foreground capitalize">
                      {category}
                    </h4>
                    <Badge variant="secondary" className="text-xs">
                      {categoryComponents.length}
                    </Badge>
                  </div>

                  <div className="grid grid-cols-1 gap-2">
                    {categoryComponents.map((component) => (
                      <DraggableComponentItem
                        key={component.type}
                        component={component}
                      />
                    ))}
                  </div>

                  {category !== "display" && <Separator className="mt-4" />}
                </div>
              );
            })}

          {filteredComponents.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              <Search className="w-8 h-8 mx-auto mb-2 text-muted" />
              <p className="text-sm">No components found</p>
              <p className="text-xs text-muted-foreground">
                Try adjusting your search or category filter
              </p>
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}
