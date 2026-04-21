"use client";

import { usePlatformStore } from "../../store/platform-store";
import { Button } from "../../components/ui/button";
import { Switch } from "../../components/ui/switch";
import { Label } from "../../components/ui/label";
import { ScrollArea } from "../../components/ui/scroll-area";
import { Separator } from "../../components/ui/separator";

export function LayoutPanel() {
  const { currentPlatform, actions } = usePlatformStore();

  if (!currentPlatform) return null;

  const handleToggleSection = (
    section: keyof typeof currentPlatform.layout
  ) => {
    actions.toggleSection(section);
  };

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-border">
        <h3 className="text-lg font-semibold mb-2">Layout</h3>
        <p className="text-sm text-muted-foreground">
          Configure your platform layout
        </p>
      </div>

      {/* Layout Options */}
      <ScrollArea className="flex-1">
        <div className="p-4 space-y-6">
          {/* Header Section */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <Label htmlFor="header-toggle" className="text-sm font-medium">
                Header
              </Label>
              <Switch
                id="header-toggle"
                checked={currentPlatform.layout.header.visible}
                onCheckedChange={() => handleToggleSection("header")}
              />
            </div>
            {currentPlatform.layout.header.visible && (
              <div className="ml-4 space-y-2">
                <div className="flex items-center justify-between">
                  <Label
                    htmlFor="header-sticky"
                    className="text-xs text-muted-foreground"
                  >
                    Sticky Header
                  </Label>
                  <Switch
                    id="header-sticky"
                    checked={currentPlatform.layout.header.sticky}
                    onCheckedChange={(checked) =>
                      actions.updateLayout("header", { sticky: checked })
                    }
                  />
                </div>
                <p className="text-xs text-muted-foreground">
                  {currentPlatform.layout.header.components.length} components
                </p>
              </div>
            )}
          </div>

          <Separator />

          {/* Sidebar Section */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <Label htmlFor="sidebar-toggle" className="text-sm font-medium">
                Sidebar
              </Label>
              <Switch
                id="sidebar-toggle"
                checked={currentPlatform.layout.sidebar.visible}
                onCheckedChange={() => handleToggleSection("sidebar")}
              />
            </div>
            {currentPlatform.layout.sidebar.visible && (
              <div className="ml-4 space-y-2">
                <div>
                  <Label className="text-xs text-muted-foreground">
                    Position
                  </Label>
                  <div className="flex space-x-2 mt-1">
                    <Button
                      variant={
                        currentPlatform.layout.sidebar.position === "left"
                          ? "default"
                          : "outline"
                      }
                      size="sm"
                      onClick={() =>
                        actions.updateLayout("sidebar", { position: "left" })
                      }
                    >
                      Left
                    </Button>
                    <Button
                      variant={
                        currentPlatform.layout.sidebar.position === "right"
                          ? "default"
                          : "outline"
                      }
                      size="sm"
                      onClick={() =>
                        actions.updateLayout("sidebar", { position: "right" })
                      }
                    >
                      Right
                    </Button>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground">
                  {currentPlatform.layout.sidebar.components.length} components
                </p>
              </div>
            )}
          </div>

          <Separator />

          {/* Body Section */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <Label className="text-sm font-medium">Body</Label>
              <span className="text-xs text-muted-foreground">
                Always visible
              </span>
            </div>
            <div className="ml-4">
              <p className="text-xs text-muted-foreground">
                {currentPlatform.layout.body.components.length} components
              </p>
            </div>
          </div>

          <Separator />

          {/* Footer Section */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <Label htmlFor="footer-toggle" className="text-sm font-medium">
                Footer
              </Label>
              <Switch
                id="footer-toggle"
                checked={currentPlatform.layout.footer.visible}
                onCheckedChange={() => handleToggleSection("footer")}
              />
            </div>
            {currentPlatform.layout.footer.visible && (
              <div className="ml-4">
                <p className="text-xs text-muted-foreground">
                  {currentPlatform.layout.footer.components.length} components
                </p>
              </div>
            )}
          </div>

          <Separator />

          {/* Additional Sections */}
          <div>
            <h4 className="text-sm font-medium text-foreground mb-3">
              Additional
            </h4>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label className="text-sm text-muted-foreground">Modals</Label>
                <span className="text-xs text-muted-foreground">
                  {currentPlatform.layout.modals?.length || 0} modals
                </span>
              </div>
              <div className="flex items-center justify-between">
                <Label className="text-sm text-muted-foreground">FABs</Label>
                <span className="text-xs text-muted-foreground">
                  {currentPlatform.layout.fabs?.length || 0} buttons
                </span>
              </div>
            </div>
          </div>
        </div>
      </ScrollArea>
    </div>
  );
}
