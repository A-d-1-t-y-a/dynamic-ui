"use client";

import { usePlatformStore } from "../../store/platform-store";
import { Component } from "../../types";
import { cn } from "../../lib/utils";
import { useDraggable, useDroppable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";

export function BuilderCanvas() {
  const {
    currentPlatform,
    selectedComponent,
    showGrid,
    zoom,
    previewMode,
    actions,
  } = usePlatformStore();

  if (!currentPlatform) return null;

  return (
    <div className="flex-1 relative overflow-auto">
      <CanvasDropZone />
    </div>
  );

  function CanvasDropZone() {
    const { setNodeRef, isOver } = useDroppable({
      id: "canvas-drop-zone",
      data: {
        dropZone: "body",
        position: { x: 100, y: 100 },
      },
    });

    if (!currentPlatform) return null;

    return (
      <div
        id="builder-canvas"
        ref={setNodeRef}
        className={cn(
          "relative min-h-full w-full bg-background",
          showGrid && "bg-grid-pattern",
          isOver && "bg-muted border-2 border-dashed border-primary"
        )}
        onClick={() => actions.selectComponent(null)}
        style={{
          backgroundSize: showGrid ? "20px 20px" : "auto",
        }}
      >
        {/* Render components */}
        {currentPlatform.layout.body.components.map((component) => (
          <DraggableComponent key={component.id} component={component} />
        ))}

        {/* Empty state */}
        {currentPlatform.layout.body.components.length === 0 && !isOver && (
          <div className="absolute inset-0 flex items-center justify-center text-muted-foreground">
            <div className="text-center">
              <div className="text-6xl mb-4">🎨</div>
              <h3 className="text-lg font-medium mb-2">Start Building</h3>
              <p className="text-sm">
                Drag components from the palette to get started
              </p>
            </div>
          </div>
        )}

        {/* Drop indicator */}
        {isOver && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="bg-primary text-primary-foreground px-4 py-2 rounded-lg shadow-lg">
              Drop component here
            </div>
          </div>
        )}
      </div>
    );
  }

  function DraggableComponent({ component }: { component: Component }) {
    const isSelected = selectedComponent?.id === component.id;

    const {
      attributes,
      listeners,
      setNodeRef,
      transform,
      isDragging: isDraggingState,
    } = useDraggable({
      id: component.id,
      data: {
        type: "canvas-component",
        component,
      },
      disabled: previewMode,
    });

    const style = {
      transform: CSS.Translate.toString(transform),
      opacity: isDraggingState ? 0.5 : 1,
    };

    return (
      <div
        ref={setNodeRef}
        style={{
          ...style,
          position: "absolute",
          left: component.position.x,
          top: component.position.y,
          width: component.position.width || "auto",
          height: component.position.height || "auto",
          transform: `${style.transform} scale(${zoom / 100})`,
          transformOrigin: "top left",
        }}
        className={cn(
          "border-2 border-transparent cursor-pointer transition-all group",
          isSelected && "border-primary ring-2 ring-primary/20",
          !previewMode && "hover:border-border",
          isDraggingState && "opacity-50"
        )}
        onClick={(e) => {
          e.stopPropagation();
          if (!previewMode) {
            actions.selectComponent(component);
          }
        }}
      >
        {/* Drag handle */}
        {!previewMode && (
          <div
            {...listeners}
            {...attributes}
            className="absolute -top-2 -left-2 w-4 h-4 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-xs cursor-grab active:cursor-grabbing opacity-0 group-hover:opacity-100 transition-opacity"
            style={{ fontSize: "10px" }}
          >
            ⋮⋮
          </div>
        )}

        <ComponentRenderer component={component} />

        {/* Selection handles */}
        {isSelected && !previewMode && !isDraggingState && (
          <>
            <div className="absolute -top-1 -left-1 w-3 h-3 bg-primary border border-background rounded-full cursor-nw-resize" />
            <div className="absolute -top-1 -right-1 w-3 h-3 bg-primary border border-background rounded-full cursor-ne-resize" />
            <div className="absolute -bottom-1 -left-1 w-3 h-3 bg-primary border border-background rounded-full cursor-sw-resize" />
            <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-primary border border-background rounded-full cursor-se-resize" />
          </>
        )}
      </div>
    );
  }
}

// Enhanced component renderer with nested component support
function ComponentRenderer({
  component,
  isDragging = false,
}: {
  component: Component;
  isDragging?: boolean;
}) {
  const { type, props, children } = component;
  const { actions } = usePlatformStore();

  // Render nested components for composite components
  const renderChildren = () => {
    if (!children || children.length === 0) return null;

    return (
      <div className="relative">
        {children.map((child) => (
          <div key={child.id} className="relative">
            <ComponentRenderer component={child} />
          </div>
        ))}
      </div>
    );
  };

  // Drop zone for composite components like cards
  const { setNodeRef: setDropRef, isOver } = useDroppable({
    id: `${component.id}-drop-zone`,
    data: {
      dropZone: component.id,
      acceptsChildren: ["card", "grid", "flex", "stack"].includes(type),
    },
    disabled: !["card", "grid", "flex", "stack"].includes(type),
  });

  switch (type) {
    case "heading":
      const level = props.level || 1;
      const headingProps = {
        className: "text-foreground font-bold",
        children: props.text || "Heading",
      };

      switch (level) {
        case 1:
          return <h1 {...headingProps} />;
        case 2:
          return <h2 {...headingProps} />;
        case 3:
          return <h3 {...headingProps} />;
        case 4:
          return <h4 {...headingProps} />;
        case 5:
          return <h5 {...headingProps} />;
        case 6:
          return <h6 {...headingProps} />;
        default:
          return <h1 {...headingProps} />;
      }

    case "paragraph":
      return (
        <p className="text-foreground">{props.text || "Paragraph text"}</p>
      );

    case "button":
      return (
        <button
          className={cn(
            "px-4 py-2 rounded-md font-medium transition-colors",
            props.variant === "primary" &&
              "bg-primary text-primary-foreground hover:bg-primary/90",
            props.variant === "secondary" &&
              "bg-secondary text-secondary-foreground hover:bg-secondary/80",
            props.variant === "ghost" &&
              "bg-transparent text-foreground hover:bg-accent hover:text-accent-foreground",
            props.variant === "destructive" &&
              "bg-destructive text-destructive-foreground hover:bg-destructive/90",
            props.size === "sm" && "px-3 py-1 text-sm",
            props.size === "lg" && "px-6 py-3 text-lg"
          )}
          onClick={(e) => {
            e.stopPropagation();
            if (props.apiBinding) {
              // Handle API call
              console.log("API call:", props.apiBinding);
            }
          }}
        >
          {props.text || "Button"}
        </button>
      );

    case "textfield":
      return (
        <div className="space-y-1">
          {props.label && (
            <label className="text-sm font-medium text-foreground">
              {props.label}
            </label>
          )}
          <input
            type={props.type || "text"}
            placeholder={props.placeholder}
            className="w-full px-3 py-2 border border-input rounded-md bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            disabled={props.disabled}
          />
        </div>
      );

    case "image":
      return (
        <img
          src={props.src || "https://via.placeholder.com/300x200"}
          alt={props.alt || "Image"}
          className="max-w-full h-auto rounded-md"
          style={{
            width: props.width || "auto",
            height: props.height || "auto",
          }}
        />
      );

    case "card":
      return (
        <div
          ref={setDropRef}
          className={cn(
            "bg-card text-card-foreground border border-border rounded-lg p-4 shadow-sm relative min-h-[100px]",
            isOver && "border-primary bg-accent"
          )}
        >
          {props.title && (
            <h3 className="text-lg font-semibold text-card-foreground mb-2">
              {props.title}
            </h3>
          )}
          {props.description && (
            <p className="text-muted-foreground mb-4">{props.description}</p>
          )}

          {/* Render nested components */}
          {renderChildren()}

          {/* Drop indicator for empty card */}
          {isOver && (!children || children.length === 0) && (
            <div className="absolute inset-0 flex items-center justify-center bg-accent border-2 border-dashed border-primary rounded-lg">
              <span className="text-primary text-sm">Drop components here</span>
            </div>
          )}
        </div>
      );

    case "grid":
      return (
        <div
          ref={setDropRef}
          className={cn(
            "grid grid-cols-2 gap-4 p-4 border-2 border-dashed border-border rounded-lg min-h-[200px]",
            isOver && "border-primary bg-accent"
          )}
        >
          {renderChildren()}
          {isOver && (!children || children.length === 0) && (
            <div className="col-span-2 flex items-center justify-center text-muted-foreground">
              <span>Drop components to create grid layout</span>
            </div>
          )}
        </div>
      );

    case "flex":
      return (
        <div
          ref={setDropRef}
          className={cn(
            "flex flex-wrap gap-4 p-4 border-2 border-dashed border-border rounded-lg min-h-[100px]",
            isOver && "border-primary bg-accent"
          )}
        >
          {renderChildren()}
          {isOver && (!children || children.length === 0) && (
            <div className="flex items-center justify-center w-full text-muted-foreground">
              <span>Drop components for flex layout</span>
            </div>
          )}
        </div>
      );

    default:
      return (
        <div className="bg-muted text-muted-foreground border border-border rounded-md p-4 text-center">
          <div className="text-muted-foreground text-sm">{type} component</div>
          {renderChildren()}
        </div>
      );
  }
}
