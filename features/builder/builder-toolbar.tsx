"use client";

import {
  Layout,
  Palette,
  Settings,
  Eye,
  Save,
  Undo,
  Redo,
  ZoomIn,
  ZoomOut,
  Grid3x3,
  Home,
  Play,
  ArrowLeft,
} from "lucide-react";
import { usePlatformStore } from "../../store/platform-store";
import { Button } from "../../components/ui/button";
import { Badge } from "../../components/ui/badge";
import { Separator } from "../../components/ui/separator";
import { ThemeSwitcher } from "../../components/theme-switcher";
import { cn } from "../../lib/utils";
import { useRouter } from "next/navigation";
import { formatDistanceToNow } from "date-fns";

type ActivePanel = "components" | "layout" | "theme" | "properties";

interface BuilderToolbarProps {
  activePanel: ActivePanel;
  onPanelChange: (panel: ActivePanel) => void;
}

export function BuilderToolbar({
  activePanel,
  onPanelChange,
}: BuilderToolbarProps) {
  const router = useRouter();
  const { currentPlatform, previewMode, showGrid, zoom, actions } =
    usePlatformStore();

  const canUndo = actions.canUndo();
  const canRedo = actions.canRedo();

  const handleSave = () => {
    actions.savePlatform();
  };

  const handlePreview = () => {
    actions.setPreviewMode(!previewMode);
  };

  const handleZoomIn = () => {
    actions.setZoom(zoom + 10);
  };

  const handleZoomOut = () => {
    actions.setZoom(zoom - 10);
  };

  const handleToggleGrid = () => {
    actions.setShowGrid(!showGrid);
  };

  const handleGoHome = () => {
    router.push("/");
  };

  const handlePublish = () => {
    if (currentPlatform) {
      actions.updatePlatform({ published: true });
    }
  };

  const handleUndo = () => {
    actions.undo();
  };

  const handleRedo = () => {
    actions.redo();
  };

  return (
    <div className="bg-card border-b border-border px-4 py-2">
      <div className="flex items-center justify-between">
        {/* Left Section - Navigation */}
        <div className="flex items-center space-x-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => router.push("/")}
            className="text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Dashboard
          </Button>

          <Separator orientation="vertical" className="h-6" />

          <div className="flex items-center space-x-2">
            <span className="font-medium text-foreground">
              {currentPlatform?.name}
            </span>
            <Badge variant="secondary" className="text-xs">
              v{currentPlatform?.version}
            </Badge>
          </div>

          <div className="text-xs text-muted-foreground">
            Last saved: {formatDistanceToNow(new Date(), { addSuffix: true })}
          </div>
        </div>

        {/* Right Section - Actions */}
        <div className="flex items-center space-x-2">
          {/* Theme Switcher */}
          <ThemeSwitcher />

          <Separator orientation="vertical" className="h-6" />

          {/* View Controls */}
          <div className="flex items-center space-x-1">
            <Button
              variant={showGrid ? "default" : "outline"}
              size="sm"
              onClick={handleToggleGrid}
            >
              <Grid3x3 className="w-4 h-4" />
            </Button>

            <Button variant="outline" size="sm" onClick={handleZoomOut}>
              <ZoomOut className="w-4 h-4" />
            </Button>

            <span className="text-sm text-muted-foreground min-w-[3rem] text-center">
              {Math.round(zoom)}%
            </span>

            <Button variant="outline" size="sm" onClick={handleZoomIn}>
              <ZoomIn className="w-4 h-4" />
            </Button>
          </div>

          <Separator orientation="vertical" className="h-6" />

          {/* Action Buttons */}
          <Button
            variant="outline"
            size="sm"
            onClick={handleUndo}
            disabled={!canUndo}
            title="Undo (Ctrl+Z)"
          >
            <Undo className="w-4 h-4" />
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={handleRedo}
            disabled={!canRedo}
            title="Redo (Ctrl+Y)"
          >
            <Redo className="w-4 h-4" />
          </Button>

          <Button variant="outline" size="sm" onClick={handleSave}>
            <Save className="w-4 h-4 mr-2" />
            Save
          </Button>

          <Button variant="outline" size="sm" onClick={handlePreview}>
            <Eye className="w-4 h-4 mr-2" />
            {previewMode ? "Edit" : "Preview"}
          </Button>

          <Button size="sm" onClick={handlePublish}>
            <Play className="w-4 h-4 mr-2" />
            Publish
          </Button>
        </div>
      </div>
    </div>
  );
}
