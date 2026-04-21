"use client";

import { Sun, Moon, Monitor } from "lucide-react";
import { Button } from "./ui/button";
import { usePlatformStore } from "../store/platform-store";
import { getThemeColors } from "../lib/utils";

export function ThemeSwitcher() {
  const { currentPlatform, actions } = usePlatformStore();

  if (!currentPlatform) return null;

  const handleModeChange = (mode: "light" | "dark" | "system") => {
    actions.updateTheme({ mode });
  };

  const handlePresetChange = (presetKey: string) => {
    const presetColors = getThemeColors(presetKey);
    actions.updateTheme({
      name: presetKey,
      colors: presetColors,
    });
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
    <div className="flex items-center space-x-2">
      {/* Theme Mode Buttons */}
      {(["light", "dark", "system"] as const).map((mode) => (
        <Button
          key={mode}
          variant={currentPlatform.theme.mode === mode ? "default" : "ghost"}
          size="sm"
          onClick={() => handleModeChange(mode)}
          className="w-9 h-9 p-0"
          title={`Switch to ${mode} mode`}
        >
          {getModeIcon(mode)}
        </Button>
      ))}

      {/* Quick Theme Presets */}
      <div className="flex items-center space-x-1 ml-2">
        {["default", "dark", "emerald", "rose"].map((preset) => (
          <button
            key={preset}
            onClick={() => handlePresetChange(preset)}
            className={`w-6 h-6 rounded-full border-2 transition-all ${
              currentPlatform.theme.name === preset
                ? "border-foreground scale-110"
                : "border-border hover:scale-105"
            }`}
            style={{ backgroundColor: getThemeColors(preset).primary }}
            title={`Switch to ${preset} theme`}
          />
        ))}
      </div>
    </div>
  );
}
