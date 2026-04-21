import { z } from "zod";

// Component type for recursive reference
export type Component = {
  id: string;
  type:
    | "heading"
    | "paragraph"
    | "image"
    | "video"
    | "avatar"
    | "navbar"
    | "breadcrumb"
    | "menu"
    | "textfield"
    | "select"
    | "checkbox"
    | "radio"
    | "toggle"
    | "card"
    | "table"
    | "badge"
    | "accordion"
    | "button"
    | "icon"
    | "modal"
    | "drawer"
    | "tooltip"
    | "grid"
    | "flex"
    | "stack";
  position: {
    x: number;
    y: number;
    width?: number;
    height?: number;
  };
  props: Record<string, any>;
  children?: Component[];
  visibility?: {
    enabled?: boolean;
    roles?: string[];
    conditions?: Record<string, any>;
  };
  behavior?: {
    onClick?: string;
    onHover?: string;
    onSubmit?: string;
    apiBinding?: string;
  };
  validation?: Record<string, any>;
};

// Component Schema with proper recursive typing
export const ComponentSchema: z.ZodType<Component> = z.object({
  id: z.string(),
  type: z.enum([
    "heading",
    "paragraph",
    "image",
    "video",
    "avatar",
    "navbar",
    "breadcrumb",
    "menu",
    "textfield",
    "select",
    "checkbox",
    "radio",
    "toggle",
    "card",
    "table",
    "badge",
    "accordion",
    "button",
    "icon",
    "modal",
    "drawer",
    "tooltip",
    "grid",
    "flex",
    "stack",
  ]),
  position: z.object({
    x: z.number(),
    y: z.number(),
    width: z.number().optional(),
    height: z.number().optional(),
  }),
  props: z.record(z.any()),
  children: z.array(z.lazy(() => ComponentSchema)).optional(),
  visibility: z
    .object({
      enabled: z.boolean().optional(),
      roles: z.array(z.string()).optional(),
      conditions: z.record(z.any()).optional(),
    })
    .optional(),
  behavior: z
    .object({
      onClick: z.string().optional(),
      onHover: z.string().optional(),
      onSubmit: z.string().optional(),
      apiBinding: z.string().optional(),
    })
    .optional(),
  validation: z.record(z.any()).optional(),
});

// Layout Schema
export const LayoutSchema = z.object({
  header: z.object({
    visible: z.boolean().default(true),
    sticky: z.boolean().default(false),
    components: z.array(ComponentSchema),
  }),
  sidebar: z.object({
    visible: z.boolean().default(true),
    position: z.enum(["left", "right"]).default("left"),
    components: z.array(ComponentSchema),
  }),
  body: z.object({
    components: z.array(ComponentSchema),
  }),
  footer: z.object({
    visible: z.boolean().default(true),
    components: z.array(ComponentSchema),
  }),
  modals: z.array(ComponentSchema).optional(),
  fabs: z.array(ComponentSchema).optional(),
});

// Theme Schema
export const ThemeSchema = z.object({
  name: z.string(),
  colors: z.object({
    primary: z.string(),
    secondary: z.string(),
    accent: z.string(),
    background: z.string(),
    foreground: z.string(),
    muted: z.string(),
    border: z.string(),
  }),
  mode: z.enum(["light", "dark", "system"]).default("system"),
  typography: z.object({
    fontFamily: z.string().default("Inter"),
    fontSize: z.object({
      sm: z.string().default("0.875rem"),
      base: z.string().default("1rem"),
      lg: z.string().default("1.125rem"),
      xl: z.string().default("1.25rem"),
      "2xl": z.string().default("1.5rem"),
    }),
  }),
  spacing: z.object({
    padding: z.string().default("1rem"),
    margin: z.string().default("0.5rem"),
  }),
  animations: z
    .object({
      entrance: z.string().optional(),
      exit: z.string().optional(),
      hover: z.string().optional(),
    })
    .optional(),
});

// API Schema
export const ApiSchema = z.object({
  id: z.string(),
  name: z.string(),
  endpoint: z.string(),
  method: z.enum(["GET", "POST", "PUT", "PATCH", "DELETE"]),
  headers: z.record(z.string()).optional(),
  requestMapping: z.record(z.any()).optional(),
  responseMapping: z.record(z.any()).optional(),
  mockResponse: z.any().optional(),
  authRequired: z.boolean().default(false),
});

// Main Platform Schema
export const PlatformSchema = z.object({
  _id: z.string().optional(),
  userId: z.string(),
  name: z.string().min(1, "Platform name is required"),
  description: z.string().optional(),
  layout: LayoutSchema,
  theme: ThemeSchema,
  components: z.array(ComponentSchema),
  apiBindings: z.array(ApiSchema),
  settings: z
    .object({
      isPublic: z.boolean().default(false),
      authRoles: z.array(z.string()).default(["admin", "editor", "viewer"]),
      seoMetadata: z
        .object({
          title: z.string().optional(),
          description: z.string().optional(),
          favicon: z.string().optional(),
        })
        .optional(),
      customCSS: z.string().optional(),
      customJS: z.string().optional(),
      webhooks: z
        .array(
          z.object({
            event: z.string(),
            url: z.string(),
          })
        )
        .optional(),
    })
    .optional(),
  published: z.boolean().default(false),
  version: z.string().default("1.0.0"),
  createdAt: z.date().optional(),
  updatedAt: z.date().optional(),
});

// Type exports
export type Layout = z.infer<typeof LayoutSchema>;
export type Theme = z.infer<typeof ThemeSchema>;
export type ApiBinding = z.infer<typeof ApiSchema>;
export type Platform = z.infer<typeof PlatformSchema>;
