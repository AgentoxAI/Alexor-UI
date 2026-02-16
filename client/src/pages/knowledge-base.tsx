import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Plus, BookOpen, Trash2, RefreshCw } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { API_BASE_URL } from "@/config/api";
import { fetchWithAuth } from "@/lib/api-utils";
import { useAuth } from "@/hooks/use-auth";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface Agent {
    id: string;
    name: string;
    status: string;
    type: string;
    voice_id: string;
    tags: string[];
    created_at: string;
    rag_tool?: boolean;
}

export default function KnowledgeBasePage() {
    const { user } = useAuth();
    const [, setLocation] = useLocation();
    const { toast } = useToast();
    const queryClient = useQueryClient();
    const [selectedAgent, setSelectedAgent] = useState<Agent | null>(null);
    const [agentToDelete, setAgentToDelete] = useState<Agent | null>(null);
    const [countdown, setCountdown] = useState(20);

    // Fetch agents
    const { data: agentsData, isLoading, refetch } = useQuery({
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

    // Filter agents with rag_tool=true
    const ragAgents = agentsData?.items?.filter((agent: Agent) => agent.rag_tool === true) || [];

    // Auto-refresh every 20 seconds with countdown
    useEffect(() => {
        const countdownInterval = setInterval(() => {
            setCountdown((prev) => {
                if (prev <= 1) {
                    refetch();
                    return 20;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(countdownInterval);
    }, [refetch]);

    // Manual refresh handler
    const handleManualRefresh = () => {
        refetch();
        setCountdown(20);
        toast({
            title: "Refreshed",
            description: "Knowledge base data has been refreshed",
        });
    };

    // Delete mutation
    const deleteMutation = useMutation({
        mutationFn: async (agent: Agent) => {
            const token = user?.token;
            if (!token) throw new Error("No authentication token");

            const response = await fetch(
                `${API_BASE_URL}/api/documents/agent/${agent.id}`,
                {
                    method: "DELETE",
                    headers: {
                        "Authorization": `Bearer ${token}`,
                    },
                }
            );

            if (!response.ok) {
                const error = await response.text();
                throw new Error(error || "Delete failed");
            }

            return response.json();
        },
        onSuccess: (data, agent) => {
            toast({
                title: "Success",
                description: `Knowledge Base deleted for Agent ${agent.name}`,
            });
            // Refetch agents to update the list
            queryClient.invalidateQueries({ queryKey: ["agents", user?.user?.id] });
            setAgentToDelete(null);
        },
        onError: (error: Error) => {
            toast({
                title: "Delete Failed",
                description: error.message,
                variant: "destructive",
            });
            setAgentToDelete(null);
        },
    });

    const handleDeleteClick = (e: React.MouseEvent, agent: Agent) => {
        e.stopPropagation(); // Prevent row click
        setAgentToDelete(agent);
    };

    const confirmDelete = () => {
        if (agentToDelete) {
            deleteMutation.mutate(agentToDelete);
        }
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString("en-US", {
            year: "numeric",
            month: "short",
            day: "numeric",
        });
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
                        <BookOpen className="h-8 w-8" />
                        Knowledge Base
                    </h1>
                    <p className="text-muted-foreground mt-2">
                        Manage agents using knowledge base and RAG tools
                    </p>
                </div>
                <Button onClick={() => setLocation("/knowledge-base/create")}>
                    <Plus className="mr-2 h-4 w-4" />
                    Create Knowledge Base
                </Button>
            </div>

            <Card>
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <div>
                            <CardTitle>Agents with Knowledge Base</CardTitle>
                            <CardDescription>
                                Agents configured to use RAG (Retrieval-Augmented Generation) tools
                            </CardDescription>
                        </div>
                        <div className="flex items-center gap-3">
                            <div className="text-sm text-muted-foreground">
                                Next refresh in: <span className="font-medium text-primary">{countdown}s</span>
                            </div>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={handleManualRefresh}
                                disabled={isLoading}
                            >
                                <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
                                Refresh
                            </Button>
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    {isLoading ? (
                        <div className="flex items-center justify-center py-12">
                            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
                        </div>
                    ) : ragAgents.length === 0 ? (
                        <div className="text-center py-12">
                            <BookOpen className="mx-auto h-12 w-12 text-muted-foreground/50" />
                            <h3 className="mt-4 text-lg font-semibold">No Agents are using Knowledge Base</h3>
                            <p className="text-sm text-muted-foreground mt-2">
                                Create a knowledge base to get started
                            </p>
                        </div>
                    ) : (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Name</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead>Type</TableHead>
                                    <TableHead>Voice</TableHead>
                                    <TableHead>Tags</TableHead>
                                    <TableHead>Created At</TableHead>
                                    <TableHead className="w-[50px]"></TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {ragAgents.map((agent: Agent) => (
                                    <TableRow
                                        key={agent.id}
                                        className="cursor-pointer hover:bg-muted/50"
                                        onClick={() => setLocation(`/knowledge-base/create?agent_id=${agent.id}`)}
                                    >
                                        <TableCell className="font-medium">{agent.name}</TableCell>
                                        <TableCell>
                                            <Badge
                                                variant={agent.status === "Active" ? "default" : "secondary"}
                                            >
                                                {agent.status}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>{agent.type || "N/A"}</TableCell>
                                        <TableCell>{agent.voice_id}</TableCell>
                                        <TableCell>
                                            <div className="flex flex-wrap gap-1">
                                                {agent.tags && agent.tags.length > 0 ? (
                                                    agent.tags.map((tag, idx) => (
                                                        <Badge key={idx} variant="outline" className="text-xs">
                                                            {tag}
                                                        </Badge>
                                                    ))
                                                ) : (
                                                    <span className="text-muted-foreground text-sm">No tags</span>
                                                )}
                                            </div>
                                        </TableCell>
                                        <TableCell>{formatDate(agent.created_at)}</TableCell>
                                        <TableCell>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10"
                                                onClick={(e) => handleDeleteClick(e, agent)}
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    )}
                </CardContent>
            </Card>

            {/* Agent Details Modal */}
            <Dialog open={!!selectedAgent} onOpenChange={() => setSelectedAgent(null)}>
                <DialogContent className="max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>Agent Details</DialogTitle>
                        <DialogDescription>
                            Information about {selectedAgent?.name}
                        </DialogDescription>
                    </DialogHeader>
                    {selectedAgent && (
                        <div className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="text-sm font-medium text-muted-foreground">Name</label>
                                    <p className="text-sm mt-1">{selectedAgent.name}</p>
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-muted-foreground">Status</label>
                                    <p className="text-sm mt-1">
                                        <Badge variant={selectedAgent.status === "Active" ? "default" : "secondary"}>
                                            {selectedAgent.status}
                                        </Badge>
                                    </p>
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-muted-foreground">Type</label>
                                    <p className="text-sm mt-1">{selectedAgent.type || "N/A"}</p>
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-muted-foreground">Voice</label>
                                    <p className="text-sm mt-1">{selectedAgent.voice_id}</p>
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-muted-foreground">Created At</label>
                                    <p className="text-sm mt-1">{formatDate(selectedAgent.created_at)}</p>
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-muted-foreground">Agent ID</label>
                                    <p className="text-sm mt-1 font-mono text-xs">{selectedAgent.id}</p>
                                </div>
                            </div>
                            <div>
                                <label className="text-sm font-medium text-muted-foreground">Tags</label>
                                <div className="flex flex-wrap gap-1 mt-1">
                                    {selectedAgent.tags && selectedAgent.tags.length > 0 ? (
                                        selectedAgent.tags.map((tag, idx) => (
                                            <Badge key={idx} variant="outline">
                                                {tag}
                                            </Badge>
                                        ))
                                    ) : (
                                        <span className="text-muted-foreground text-sm">No tags</span>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}
                </DialogContent>
            </Dialog>

            {/* Delete Confirmation Dialog */}
            <AlertDialog open={!!agentToDelete} onOpenChange={() => setAgentToDelete(null)}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Delete Knowledge Base</AlertDialogTitle>
                        <AlertDialogDescription>
                            Are you sure you want to delete the knowledge base from agent <strong>{agentToDelete?.name}</strong>?<br></br>
                            This will remove all documents associated with this agent.<br></br> This action cannot be undone.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={confirmDelete}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                            disabled={deleteMutation.isPending}
                        >
                            {deleteMutation.isPending ? "Deleting..." : "Delete"}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
}
