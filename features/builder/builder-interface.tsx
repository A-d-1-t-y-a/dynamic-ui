"use client";

import { useState } from "react";
import { usePlatformStore } from "../../store/platform-store";
import { ComponentPalette } from "./component-palette";
import { BuilderCanvas } from "./builder-canvas";
import { PropertyPanel } from "./property-panel";
import { BuilderToolbar } from "./builder-toolbar";
import { LayoutPanel } from "./layout-panel";
import { ThemePanel } from "./theme-panel";
import { cn } from "../../lib/utils";
import {
  DndContext,
  DragEndEvent,
  DragStartEvent,
  DragOverlay,
  closestCenter,
  DragOverEvent,
} from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { Component } from "../../types";

type ActivePanel = "components" | "layout" | "theme" | "properties";

export function BuilderInterface() {
  const { currentPlatform, selectedComponent, previewMode, actions } =
    usePlatformStore();
  const [activePanel, setActivePanel] = useState<ActivePanel>("components");

  // Drag and drop state
  const [activeId, setActiveId] = useState<string | null>(null);
  const [draggedComponent, setDraggedComponent] = useState<Component | null>(
    null
  );

  if (!currentPlatform) return null;

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event;
    setActiveId(active.id as string);

    // Check if it's a new component from palette or existing component
    if (active.data.current?.type === "palette-item") {
      setDraggedComponent({
        id: "temp",
        type: active.data.current.componentType,
        position: { x: 0, y: 0 },
        props: getDefaultProps(active.data.current.componentType),
      });
    } else {
      // Find existing component
      const component = findComponentById(
        currentPlatform.layout.body.components,
        active.id as string
      );
      setDraggedComponent(component);
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (!over) {
      setActiveId(null);
      setDraggedComponent(null);
      return;
    }

    const dropData = over.data.current;
    const activeData = active.data.current;

    // Handle dropping new component from palette
    if (activeData?.type === "palette-item") {
      const dropZone = dropData?.dropZone || "body";

      // Calculate position relative to canvas
      const canvasRect = document
        .getElementById("builder-canvas")
        ?.getBoundingClientRect();
      const position = canvasRect
        ? {
            x: Math.max(0, (over.rect?.left || 0) - canvasRect.left + 50),
            y: Math.max(0, (over.rect?.top || 0) - canvasRect.top + 50),
          }
        : { x: 100, y: 100 };

      const newComponent: Omit<Component, "id"> = {
        type: activeData.componentType,
        position,
        props: getDefaultProps(activeData.componentType),
      };

      actions.addComponent(
        newComponent,
        dropZone === "body" ? undefined : dropZone
      );
    }
    // Handle moving existing component
    else if (draggedComponent && draggedComponent.id !== "temp") {
      const canvasRect = document
        .getElementById("builder-canvas")
        ?.getBoundingClientRect();
      const newPosition = canvasRect
        ? {
            x: Math.max(0, (over.rect?.left || 0) - canvasRect.left),
            y: Math.max(0, (over.rect?.top || 0) - canvasRect.top),
          }
        : { x: 100, y: 100 };

      actions.moveComponent(draggedComponent.id, newPosition);
    }

    setActiveId(null);
    setDraggedComponent(null);
  };

  const handleDragOver = (event: DragOverEvent) => {
    // Real-time position updates during drag
  };

  const getDefaultProps = (type: Component["type"]): Record<string, any> => {
    switch (type) {
      case "heading":
        return { text: "New Heading", level: 1 };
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

  const findComponentById = (
    components: Component[],
    id: string
  ): Component | null => {
    for (const component of components) {
      if (component.id === id) return component;
      if (component.children) {
        const found = findComponentById(component.children, id);
        if (found) return found;
      }
    }
    return null;
  };

  return (
    <DndContext
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onDragOver={handleDragOver}
    >
      <div className="h-screen bg-background flex flex-col">
        {/* Toolbar */}
        <BuilderToolbar
          activePanel={activePanel}
          onPanelChange={setActivePanel}
        />

        {/* Main Builder Area */}
        <div className="flex-1 flex overflow-hidden">
          {/* Left Panel */}
          <div className="w-80 bg-card border-r border-border flex-shrink-0">
            {activePanel === "components" && <ComponentPalette />}
            {activePanel === "layout" && <LayoutPanel />}
            {activePanel === "theme" && <ThemePanel />}
          </div>

          {/* Canvas Area */}
          <div className="flex-1 bg-muted flex flex-col min-w-0">
            <BuilderCanvas />
          </div>

          {/* Right Panel */}
          {selectedComponent && (
            <div className="w-80 bg-card border-l border-border flex-shrink-0">
              <PropertyPanel />
            </div>
          )}
        </div>
      </div>

      {/* Drag Overlay */}
      <DragOverlay>
        {draggedComponent ? (
          <div className="opacity-80 transform rotate-2 bg-card border-2 border-primary rounded-lg p-2 shadow-lg">
            <ComponentRenderer component={draggedComponent} isDragging />
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}

// Component renderer for drag overlay
function ComponentRenderer({
  component,
  isDragging = false,
}: {
  component: Component;
  isDragging?: boolean;
}) {
  const { type, props } = component;

  switch (type) {
    case "heading":
      return (
        <h3 className="text-lg font-bold text-foreground">
          {props.text || "Heading"}
        </h3>
      );
    case "paragraph":
      return (
        <p className="text-muted-foreground">
          {props.text || "Paragraph text"}
        </p>
      );
    case "button":
      return (
        <button className="px-4 py-2 bg-primary text-primary-foreground rounded-md">
          {props.text || "Button"}
        </button>
      );
    case "textfield":
      return (
        <div className="space-y-1">
          {props.label && (
            <label className="text-sm text-foreground">{props.label}</label>
          )}
          <input
            className="w-full px-3 py-2 border border-input rounded-md bg-background"
            placeholder={props.placeholder}
          />
        </div>
      );
    case "image":
      return (
        <img
          src={props.src || "https://via.placeholder.com/150x100"}
          alt={props.alt || "Image"}
          className="max-w-[150px] h-auto rounded-md"
        />
      );
    case "card":
      return (
        <div className="bg-card border border-border rounded-lg p-4 shadow-sm min-w-[200px]">
          {props.title && (
            <h4 className="font-semibold text-card-foreground mb-2">
              {props.title}
            </h4>
          )}
          {props.description && (
            <p className="text-muted-foreground text-sm">{props.description}</p>
          )}
        </div>
      );
    default:
      return (
        <div className="bg-muted border border-border rounded-md p-4 text-center">
          <div className="text-muted-foreground text-sm">{type} component</div>
        </div>
      );
  }
}
