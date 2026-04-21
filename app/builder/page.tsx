"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { usePlatformStore } from "../../store/platform-store";
import { BuilderInterface } from "../../features/builder/builder-interface";
import { ThemeProvider } from "../../components/theme-provider";

export default function BuilderPage() {
  const router = useRouter();
  const { currentPlatform } = usePlatformStore();

  useEffect(() => {
    // If no platform is selected, redirect to dashboard
    if (!currentPlatform) {
      router.push("/");
    }
  }, [currentPlatform, router]);

  if (!currentPlatform) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-foreground mb-2">
            No Platform Selected
          </h2>
          <p className="text-muted-foreground mb-4">
            Please select a platform from the dashboard to start building.
          </p>
          <button
            onClick={() => router.push("/")}
            className="bg-primary text-primary-foreground px-4 py-2 rounded-md hover:bg-primary/90"
          >
            Go to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <ThemeProvider>
      <BuilderInterface />
    </ThemeProvider>
  );
}
