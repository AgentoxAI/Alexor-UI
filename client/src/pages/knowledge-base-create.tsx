import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation, useSearch } from "wouter";
import { ArrowLeft, Upload, X, Loader2, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { API_BASE_URL } from "@/config/api";
import { fetchWithAuth } from "@/lib/api-utils";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";

interface Agent {
    id: string;
    name: string;
    status: string;
    rag_tool?: boolean;
}

interface ExistingDocument {
    id: string;
    filename: string;
    file_url: string;
    description: string;
    agent_id: string;
    created_at: string;
}

export default function CreateKnowledgeBasePage() {
    const { user } = useAuth();
    const [, setLocation] = useLocation();
    const searchParams = useSearch();
    const { toast } = useToast();
    const queryClient = useQueryClient();

    // Get agent_id from URL query parameter
    const urlParams = new URLSearchParams(searchParams);
    const agentIdFromUrl = urlParams.get("agent_id");
    const isEditMode = !!agentIdFromUrl;

    const [files, setFiles] = useState<File[]>([]);
    const [description, setDescription] = useState("");
    const [selectedAgentId, setSelectedAgentId] = useState(agentIdFromUrl || "");
    const [selectedAgentName, setSelectedAgentName] = useState("");
    const [existingDocuments, setExistingDocuments] = useState<ExistingDocument[]>([]);

    // Fetch all agents
    const { data: agentsData, isLoading: agentsLoading } = useQuery({
        queryKey: ["agents", user?.user?.id],
        queryFn: async () => {
            const response = await fetchWithAuth(
                `${API_BASE_URL}/api/users/${user?.user?.id}/agents?page=1&per_page=100`
            );
            if (!response.ok) throw new Error("Failed to fetch agents");
            return response.json();
        },
        enabled: !!user?.user?.id,
    });

    // Filter agents based on mode:
    // - Create mode: show only agents with rag_tool=false (agents without knowledge base)
    // - Edit mode: show all agents (but dropdown is disabled anyway)
    const agents = isEditMode
        ? agentsData?.items || []
        : (agentsData?.items || []).filter((agent: Agent) => agent.rag_tool !== true);

    // Fetch existing documents if in edit mode
    const { data: documentsData, isLoading: documentsLoading, refetch: refetchDocuments } = useQuery({
        queryKey: ["documents", agentIdFromUrl],
        queryFn: async () => {
            const response = await fetchWithAuth(
                `${API_BASE_URL}/api/documents/${agentIdFromUrl}`
            );

            if (!response.ok) throw new Error("Failed to fetch documents");
            return response.json();
        },
        enabled: isEditMode && !!agentIdFromUrl && !!user?.token,
    });

    // Pre-populate form when documents are loaded
    useEffect(() => {
        if (documentsData?.data && documentsData.data.length > 0) {
            setExistingDocuments(documentsData.data);
            // Use description from first document
            setDescription(documentsData.data[0].description || "");
        }
    }, [documentsData]);

    // Refetch documents when entering edit mode from knowledge-base page
    useEffect(() => {
        if (isEditMode && agentIdFromUrl) {
            refetchDocuments();
        }
    }, [isEditMode, agentIdFromUrl]);

    // Set agent name when agent is selected or loaded
    useEffect(() => {
        if (selectedAgentId && agents.length > 0) {
            const agent = agents.find((a: Agent) => a.id === selectedAgentId);
            if (agent) {
                setSelectedAgentName(agent.name);
            }
        }
    }, [selectedAgentId, agents]);

    // Upload/Update mutation
    const saveMutation = useMutation({
        mutationFn: async () => {
            const formData = new FormData();
            formData.append("agent_id", selectedAgentId);
            formData.append("description", description);

            // Append all new files
            files.forEach((file) => {
                formData.append("files", file);
            });

            // For update mode, include existing files filenames
            if (isEditMode && existingDocuments.length > 0) {
                const existingFilenames = existingDocuments.map(doc => doc.filename);
                formData.append("existing_files", JSON.stringify(existingFilenames));
            }

            // Get bearer token
            const token = user?.token;
            if (!token) {
                throw new Error("No authentication token found");
            }

            const endpoint = `${API_BASE_URL}/api/documents/upload`;
            const method = isEditMode ? "PUT" : "POST";

            const uploadResponse = await fetch(endpoint, {
                method: method,
                headers: {
                    "Authorization": `Bearer ${token}`,
                },
                body: formData,
            });

            // fetchWithAuth handles 401 automatically, but we're using fetch here for FormData
            // So we need to handle 401 manually
            if (uploadResponse.status === 401) {
                localStorage.removeItem("user");
                sessionStorage.clear();
                window.location.href = "/auth";
                throw new Error("Session expired. Please login again.");
            }

            if (!uploadResponse.ok) {
                const error = await uploadResponse.text();
                throw new Error(error || "Save failed");
            }

            return uploadResponse.json();
        },
        onSuccess: () => {
            toast({
                title: "Success",
                description: isEditMode
                    ? "Knowledge Base Updated Successfully!"
                    : "Knowledge Base Created. Wait for 10 minutes for Agent to use this Knowledge Base.",
            });
            // Invalidate queries to refresh knowledge-base page
            queryClient.invalidateQueries({ queryKey: ["agents", user?.user?.id] });
            queryClient.invalidateQueries({ queryKey: ["documents", agentIdFromUrl] });
            setLocation("/knowledge-base");
        },
        onError: (error: Error) => {
            toast({
                title: isEditMode ? "Update Failed" : "Upload Failed",
                description: error.message,
                variant: "destructive",
            });
        },
    });

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            const newFiles = Array.from(e.target.files);
            const updatedFiles = [...files, ...newFiles];

            // Check total size (50MB = 50 * 1024 * 1024 bytes)
            const totalSize = updatedFiles.reduce((sum, file) => sum + file.size, 0);
            const maxSize = 50 * 1024 * 1024;

            if (totalSize > maxSize) {
                toast({
                    title: "File Size Limit Exceeded",
                    description: "Total file size must not exceed 50MB",
                    variant: "destructive",
                });
                return;
            }

            setFiles(updatedFiles);
        }
    };

    const removeFile = (index: number) => {
        setFiles(files.filter((_, i) => i !== index));
    };

    const removeExistingDocument = (docId: string) => {
        setExistingDocuments(existingDocuments.filter(doc => doc.id !== docId));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        // Validation
        if (files.length === 0 && existingDocuments.length === 0) {
            toast({
                title: "No Files Selected",
                description: "Please upload at least one document",
                variant: "destructive",
            });
            return;
        }

        if (!description.trim()) {
            toast({
                title: "Description Required",
                description: "Please provide a description for the knowledge base",
                variant: "destructive",
            });
            return;
        }

        if (!selectedAgentId) {
            toast({
                title: "Agent Required",
                description: "Please select an agent",
                variant: "destructive",
            });
            return;
        }

        saveMutation.mutate();
    };

    const totalSize = files.reduce((sum, file) => sum + file.size, 0);
    const totalSizeMB = (totalSize / (1024 * 1024)).toFixed(2);

    if (documentsLoading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6 max-w-3xl mx-auto">
            <div className="flex items-center gap-4">
                <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setLocation("/knowledge-base")}
                >
                    <ArrowLeft className="h-5 w-5" />
                </Button>
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">
                        {isEditMode ? "Edit Knowledge Base" : "Create Knowledge Base"}
                    </h1>
                    <p className="text-muted-foreground mt-1">
                        {isEditMode
                            ? "Update documents and configuration for your agent"
                            : "Upload documents and configure knowledge base for your agent"}
                    </p>
                </div>
            </div>

            <form onSubmit={handleSubmit}>
                <Card>
                    <CardHeader>
                        <CardTitle>Knowledge Base Configuration</CardTitle>
                        <CardDescription>
                            {isEditMode
                                ? "Modify existing documents and context"
                                : "Upload documents and provide context for your AI agent"}
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        {/* Existing Documents (Edit Mode Only) */}
                        {isEditMode && existingDocuments.length > 0 && (
                            <div className="space-y-2">
                                <Label>Existing Documents</Label>
                                <div className="space-y-2">
                                    {existingDocuments.map((doc) => (
                                        <div
                                            key={doc.id}
                                            className="flex items-center justify-between p-3 bg-muted rounded-md border"
                                        >
                                            <div className="flex items-center gap-3 flex-1 min-w-0">
                                                <FileText className="h-5 w-5 text-muted-foreground flex-shrink-0" />
                                                <div className="flex-1 min-w-0">
                                                    <p className="text-sm font-medium truncate">{doc.filename}</p>
                                                    <p className="text-xs text-muted-foreground">
                                                        Uploaded: {new Date(doc.created_at).toLocaleDateString()}
                                                    </p>
                                                </div>
                                            </div>
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="icon"
                                                onClick={() => removeExistingDocument(doc.id)}
                                            >
                                                <X className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* File Upload */}
                        <div className="space-y-2">
                            <Label>{isEditMode ? "Add More Documents" : "Upload Documents"}</Label>
                            <div className="border-2 border-dashed rounded-lg p-8 text-center hover:border-primary/50 transition-colors">
                                <Upload className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                                <div className="space-y-2">
                                    <p className="text-sm text-muted-foreground">
                                        Drag and drop files here, or click to browse
                                    </p>
                                    <p className="text-xs text-muted-foreground">
                                        Maximum total size: 50MB
                                    </p>
                                    <Input
                                        type="file"
                                        multiple
                                        onChange={handleFileChange}
                                        className="max-w-xs mx-auto cursor-pointer"
                                        accept=".pdf"
                                    />
                                </div>
                            </div>

                            {/* New File List */}
                            {files.length > 0 && (
                                <div className="mt-4 space-y-2">
                                    <div className="flex items-center justify-between">
                                        <p className="text-sm font-medium">
                                            {files.length} new file(s) selected
                                        </p>
                                        <p className="text-sm text-muted-foreground">
                                            Total: {totalSizeMB} MB / 50 MB
                                        </p>
                                    </div>
                                    <div className="space-y-2">
                                        {files.map((file, index) => (
                                            <div
                                                key={index}
                                                className="flex items-center justify-between p-2 bg-muted rounded-md"
                                            >
                                                <div className="flex-1 min-w-0">
                                                    <p className="text-sm font-medium truncate">{file.name}</p>
                                                    <p className="text-xs text-muted-foreground">
                                                        {(file.size / 1024).toFixed(2)} KB
                                                    </p>
                                                </div>
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="icon"
                                                    onClick={() => removeFile(index)}
                                                >
                                                    <X className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Description */}
                        <div className="space-y-2">
                            <Label htmlFor="description">Description of Knowledge Base</Label>
                            <Input
                                id="description"
                                placeholder="Use above documents when user asks about XYZ, Get info of XYZ from documents etc"
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                className="w-full"
                            />
                            <p className="text-xs text-muted-foreground">
                                Describe when and how the agent should use these documents
                            </p>
                        </div>

                        {/* Agent Selection */}
                        <div className="space-y-2">
                            <Label htmlFor="agent">Select Agent</Label>
                            <Select
                                value={selectedAgentId}
                                onValueChange={(value) => {
                                    setSelectedAgentId(value);
                                    const agent = agents.find((a: Agent) => a.id === value);
                                    setSelectedAgentName(agent?.name || "");
                                }}
                                disabled={isEditMode} // Disable in edit mode
                            >
                                <SelectTrigger id="agent">
                                    <SelectValue placeholder="Choose an agent" />
                                </SelectTrigger>
                                <SelectContent>
                                    {agentsLoading ? (
                                        <div className="p-2 text-center text-sm text-muted-foreground">
                                            Loading agents...
                                        </div>
                                    ) : agents.length === 0 ? (
                                        <div className="p-2 text-center text-sm text-muted-foreground">
                                            No agents available
                                        </div>
                                    ) : (
                                        agents.map((agent: Agent) => (
                                            <SelectItem key={agent.id} value={agent.id}>
                                                {agent.name}
                                            </SelectItem>
                                        ))
                                    )}
                                </SelectContent>
                            </Select>
                            {selectedAgentName && (
                                <p className="text-sm text-muted-foreground">
                                    Selected: <span className="font-medium">{selectedAgentName}</span>
                                </p>
                            )}
                        </div>

                        {/* Submit Button */}
                        <div className="flex justify-end gap-3 pt-4">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setLocation("/knowledge-base")}
                            >
                                Cancel
                            </Button>
                            <Button type="submit" disabled={saveMutation.isPending}>
                                {saveMutation.isPending && (
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                )}
                                {saveMutation.isPending
                                    ? isEditMode ? "Updating..." : "Uploading..."
                                    : isEditMode ? "Update Knowledge Base" : "Save Knowledge Base"}
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            </form>
        </div>
    );
}
