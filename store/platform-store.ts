import { create } from "zustand";
import { devtools, persist } from "zustand/middleware";
import { nanoid } from "nanoid";
import type { Platform, Component, Theme, ApiBinding } from "../types";

interface HistoryState {
  past: Platform[];
  present: Platform;
  future: Platform[];
}

interface PlatformState {
  // Current platform data
  currentPlatform: Platform | null;
  platforms: Platform[];

  // History for undo/redo
  history: HistoryState | null;

  // Builder state
  selectedComponent: Component | null;
  previewMode: boolean;
  showGrid: boolean;
  zoom: number;

  // UI state
  isLoading: boolean;
  error: string | null;

  // Actions
  actions: {
    // Platform actions
    createPlatform: (name: string, description?: string) => void;
    loadPlatform: (platformId: string) => void;
    savePlatform: () => Promise<void>;
    updatePlatform: (updates: Partial<Platform>) => void;
    deletePlatform: (platformId: string) => void;
    clonePlatform: (platformId: string, newName: string) => void;

    // History actions
    undo: () => void;
    redo: () => void;
    canUndo: () => boolean;
    canRedo: () => boolean;

    // Component actions
    addComponent: (
      component: Omit<Component, "id">,
      containerId?: string
    ) => void;
    updateComponent: (componentId: string, updates: Partial<Component>) => void;
    deleteComponent: (componentId: string) => void;
    selectComponent: (component: Component | null) => void;
    moveComponent: (
      componentId: string,
      newPosition: { x: number; y: number }
    ) => void;
    duplicateComponent: (componentId: string) => void;

    // Layout actions
    updateLayout: (section: keyof Platform["layout"], updates: any) => void;
    toggleSection: (section: keyof Platform["layout"]) => void;

    // Theme actions
    updateTheme: (theme: Partial<Theme>) => void;

    // API actions
    addApiBinding: (apiBinding: Omit<ApiBinding, "id">) => void;
    updateApiBinding: (id: string, updates: Partial<ApiBinding>) => void;
    deleteApiBinding: (id: string) => void;

    // Builder state actions
    setPreviewMode: (enabled: boolean) => void;
    setShowGrid: (enabled: boolean) => void;
    setZoom: (zoom: number) => void;

    // Utility actions
    resetStore: () => void;
    setLoading: (loading: boolean) => void;
    setError: (error: string | null) => void;
  };
}

const createDefaultPlatform = (
  name: string,
  description?: string
): Platform => ({
  _id: nanoid(),
  userId: "temp-user", // Will be replaced with actual user ID
  name,
  description: description || "",
  layout: {
    header: {
      visible: true,
      sticky: false,
      components: [],
    },
    sidebar: {
      visible: true,
      position: "left",
      components: [],
    },
    body: {
      components: [],
    },
    footer: {
      visible: true,
      components: [],
    },
  },
  theme: {
    name: "default",
    colors: {
      primary: "#3b82f6",
      secondary: "#64748b",
      accent: "#8b5cf6",
      background: "#ffffff",
      foreground: "#0f172a",
      muted: "#f1f5f9",
      border: "#e2e8f0",
    },
    mode: "system",
    typography: {
      fontFamily: "Inter",
      fontSize: {
        sm: "0.875rem",
        base: "1rem",
        lg: "1.125rem",
        xl: "1.25rem",
        "2xl": "1.5rem",
      },
    },
    spacing: {
      padding: "1rem",
      margin: "0.5rem",
    },
  },
  components: [],
  apiBindings: [],
  settings: {
    isPublic: false,
    authRoles: ["admin", "editor", "viewer"],
  },
  published: false,
  version: "1.0.0",
});

const findComponentById = (
  components: Component[],
  id: string
): Component | null => {
  for (const component of components) {
    if (component.id === id) {
      return component;
    }
    if (component.children) {
      const found = findComponentById(component.children, id);
      if (found) return found;
    }
  }
  return null;
};

const updateComponentInArray = (
  components: Component[],
  id: string,
  updates: Partial<Component>
): Component[] => {
  return components.map((component) => {
    if (component.id === id) {
      return { ...component, ...updates };
    }
    if (component.children) {
      return {
        ...component,
        children: updateComponentInArray(component.children, id, updates),
      };
    }
    return component;
  });
};

const removeComponentFromArray = (
  components: Component[],
  id: string
): Component[] => {
  return components.filter((component) => {
    if (component.id === id) {
      return false;
    }
    if (component.children) {
      component.children = removeComponentFromArray(component.children, id);
    }
    return true;
  });
};

const addComponentToArray = (
  components: Component[],
  newComponent: Component,
  containerId?: string
): Component[] => {
  if (!containerId) {
    return [...components, newComponent];
  }

  return components.map((component) => {
    if (component.id === containerId) {
      return {
        ...component,
        children: [...(component.children || []), newComponent],
      };
    }
    if (component.children) {
      return {
        ...component,
        children: addComponentToArray(
          component.children,
          newComponent,
          containerId
        ),
      };
    }
    return component;
  });
};

// History management helpers
const createHistoryState = (platform: Platform): HistoryState => ({
  past: [],
  present: platform,
  future: [],
});

const pushToHistory = (
  history: HistoryState,
  newPresent: Platform
): HistoryState => ({
  past: [...history.past, history.present],
  present: newPresent,
  future: [],
});

const undo = (history: HistoryState): HistoryState => {
  if (history.past.length === 0) return history;

  const previous = history.past[history.past.length - 1];
  const newPast = history.past.slice(0, history.past.length - 1);

  return {
    past: newPast,
    present: previous,
    future: [history.present, ...history.future],
  };
};

const redo = (history: HistoryState): HistoryState => {
  if (history.future.length === 0) return history;

  const next = history.future[0];
  const newFuture = history.future.slice(1);

  return {
    past: [...history.past, history.present],
    present: next,
    future: newFuture,
  };
};

export const usePlatformStore = create<PlatformState>()(
  devtools(
    persist(
      (set, get) => ({
        // Initial state
        currentPlatform: null,
        platforms: [],
        history: null,
        selectedComponent: null,
        previewMode: false,
        showGrid: true,
        zoom: 100,
        isLoading: false,
        error: null,

        actions: {
          // Platform actions
          createPlatform: (name: string, description?: string) => {
            const newPlatform = createDefaultPlatform(name, description);
            set((state) => ({
              currentPlatform: newPlatform,
              platforms: [...state.platforms, newPlatform],
              history: createHistoryState(newPlatform),
              selectedComponent: null,
              error: null,
            }));
          },

          loadPlatform: (platformId: string) => {
            const { platforms } = get();
            const platform = platforms.find((p) => p._id === platformId);
            if (platform) {
              set({
                currentPlatform: platform,
                history: createHistoryState(platform),
                selectedComponent: null,
                error: null,
              });
            } else {
              set({ error: `Platform with ID ${platformId} not found` });
            }
          },

          savePlatform: async () => {
            const { currentPlatform } = get();
            if (!currentPlatform) return;

            set({ isLoading: true });
            try {
              // TODO: Implement actual API call
              set((state) => ({
                platforms: state.platforms.map((p) =>
                  p._id === currentPlatform._id ? currentPlatform : p
                ),
                isLoading: false,
                error: null,
              }));
            } catch (error) {
              set({
                error:
                  error instanceof Error
                    ? error.message
                    : "Failed to save platform",
                isLoading: false,
              });
            }
          },

          updatePlatform: (updates: Partial<Platform>) => {
            set((state) => {
              if (!state.currentPlatform || !state.history) return state;

              const updatedPlatform = { ...state.currentPlatform, ...updates };
              const newHistory = pushToHistory(state.history, updatedPlatform);

              return {
                currentPlatform: updatedPlatform,
                history: newHistory,
                platforms: state.platforms.map((p) =>
                  p._id === updatedPlatform._id ? updatedPlatform : p
                ),
              };
            });
          },

          deletePlatform: (platformId: string) => {
            set((state) => ({
              platforms: state.platforms.filter((p) => p._id !== platformId),
              currentPlatform:
                state.currentPlatform?._id === platformId
                  ? null
                  : state.currentPlatform,
              history:
                state.currentPlatform?._id === platformId
                  ? null
                  : state.history,
            }));
          },

          clonePlatform: (platformId: string, newName: string) => {
            const { platforms } = get();
            const platform = platforms.find((p) => p._id === platformId);
            if (platform) {
              const clonedPlatform = {
                ...platform,
                _id: nanoid(),
                name: newName,
                published: false,
              };
              set((state) => ({
                platforms: [...state.platforms, clonedPlatform],
              }));
            }
          },

          // History actions
          undo: () => {
            set((state) => {
              if (!state.history || state.history.past.length === 0)
                return state;

              const newHistory = undo(state.history);
              return {
                currentPlatform: newHistory.present,
                history: newHistory,
                platforms: state.platforms.map((p) =>
                  p._id === newHistory.present._id ? newHistory.present : p
                ),
              };
            });
          },

          redo: () => {
            set((state) => {
              if (!state.history || state.history.future.length === 0)
                return state;

              const newHistory = redo(state.history);
              return {
                currentPlatform: newHistory.present,
                history: newHistory,
                platforms: state.platforms.map((p) =>
                  p._id === newHistory.present._id ? newHistory.present : p
                ),
              };
            });
          },

          canUndo: () => {
            const { history } = get();
            return history ? history.past.length > 0 : false;
          },

          canRedo: () => {
            const { history } = get();
            return history ? history.future.length > 0 : false;
          },

          // Component actions with history
          addComponent: (
            component: Omit<Component, "id">,
            containerId?: string
          ) => {
            const newComponent = { ...component, id: nanoid() };

            set((state) => {
              if (!state.currentPlatform || !state.history) return state;

              let updatedPlatform = { ...state.currentPlatform };

              if (containerId) {
                // Add to specific container
                updatedPlatform.layout.body.components = addComponentToArray(
                  updatedPlatform.layout.body.components,
                  newComponent,
                  containerId
                );
              } else {
                // Add to body by default
                updatedPlatform.layout.body.components = [
                  ...updatedPlatform.layout.body.components,
                  newComponent,
                ];
              }

              const newHistory = pushToHistory(state.history, updatedPlatform);

              return {
                currentPlatform: updatedPlatform,
                history: newHistory,
                platforms: state.platforms.map((p) =>
                  p._id === updatedPlatform._id ? updatedPlatform : p
                ),
              };
            });
          },

          updateComponent: (
            componentId: string,
            updates: Partial<Component>
          ) => {
            set((state) => {
              if (!state.currentPlatform || !state.history) return state;

              const updatedPlatform = { ...state.currentPlatform };

              // Update in all layout sections
              updatedPlatform.layout.header.components = updateComponentInArray(
                updatedPlatform.layout.header.components,
                componentId,
                updates
              );
              updatedPlatform.layout.sidebar.components =
                updateComponentInArray(
                  updatedPlatform.layout.sidebar.components,
                  componentId,
                  updates
                );
              updatedPlatform.layout.body.components = updateComponentInArray(
                updatedPlatform.layout.body.components,
                componentId,
                updates
              );
              updatedPlatform.layout.footer.components = updateComponentInArray(
                updatedPlatform.layout.footer.components,
                componentId,
                updates
              );

              const newHistory = pushToHistory(state.history, updatedPlatform);

              return {
                currentPlatform: updatedPlatform,
                history: newHistory,
                platforms: state.platforms.map((p) =>
                  p._id === updatedPlatform._id ? updatedPlatform : p
                ),
                selectedComponent:
                  state.selectedComponent?.id === componentId
                    ? { ...state.selectedComponent, ...updates }
                    : state.selectedComponent,
              };
            });
          },

          deleteComponent: (componentId: string) => {
            set((state) => {
              if (!state.currentPlatform || !state.history) return state;

              const updatedPlatform = { ...state.currentPlatform };

              // Remove from all layout sections
              updatedPlatform.layout.header.components =
                removeComponentFromArray(
                  updatedPlatform.layout.header.components,
                  componentId
                );
              updatedPlatform.layout.sidebar.components =
                removeComponentFromArray(
                  updatedPlatform.layout.sidebar.components,
                  componentId
                );
              updatedPlatform.layout.body.components = removeComponentFromArray(
                updatedPlatform.layout.body.components,
                componentId
              );
              updatedPlatform.layout.footer.components =
                removeComponentFromArray(
                  updatedPlatform.layout.footer.components,
                  componentId
                );

              const newHistory = pushToHistory(state.history, updatedPlatform);

              return {
                currentPlatform: updatedPlatform,
                history: newHistory,
                platforms: state.platforms.map((p) =>
                  p._id === updatedPlatform._id ? updatedPlatform : p
                ),
                selectedComponent:
                  state.selectedComponent?.id === componentId
                    ? null
                    : state.selectedComponent,
              };
            });
          },

          selectComponent: (component: Component | null) => {
            set({ selectedComponent: component });
          },

          moveComponent: (
            componentId: string,
            newPosition: { x: number; y: number }
          ) => {
            get().actions.updateComponent(componentId, {
              position: { ...newPosition },
            });
          },

          duplicateComponent: (componentId: string) => {
            const { currentPlatform } = get();
            if (!currentPlatform) return;

            // Find component in all sections
            let componentToDuplicate: Component | null = null;
            const sections = [
              currentPlatform.layout.header.components,
              currentPlatform.layout.sidebar.components,
              currentPlatform.layout.body.components,
              currentPlatform.layout.footer.components,
            ];

            for (const section of sections) {
              componentToDuplicate = findComponentById(section, componentId);
              if (componentToDuplicate) break;
            }

            if (componentToDuplicate) {
              const duplicated = {
                ...componentToDuplicate,
                id: nanoid(),
                position: {
                  ...componentToDuplicate.position,
                  x: componentToDuplicate.position.x + 20,
                  y: componentToDuplicate.position.y + 20,
                },
              };
              get().actions.addComponent(duplicated);
            }
          },

          // Layout actions with history
          updateLayout: (section: keyof Platform["layout"], updates: any) => {
            set((state) => {
              if (!state.currentPlatform || !state.history) return state;

              const updatedPlatform = {
                ...state.currentPlatform,
                layout: {
                  ...state.currentPlatform.layout,
                  [section]: {
                    ...state.currentPlatform.layout[section],
                    ...updates,
                  },
                },
              };

              const newHistory = pushToHistory(state.history, updatedPlatform);

              return {
                currentPlatform: updatedPlatform,
                history: newHistory,
                platforms: state.platforms.map((p) =>
                  p._id === updatedPlatform._id ? updatedPlatform : p
                ),
              };
            });
          },

          toggleSection: (section: keyof Platform["layout"]) => {
            const { currentPlatform } = get();
            if (!currentPlatform) return;

            const currentSection = currentPlatform.layout[section] as any;
            get().actions.updateLayout(section, {
              visible: !currentSection.visible,
            });
          },

          // Theme actions with history
          updateTheme: (theme: Partial<Theme>) => {
            set((state) => {
              if (!state.currentPlatform || !state.history) return state;

              const updatedPlatform = {
                ...state.currentPlatform,
                theme: {
                  ...state.currentPlatform.theme,
                  ...theme,
                },
              };

              const newHistory = pushToHistory(state.history, updatedPlatform);

              return {
                currentPlatform: updatedPlatform,
                history: newHistory,
                platforms: state.platforms.map((p) =>
                  p._id === updatedPlatform._id ? updatedPlatform : p
                ),
              };
            });
          },

          // API actions with history
          addApiBinding: (apiBinding: Omit<ApiBinding, "id">) => {
            const newApiBinding = { ...apiBinding, id: nanoid() };

            set((state) => {
              if (!state.currentPlatform || !state.history) return state;

              const updatedPlatform = {
                ...state.currentPlatform,
                apiBindings: [
                  ...state.currentPlatform.apiBindings,
                  newApiBinding,
                ],
              };

              const newHistory = pushToHistory(state.history, updatedPlatform);

              return {
                currentPlatform: updatedPlatform,
                history: newHistory,
                platforms: state.platforms.map((p) =>
                  p._id === updatedPlatform._id ? updatedPlatform : p
                ),
              };
            });
          },

          updateApiBinding: (id: string, updates: Partial<ApiBinding>) => {
            set((state) => {
              if (!state.currentPlatform || !state.history) return state;

              const updatedPlatform = {
                ...state.currentPlatform,
                apiBindings: state.currentPlatform.apiBindings.map((api) =>
                  api.id === id ? { ...api, ...updates } : api
                ),
              };

              const newHistory = pushToHistory(state.history, updatedPlatform);

              return {
                currentPlatform: updatedPlatform,
                history: newHistory,
                platforms: state.platforms.map((p) =>
                  p._id === updatedPlatform._id ? updatedPlatform : p
                ),
              };
            });
          },

          deleteApiBinding: (id: string) => {
            set((state) => {
              if (!state.currentPlatform || !state.history) return state;

              const updatedPlatform = {
                ...state.currentPlatform,
                apiBindings: state.currentPlatform.apiBindings.filter(
                  (api) => api.id !== id
                ),
              };

              const newHistory = pushToHistory(state.history, updatedPlatform);

              return {
                currentPlatform: updatedPlatform,
                history: newHistory,
                platforms: state.platforms.map((p) =>
                  p._id === updatedPlatform._id ? updatedPlatform : p
                ),
              };
            });
          },

          // Builder state actions
          setPreviewMode: (enabled: boolean) => {
            set({ previewMode: enabled });
          },

          setShowGrid: (enabled: boolean) => {
            set({ showGrid: enabled });
          },

          setZoom: (zoom: number) => {
            set({ zoom: Math.max(25, Math.min(200, zoom)) });
          },

          // Utility actions
          resetStore: () => {
            set({
              currentPlatform: null,
              platforms: [],
              history: null,
              selectedComponent: null,
              previewMode: false,
              showGrid: true,
              zoom: 100,
              isLoading: false,
              error: null,
            });
          },

          setLoading: (loading: boolean) => {
            set({ isLoading: loading });
          },

          setError: (error: string | null) => {
            set({ error });
          },
        },
      }),
      {
        name: "platform-store",
        partialize: (state) => ({
          platforms: state.platforms,
          currentPlatform: state.currentPlatform,
        }),
      }
    ),
    { name: "platform-store" }
  )
);
