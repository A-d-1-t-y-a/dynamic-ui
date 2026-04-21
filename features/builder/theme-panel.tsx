"use client";

import { usePlatformStore } from "../../store/platform-store";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import { ScrollArea } from "../../components/ui/scroll-area";
import { Separator } from "../../components/ui/separator";
import { getThemeColors } from "../../lib/utils";
import { Sun, Moon, Monitor } from "lucide-react";

const themePresets = [
  { name: "Default", key: "default" },
  { name: "Dark", key: "dark" },
  { name: "Emerald", key: "emerald" },
  { name: "Rose", key: "rose" },
];

export function ThemePanel() {
  const { currentPlatform, actions } = usePlatformStore();

  if (!currentPlatform) return null;

  const handleColorChange = (colorKey: string, value: string) => {
    actions.updateTheme({
      colors: {
        ...currentPlatform.theme.colors,
        [colorKey]: value,
      },
    });
  };

  const handlePresetChange = (presetKey: string) => {
    const presetColors = getThemeColors(presetKey);
    actions.updateTheme({
      name: presetKey,
      colors: presetColors,
    });
  };

  const handleModeChange = (mode: "light" | "dark" | "system") => {
    actions.updateTheme({ mode });
  };

  const getModeIcon = (mode: string) => {
    switch (mode) {
      case "light":
        return <Sun className="w-4 h-4" />;
      case "dark":
        return <Moon className="w-4 h-4" />;
      case "system":
        return <Monitor className="w-4 h-4" />;
      default:
        return <Monitor className="w-4 h-4" />;
    }
  };

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-border">
        <h3 className="text-lg font-semibold mb-2">Theme Settings</h3>
        <p className="text-sm text-muted-foreground">
          Customize the visual appearance of your platform
        </p>
      </div>

      {/* Theme Options */}
      <ScrollArea className="flex-1">
        <div className="p-4 space-y-6">
          {/* Theme Mode Switcher */}
          <div>
            <Label className="text-sm font-medium mb-3 block">Theme Mode</Label>
            <div className="grid grid-cols-3 gap-2">
              {(["light", "dark", "system"] as const).map((mode) => (
                <Button
                  key={mode}
                  variant={
                    currentPlatform.theme.mode === mode ? "default" : "outline"
                  }
                  size="sm"
                  onClick={() => handleModeChange(mode)}
                  className="flex items-center gap-2 capitalize"
                >
                  {getModeIcon(mode)}
                  {mode}
                </Button>
              ))}
            </div>
          </div>

          <Separator />

          {/* Theme Presets */}
          <div>
            <Label className="text-sm font-medium mb-3 block">
              Color Presets
            </Label>
            <div className="grid grid-cols-2 gap-2">
              {themePresets.map((preset) => (
                <Button
                  key={preset.key}
                  variant={
                    currentPlatform.theme.name === preset.key
                      ? "default"
                      : "outline"
                  }
                  size="sm"
                  onClick={() => handlePresetChange(preset.key)}
                  className="justify-start"
                >
                  <div
                    className="w-3 h-3 rounded-full mr-2"
                    style={{
                      backgroundColor: getThemeColors(preset.key).primary,
                    }}
                  />
                  {preset.name}
                </Button>
              ))}
            </div>
          </div>

          <Separator />

          {/* Custom Colors */}
          <div>
            <Label className="text-sm font-medium mb-3 block">
              Custom Colors
            </Label>
            <div className="grid grid-cols-2 gap-3">
              {Object.entries(currentPlatform.theme.colors).map(
                ([key, value]) => (
                  <div key={key} className="space-y-2">
                    <Label
                      htmlFor={`color-${key}`}
                      className="text-xs text-muted-foreground capitalize"
                    >
                      {key}
                    </Label>
                    <div className="flex items-center space-x-2">
                      <input
                        type="color"
                        id={`color-${key}`}
                        value={value}
                        onChange={(e) => handleColorChange(key, e.target.value)}
                        className="w-8 h-8 rounded border border-border cursor-pointer"
                      />
                      <Input
                        value={value}
                        onChange={(e) => handleColorChange(key, e.target.value)}
                        className="flex-1 text-xs font-mono"
                        placeholder="#000000"
                      />
                    </div>
                  </div>
                )
              )}
            </div>
          </div>

          <Separator />

          {/* Typography */}
          <div>
            <Label className="text-sm font-medium mb-3 block">Typography</Label>
            <div className="space-y-3">
              <div>
                <Label
                  htmlFor="font-family"
                  className="text-xs text-muted-foreground"
                >
                  Font Family
                </Label>
                <select
                  id="font-family"
                  className="w-full px-3 py-2 border border-input rounded-md mt-1 bg-background text-foreground"
                  value={currentPlatform.theme.typography.fontFamily}
                  onChange={(e) =>
                    actions.updateTheme({
                      typography: {
                        ...currentPlatform.theme.typography,
                        fontFamily: e.target.value,
                      },
                    })
                  }
                >
                  <option value="Inter">Inter</option>
                  <option value="Roboto">Roboto</option>
                  <option value="Open Sans">Open Sans</option>
                  <option value="Lato">Lato</option>
                  <option value="Montserrat">Montserrat</option>
                  <option value="Poppins">Poppins</option>
                </select>
              </div>
            </div>
          </div>

          <Separator />

          {/* Theme Preview */}
          <div>
            <Label className="text-sm font-medium mb-3 block">Preview</Label>
            <div
              className="border border-border rounded-lg p-4 space-y-3"
              style={{
                backgroundColor: `hsl(${currentPlatform.theme.colors.background})`,
                color: `hsl(${currentPlatform.theme.colors.foreground})`,
                fontFamily: currentPlatform.theme.typography.fontFamily,
              }}
            >
              <div className="flex items-center justify-between">
                <h4 className="font-semibold">Theme Preview</h4>
                <div
                  className="w-3 h-3 rounded-full"
                  style={{
                    backgroundColor: currentPlatform.theme.colors.primary,
                  }}
                />
              </div>
              <div className="flex gap-2">
                <button
                  className="px-3 py-1 text-xs rounded-md transition-colors"
                  style={{
                    backgroundColor: currentPlatform.theme.colors.primary,
                    color: currentPlatform.theme.colors.background,
                  }}
                >
                  Primary
                </button>
                <button
                  className="px-3 py-1 text-xs rounded-md border transition-colors"
                  style={{
                    backgroundColor: currentPlatform.theme.colors.secondary,
                    color: currentPlatform.theme.colors.background,
                    borderColor: currentPlatform.theme.colors.border,
                  }}
                >
                  Secondary
                </button>
              </div>
              <div
                className="p-2 rounded-md text-xs"
                style={{
                  backgroundColor: currentPlatform.theme.colors.muted,
                  color: currentPlatform.theme.colors.foreground,
                }}
              >
                Muted background with current typography
              </div>
            </div>
          </div>

          <Separator />

          {/* Spacing */}
          <div>
            <Label className="text-sm font-medium mb-3 block">Spacing</Label>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label
                  htmlFor="padding"
                  className="text-xs text-muted-foreground"
                >
                  Default Padding
                </Label>
                <Input
                  id="padding"
                  value={currentPlatform.theme.spacing.padding}
                  onChange={(e) =>
                    actions.updateTheme({
                      spacing: {
                        ...currentPlatform.theme.spacing,
                        padding: e.target.value,
                      },
                    })
                  }
                  className="mt-1"
                  placeholder="1rem"
                />
              </div>
              <div>
                <Label
                  htmlFor="margin"
                  className="text-xs text-muted-foreground"
                >
                  Default Margin
                </Label>
                <Input
                  id="margin"
                  value={currentPlatform.theme.spacing.margin}
                  onChange={(e) =>
                    actions.updateTheme({
                      spacing: {
                        ...currentPlatform.theme.spacing,
                        margin: e.target.value,
                      },
                    })
                  }
                  className="mt-1"
                  placeholder="0.5rem"
                />
              </div>
            </div>
          </div>
        </div>
      </ScrollArea>
    </div>
  );
}
