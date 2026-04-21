"use client";

import { useState } from "react";
import { usePlatformStore } from "../../store/platform-store";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import { ScrollArea } from "../../components/ui/scroll-area";
import { Separator } from "../../components/ui/separator";
import { Badge } from "../../components/ui/badge";
import { Textarea } from "../../components/ui/textarea";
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
  Settings,
  Trash2,
  Copy,
  Plus,
  Link,
  Unlink,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../../components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../components/ui/select";
import { getComponentDisplayName, getComponentIcon } from "../../lib/utils";

// Helper function to render component icons
const renderComponentIcon = (type: string) => {
  const iconName = getComponentIcon(type);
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

export function PropertyPanel() {
  const { selectedComponent, currentPlatform, actions } = usePlatformStore();
  const [isApiDialogOpen, setIsApiDialogOpen] = useState(false);
  const [newApiBinding, setNewApiBinding] = useState({
    name: "",
    endpoint: "",
    method: "GET" as const,
    headers: "{}",
    requestMapping: "{}",
    responseMapping: "{}",
    authRequired: false,
  });

  if (!selectedComponent) {
    return (
      <div className="h-full flex items-center justify-center text-muted-foreground">
        <div className="text-center">
          <Settings className="w-8 h-8 mx-auto mb-2 opacity-50" />
          <p className="text-sm">Select a component to edit its properties</p>
        </div>
      </div>
    );
  }

  const handlePropertyChange = (key: string, value: any) => {
    actions.updateComponent(selectedComponent.id, {
      props: {
        ...selectedComponent.props,
        [key]: value,
      },
    });
  };

  const handlePositionChange = (key: "x" | "y", value: number) => {
    actions.updateComponent(selectedComponent.id, {
      position: {
        ...selectedComponent.position,
        [key]: value,
      },
    });
  };

  const handleBehaviorChange = (key: string, value: any) => {
    actions.updateComponent(selectedComponent.id, {
      behavior: {
        ...selectedComponent.behavior,
        [key]: value,
      },
    });
  };

  const handleCreateApiBinding = () => {
    try {
      const headers = JSON.parse(newApiBinding.headers);
      const requestMapping = JSON.parse(newApiBinding.requestMapping);
      const responseMapping = JSON.parse(newApiBinding.responseMapping);

      actions.addApiBinding({
        ...newApiBinding,
        headers,
        requestMapping,
        responseMapping,
      });

      setNewApiBinding({
        name: "",
        endpoint: "",
        method: "GET",
        headers: "{}",
        requestMapping: "{}",
        responseMapping: "{}",
        authRequired: false,
      });
      setIsApiDialogOpen(false);
    } catch (error) {
      alert("Invalid JSON in headers, request mapping, or response mapping");
    }
  };

  const handleApiBindingSelect = (apiId: string) => {
    handleBehaviorChange("apiBinding", apiId);
  };

  const getSelectedApiBinding = () => {
    if (!selectedComponent.behavior?.apiBinding || !currentPlatform) {
      return null;
    }
    return currentPlatform.apiBindings.find(
      (api) => api.id === selectedComponent.behavior?.apiBinding
    );
  };

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-border flex-shrink-0">
        <div className="flex items-center space-x-2 mb-2">
          <div className="p-1 bg-primary/10 rounded">
            {renderComponentIcon(selectedComponent.type)}
          </div>
          <div>
            <h3 className="text-lg font-semibold">
              {getComponentDisplayName(selectedComponent.type)}
            </h3>
            <p className="text-sm text-muted-foreground capitalize">
              {selectedComponent.type} component
            </p>
          </div>
        </div>
      </div>

      {/* Properties */}
      <ScrollArea className="flex-1 custom-scrollbar">
        <div className="p-4 space-y-6">
          {/* Position */}
          <div>
            <h4 className="text-sm font-medium text-foreground mb-3">
              Position
            </h4>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="x">X</Label>
                <Input
                  id="x"
                  type="number"
                  value={selectedComponent.position.x}
                  onChange={(e) =>
                    handlePositionChange("x", parseInt(e.target.value) || 0)
                  }
                />
              </div>
              <div>
                <Label htmlFor="y">Y</Label>
                <Input
                  id="y"
                  type="number"
                  value={selectedComponent.position.y}
                  onChange={(e) =>
                    handlePositionChange("y", parseInt(e.target.value) || 0)
                  }
                />
              </div>
            </div>
          </div>

          <Separator />

          {/* Component-specific properties */}
          <div>
            <h4 className="text-sm font-medium text-foreground mb-3">
              {getComponentDisplayName(selectedComponent.type)} Properties
            </h4>
            <div className="space-y-3">{renderComponentProperties()}</div>
          </div>

          <Separator />

          {/* API Integration */}
          {["button", "textfield", "select", "card"].includes(
            selectedComponent.type
          ) && (
            <>
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-sm font-medium text-foreground">
                    API Integration
                  </h4>
                  <Dialog
                    open={isApiDialogOpen}
                    onOpenChange={setIsApiDialogOpen}
                  >
                    <DialogTrigger asChild>
                      <Button variant="outline" size="sm">
                        <Plus className="w-4 h-4 mr-1" />
                        New API
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-md">
                      <DialogHeader>
                        <DialogTitle>Create API Binding</DialogTitle>
                        <DialogDescription>
                          Create a new API endpoint to bind to this component.
                        </DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4">
                        <div>
                          <Label htmlFor="api-name">Name</Label>
                          <Input
                            id="api-name"
                            value={newApiBinding.name}
                            onChange={(e) =>
                              setNewApiBinding((prev) => ({
                                ...prev,
                                name: e.target.value,
                              }))
                            }
                            placeholder="API Name"
                          />
                        </div>
                        <div>
                          <Label htmlFor="api-endpoint">Endpoint</Label>
                          <Input
                            id="api-endpoint"
                            value={newApiBinding.endpoint}
                            onChange={(e) =>
                              setNewApiBinding((prev) => ({
                                ...prev,
                                endpoint: e.target.value,
                              }))
                            }
                            placeholder="https://api.example.com/data"
                          />
                        </div>
                        <div>
                          <Label htmlFor="api-method">Method</Label>
                          <Select
                            value={newApiBinding.method}
                            onValueChange={(value: any) =>
                              setNewApiBinding((prev) => ({
                                ...prev,
                                method: value,
                              }))
                            }
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="GET">GET</SelectItem>
                              <SelectItem value="POST">POST</SelectItem>
                              <SelectItem value="PUT">PUT</SelectItem>
                              <SelectItem value="PATCH">PATCH</SelectItem>
                              <SelectItem value="DELETE">DELETE</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div>
                          <Label htmlFor="api-headers">Headers (JSON)</Label>
                          <Textarea
                            id="api-headers"
                            value={newApiBinding.headers}
                            onChange={(e) =>
                              setNewApiBinding((prev) => ({
                                ...prev,
                                headers: e.target.value,
                              }))
                            }
                            placeholder='{"Content-Type": "application/json"}'
                            rows={3}
                          />
                        </div>
                      </div>
                      <DialogFooter>
                        <Button
                          variant="outline"
                          onClick={() => setIsApiDialogOpen(false)}
                        >
                          Cancel
                        </Button>
                        <Button onClick={handleCreateApiBinding}>Create</Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                </div>

                {/* API Binding Selection */}
                <div className="space-y-3">
                  <div>
                    <Label htmlFor="api-binding">API Binding</Label>
                    <Select
                      value={selectedComponent.behavior?.apiBinding || ""}
                      onValueChange={handleApiBindingSelect}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select API binding" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="">None</SelectItem>
                        {currentPlatform?.apiBindings.map((api) => (
                          <SelectItem key={api.id} value={api.id}>
                            {api.name} ({api.method})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Show selected API details */}
                  {getSelectedApiBinding() && (
                    <div className="p-3 bg-accent rounded-lg">
                      <div className="flex items-center space-x-2 mb-2">
                        <Link className="w-4 h-4 text-primary" />
                        <span className="font-medium text-sm">
                          {getSelectedApiBinding()?.name}
                        </span>
                        <Badge variant="secondary">
                          {getSelectedApiBinding()?.method}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground mb-2">
                        {getSelectedApiBinding()?.endpoint}
                      </p>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleBehaviorChange("apiBinding", null)}
                        className="text-xs"
                      >
                        <Unlink className="w-3 h-3 mr-1" />
                        Remove Binding
                      </Button>
                    </div>
                  )}
                </div>
              </div>
              <Separator />
            </>
          )}

          {/* Behavior */}
          <div>
            <h4 className="text-sm font-medium text-foreground mb-3">
              Behavior
            </h4>
            <div className="space-y-3">
              {selectedComponent.type === "button" && (
                <div>
                  <Label htmlFor="onclick">On Click</Label>
                  <Input
                    id="onclick"
                    value={selectedComponent.behavior?.onClick || ""}
                    onChange={(e) =>
                      handleBehaviorChange("onClick", e.target.value)
                    }
                    placeholder="JavaScript code or action"
                  />
                </div>
              )}

              <div>
                <Label htmlFor="onhover">On Hover</Label>
                <Input
                  id="onhover"
                  value={selectedComponent.behavior?.onHover || ""}
                  onChange={(e) =>
                    handleBehaviorChange("onHover", e.target.value)
                  }
                  placeholder="CSS class or animation"
                />
              </div>

              {["textfield", "select"].includes(selectedComponent.type) && (
                <div>
                  <Label htmlFor="onsubmit">On Submit</Label>
                  <Input
                    id="onsubmit"
                    value={selectedComponent.behavior?.onSubmit || ""}
                    onChange={(e) =>
                      handleBehaviorChange("onSubmit", e.target.value)
                    }
                    placeholder="Form submission action"
                  />
                </div>
              )}
            </div>
          </div>

          <Separator />

          {/* Visibility */}
          <div>
            <h4 className="text-sm font-medium text-foreground mb-3">
              Visibility
            </h4>
            <div className="space-y-3">
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="visibility-enabled"
                  checked={selectedComponent.visibility?.enabled !== false}
                  onChange={(e) =>
                    actions.updateComponent(selectedComponent.id, {
                      visibility: {
                        ...selectedComponent.visibility,
                        enabled: e.target.checked,
                      },
                    })
                  }
                />
                <Label htmlFor="visibility-enabled">Visible</Label>
              </div>

              <div>
                <Label htmlFor="visibility-roles">
                  Roles (comma-separated)
                </Label>
                <Input
                  id="visibility-roles"
                  value={selectedComponent.visibility?.roles?.join(", ") || ""}
                  onChange={(e) =>
                    actions.updateComponent(selectedComponent.id, {
                      visibility: {
                        ...selectedComponent.visibility,
                        roles: e.target.value
                          .split(",")
                          .map((r) => r.trim())
                          .filter(Boolean),
                      },
                    })
                  }
                  placeholder="admin, editor, viewer"
                />
              </div>
            </div>
          </div>
        </div>
      </ScrollArea>
    </div>
  );

  function renderComponentProperties() {
    if (!selectedComponent) return null;

    switch (selectedComponent.type) {
      case "heading":
        return (
          <>
            <div>
              <Label htmlFor="text">Text</Label>
              <Input
                id="text"
                value={selectedComponent.props.text || ""}
                onChange={(e) => handlePropertyChange("text", e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="level">Level</Label>
              <Select
                value={selectedComponent.props.level?.toString() || "1"}
                onValueChange={(value) =>
                  handlePropertyChange("level", parseInt(value))
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {[1, 2, 3, 4, 5, 6].map((level) => (
                    <SelectItem key={level} value={level.toString()}>
                      H{level}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </>
        );

      case "paragraph":
        return (
          <div>
            <Label htmlFor="text">Text</Label>
            <Textarea
              id="text"
              rows={3}
              value={selectedComponent.props.text || ""}
              onChange={(e) => handlePropertyChange("text", e.target.value)}
            />
          </div>
        );

      case "button":
        return (
          <>
            <div>
              <Label htmlFor="text">Text</Label>
              <Input
                id="text"
                value={selectedComponent.props.text || ""}
                onChange={(e) => handlePropertyChange("text", e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="variant">Variant</Label>
              <Select
                value={selectedComponent.props.variant || "primary"}
                onValueChange={(value) =>
                  handlePropertyChange("variant", value)
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="primary">Primary</SelectItem>
                  <SelectItem value="secondary">Secondary</SelectItem>
                  <SelectItem value="ghost">Ghost</SelectItem>
                  <SelectItem value="destructive">Destructive</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="size">Size</Label>
              <Select
                value={selectedComponent.props.size || "md"}
                onValueChange={(value) => handlePropertyChange("size", value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="sm">Small</SelectItem>
                  <SelectItem value="md">Medium</SelectItem>
                  <SelectItem value="lg">Large</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </>
        );

      case "textfield":
        return (
          <>
            <div>
              <Label htmlFor="label">Label</Label>
              <Input
                id="label"
                value={selectedComponent.props.label || ""}
                onChange={(e) => handlePropertyChange("label", e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="placeholder">Placeholder</Label>
              <Input
                id="placeholder"
                value={selectedComponent.props.placeholder || ""}
                onChange={(e) =>
                  handlePropertyChange("placeholder", e.target.value)
                }
              />
            </div>
            <div>
              <Label htmlFor="type">Type</Label>
              <Select
                value={selectedComponent.props.type || "text"}
                onValueChange={(value) => handlePropertyChange("type", value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="text">Text</SelectItem>
                  <SelectItem value="email">Email</SelectItem>
                  <SelectItem value="password">Password</SelectItem>
                  <SelectItem value="number">Number</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </>
        );

      case "image":
        return (
          <>
            <div>
              <Label htmlFor="src">Image URL</Label>
              <Input
                id="src"
                value={selectedComponent.props.src || ""}
                onChange={(e) => handlePropertyChange("src", e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="alt">Alt Text</Label>
              <Input
                id="alt"
                value={selectedComponent.props.alt || ""}
                onChange={(e) => handlePropertyChange("alt", e.target.value)}
              />
            </div>
          </>
        );

      case "card":
        return (
          <>
            <div>
              <Label htmlFor="title">Title</Label>
              <Input
                id="title"
                value={selectedComponent.props.title || ""}
                onChange={(e) => handlePropertyChange("title", e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                rows={3}
                value={selectedComponent.props.description || ""}
                onChange={(e) =>
                  handlePropertyChange("description", e.target.value)
                }
              />
            </div>
          </>
        );

      default:
        return (
          <div className="text-center text-muted-foreground py-4">
            <p className="text-sm">
              No properties available for this component
            </p>
          </div>
        );
    }
  }
}
