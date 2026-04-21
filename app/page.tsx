"use client";

import { useState } from "react";
import { Plus, Eye, Edit, Copy, Trash2, Settings } from "lucide-react";
import { usePlatformStore } from "../store/platform-store";
import { Button } from "../components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../components/ui/dialog";
import { useRouter } from "next/navigation";
import { cn } from "../lib/utils";

export default function Dashboard() {
  const router = useRouter();
  const { platforms, actions } = usePlatformStore();
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [newPlatformName, setNewPlatformName] = useState("");
  const [newPlatformDescription, setNewPlatformDescription] = useState("");

  const handleCreatePlatform = () => {
    if (newPlatformName.trim()) {
      actions.createPlatform(newPlatformName, newPlatformDescription);
      setNewPlatformName("");
      setNewPlatformDescription("");
      setIsCreateModalOpen(false);
      // Navigate to builder with the new platform
      router.push("/builder");
    }
  };

  const handleEditPlatform = (platformId: string) => {
    actions.loadPlatform(platformId);
    router.push("/builder");
  };

  const handlePreviewPlatform = (platformId: string) => {
    router.push(`/preview/${platformId}`);
  };

  const handleClonePlatform = (platformId: string, currentName: string) => {
    const newName = prompt(
      "Enter name for cloned platform:",
      `${currentName} (Copy)`
    );
    if (newName) {
      actions.clonePlatform(platformId, newName);
    }
  };

  const handleDeletePlatform = (platformId: string, platformName: string) => {
    if (
      confirm(
        `Are you sure you want to delete "${platformName}"? This action cannot be undone.`
      )
    ) {
      actions.deletePlatform(platformId);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-card border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div>
              <h1 className="text-2xl font-bold text-foreground">
                Dynamic UI Platform
              </h1>
              <p className="text-sm text-muted-foreground">
                Build and manage your SaaS platforms
              </p>
            </div>
            <div className="flex space-x-4">
              <Button variant="outline" size="sm">
                <Settings className="w-4 h-4 mr-2" />
                Settings
              </Button>
              <Dialog
                open={isCreateModalOpen}
                onOpenChange={setIsCreateModalOpen}
              >
                <DialogTrigger asChild>
                  <Button size="sm">
                    <Plus className="w-4 h-4 mr-2" />
                    New Platform
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Create New Platform</DialogTitle>
                    <DialogDescription>
                      Start building your new SaaS platform with our
                      drag-and-drop builder.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="grid gap-4 py-4">
                    <div className="grid gap-2">
                      <Label htmlFor="name">Platform Name</Label>
                      <Input
                        id="name"
                        placeholder="Enter platform name..."
                        value={newPlatformName}
                        onChange={(e) => setNewPlatformName(e.target.value)}
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="description">
                        Description (Optional)
                      </Label>
                      <Input
                        id="description"
                        placeholder="Brief description of your platform..."
                        value={newPlatformDescription}
                        onChange={(e) =>
                          setNewPlatformDescription(e.target.value)
                        }
                      />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button
                      variant="outline"
                      onClick={() => setIsCreateModalOpen(false)}
                    >
                      Cancel
                    </Button>
                    <Button
                      onClick={handleCreatePlatform}
                      disabled={!newPlatformName.trim()}
                    >
                      Create Platform
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Total Platforms
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{platforms.length}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Published</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {platforms.filter((p) => p.published).length}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Drafts</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {platforms.filter((p) => !p.published).length}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Components</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {platforms.reduce((total, platform) => {
                  return (
                    total +
                    platform.layout.body.components.length +
                    platform.layout.header.components.length +
                    platform.layout.sidebar.components.length +
                    platform.layout.footer.components.length
                  );
                }, 0)}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Platforms Grid */}
        <div className="mb-6">
          <h2 className="text-lg font-semibold text-foreground mb-4">
            Your Platforms
          </h2>

          {platforms.length === 0 ? (
            <Card className="text-center py-12">
              <CardContent>
                <div className="mx-auto w-12 h-12 bg-muted rounded-lg flex items-center justify-center mb-4">
                  <Plus className="w-6 h-6 text-muted-foreground" />
                </div>
                <h3 className="text-lg font-medium text-foreground mb-2">
                  No platforms yet
                </h3>
                <p className="text-muted-foreground mb-6 max-w-sm mx-auto">
                  Get started by creating your first platform. Use our
                  drag-and-drop builder to create amazing SaaS applications
                  without coding.
                </p>
                <Button onClick={() => setIsCreateModalOpen(true)}>
                  <Plus className="w-4 h-4 mr-2" />
                  Create Your First Platform
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {platforms.map((platform) => (
                <Card
                  key={platform._id}
                  className="hover:shadow-lg transition-shadow"
                >
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="text-lg">
                          {platform.name}
                        </CardTitle>
                        {platform.description && (
                          <p className="text-sm text-muted-foreground mt-1">
                            {platform.description}
                          </p>
                        )}
                      </div>
                      <Badge
                        variant={platform.published ? "default" : "secondary"}
                      >
                        {platform.published ? "Published" : "Draft"}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between">
                      <div className="text-sm text-muted-foreground">
                        Version {platform.version}
                      </div>
                      <div className="flex space-x-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handlePreviewPlatform(platform._id!)}
                        >
                          <Eye className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleEditPlatform(platform._id!)}
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() =>
                            handleClonePlatform(platform._id!, platform.name)
                          }
                        >
                          <Copy className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() =>
                            handleDeletePlatform(platform._id!, platform.name)
                          }
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
