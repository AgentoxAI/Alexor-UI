import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Check, AlertCircle, X, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { API_BASE_URL } from "@/config/api";
import { fetchWithAuth } from "@/lib/api-utils";

// All available fields from API
const ALL_FIELDS = ["summary", "action_items", "red_flags", "abuses", "transcript"];

// Default fields that are always included
const DEFAULT_FIELDS = ["Name", "Phone", "Email", "Company", "Age", "City"];

interface Agent {
    id: string;
    name: string;
    status: string;
}

interface ZohoConfiguration {
    agent_id: string | null;
    agent_name?: string;
    fields: string[] | null;
    has_credentials: boolean;
}

interface Lead {
    id: string;
    agent_id: string;
    agent_name: string;
    date_time: string;
    zoho_link: string;
}

export default function ZohoConfig() {
    const { toast } = useToast();
    const { user } = useAuth();
    const [isConnected, setIsConnected] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [isInitialLoading, setIsInitialLoading] = useState(true);
    const [agents, setAgents] = useState<Agent[]>([]);
    const [selectedAgentId, setSelectedAgentId] = useState<string>("");
    const [selectedFields, setSelectedFields] = useState<string[]>([]);
    const [leads, setLeads] = useState<Lead[]>([]);
    const [selectedLeadAgent, setSelectedLeadAgent] = useState<string>("all");
    const [isDeleting, setIsDeleting] = useState(false);
    const [isConnecting, setIsConnecting] = useState(false);
    const [callRecordingsEnabled, setCallRecordingsEnabled] = useState(false);
    const [showAddonError, setShowAddonError] = useState(false);

    // Check if Call Recording add-on is enabled
    useEffect(() => {
        const saved = localStorage.getItem('callRecordingsEnabled');
        if (saved !== null) {
            setCallRecordingsEnabled(JSON.parse(saved));
        }
    }, []);

    // Check if already connected and load configuration
    useEffect(() => {
        const loadInitialData = async () => {
            setIsInitialLoading(true);
            await Promise.all([checkConnection(), fetchAgents()]);
            setIsInitialLoading(false);
        };
        loadInitialData();
    }, []);

    const checkConnection = async () => {
        try {
            console.log('Checking Zoho connection for user:', user?.user?.id);

            const response = await fetchWithAuth(
                `${API_BASE_URL}/api/plugins/zoho/configuration?user_id=${user?.user?.id}`
            );

            console.log('Check connection response status:', response.status);

            if (response.ok) {
                const data: ZohoConfiguration = await response.json();
                console.log('Zoho configuration data:', data);

                // Check if connected using has_credentials boolean from API
                if (data.has_credentials) {
                    setIsConnected(true);

                    // Populate fields if available
                    if (data.fields && Array.isArray(data.fields)) {
                        setSelectedFields(data.fields);
                    }

                    // Populate agent if available
                    if (data.agent_id) {
                        setSelectedAgentId(data.agent_id);
                    }
                } else {
                    console.log('No Zoho connection found in response');
                    setIsConnected(false);
                }
            } else {
                console.log('Configuration API returned non-OK status');
                setIsConnected(false);
            }
        } catch (error) {
            console.error("Error checking Zoho connection:", error);
            setIsConnected(false);
        }
    };

    const fetchAgents = async () => {
        try {
            const response = await fetchWithAuth(`${API_BASE_URL}/api/users/${user?.user?.id}/agents?page=1&per_page=100`);
            if (response.ok) {
                const data = await response.json();
                setAgents(data.items || []);
            }
        } catch (error) {
            console.error("Error fetching agents:", error);
        }
    };

    const handleConnectZoho = async () => {
        if (isConnected) {
            const confirmed = window.confirm("You are already connected. Do you want to reconnect?");
            if (!confirmed) return;
        }

        setIsConnecting(true);
        try {
            const response = await fetchWithAuth(
                `${API_BASE_URL}/api/integrations/zoho/configure`,
                {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        user_id: user?.user?.id
                    })
                }
            );

            if (!response.ok) {
                throw new Error('Failed to initiate Zoho connection');
            }

            const data = await response.json();
            console.log('Zoho auth response:', data);

            if (data.auth_url) {
                // Open auth URL in new tab
                window.open(data.auth_url, '_blank');

                // Redirect current page to /workflows
                toast({
                    title: "Redirecting",
                    description: "Please complete the authorization in the new tab, then return to workflows page.",
                });

                // Small delay to show toast, then redirect
                setTimeout(() => {
                    window.location.href = '/workflows';
                }, 1500);
            } else {
                throw new Error('No auth URL received from server');
            }
        } catch (error: any) {
            console.error('Error connecting Zoho:', error);
            toast({
                title: "Error",
                description: error.message || "Failed to connect to Zoho CRM",
                variant: "destructive",
            });
            setIsConnecting(false);
        }
    };

    const handleAddField = (field: string) => {
        // Check if Call Recording add-on is enabled
        if (!callRecordingsEnabled) {
            setShowAddonError(true);
            toast({
                title: "Add-on Required",
                description: (
                    <span>
                        You need to enable <span className="text-blue-600 font-semibold">'Call Recording add-on'</span> from settings page.
                    </span>
                ),
                variant: "destructive",
            });
            return;
        }

        if (!selectedFields.includes(field)) {
            setSelectedFields([...selectedFields, field]);
            setShowAddonError(false);
        }
    };

    const handleRemoveField = (field: string) => {
        setSelectedFields(selectedFields.filter(f => f !== field));
    };

    const handleSaveConfiguration = async () => {
        if (!isConnected) {
            toast({
                title: "Error",
                description: "Please connect Zoho CRM first",
                variant: "destructive",
            });
            return;
        }

        if (!selectedAgentId) {
            toast({
                title: "Error",
                description: "Please select an agent",
                variant: "destructive",
            });
            return;
        }

        setIsLoading(true);
        try {
            const response = await fetchWithAuth(
                `${API_BASE_URL}/api/integrations/zoho/fields/${user?.user?.id}`,
                {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        agent_id: selectedAgentId,
                        fields: selectedFields
                    })
                }
            );

            if (response.ok) {
                toast({
                    title: "Success",
                    description: "Configuration saved successfully!",
                });

                // Refresh configuration
                await checkConnection();
            } else {
                throw new Error('Failed to save configuration');
            }
        } catch (error: any) {
            toast({
                title: "Error",
                description: error.message,
                variant: "destructive",
            });
        } finally {
            setIsLoading(false);
        }
    };

    const handleDeleteIntegration = async () => {
        const confirmed = window.confirm(
            "Are you sure you want to delete Zoho CRM integration? This will remove all configurations."
        );
        if (!confirmed) return;

        setIsDeleting(true);
        try {
            const response = await fetchWithAuth(
                `${API_BASE_URL}/api/integrations/zoho/configure`,
                {
                    method: 'DELETE',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        user_id: user?.user?.id
                    })
                }
            );

            if (response.ok) {
                toast({
                    title: "Success",
                    description: "Zoho CRM integration deleted successfully",
                });

                // Reset state
                setIsConnected(false);
                setSelectedAgentId("");
                setSelectedFields([]);

                // Scroll to top
                window.scrollTo({ top: 0, behavior: 'smooth' });
            } else {
                throw new Error('Failed to delete integration');
            }
        } catch (error: any) {
            toast({
                title: "Error",
                description: error.message,
                variant: "destructive",
            });
        } finally {
            setIsDeleting(false);
        }
    };

    const availableFields = ALL_FIELDS.filter(field => !selectedFields.includes(field));
    const filteredLeads = selectedLeadAgent === "all"
        ? leads
        : leads.filter(lead => lead.agent_id === selectedLeadAgent);

    // Show loader while checking connection
    if (isInitialLoading) {
        return (
            <div className="space-y-6">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Zoho CRM Integration</h1>
                    <p className="text-muted-foreground mt-2">
                        Connect your Zoho CRM and configure lead creation settings
                    </p>
                </div>
                <Card>
                    <CardContent className="flex items-center justify-center py-12">
                        <div className="text-center space-y-3">
                            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
                            <p className="text-muted-foreground">Loading configuration...</p>
                        </div>
                    </CardContent>
                </Card>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Zoho CRM Integration</h1>
                    <p className="text-muted-foreground mt-2">
                        Connect your Zoho CRM and configure lead creation settings
                    </p>
                </div>
                {isConnected && (
                    <Button
                        variant="destructive"
                        onClick={handleDeleteIntegration}
                        disabled={isDeleting}
                    >
                        <Trash2 className="h-4 w-4 mr-2" />
                        {isDeleting ? "Deleting..." : "Delete Zoho from Agents"}
                    </Button>
                )}
            </div>

            {/* Connection Status */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        Connection Status
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            {isConnected ? (
                                <>
                                    <Check className="h-5 w-5 text-green-500" />
                                    <Badge variant="default" className="bg-green-500">Connected</Badge>
                                </>
                            ) : (
                                <>
                                    <AlertCircle className="h-5 w-5 text-yellow-500" />
                                    <Badge variant="secondary">Not Connected</Badge>
                                </>
                            )}
                        </div>
                        <Button onClick={handleConnectZoho} disabled={isConnecting}>
                            {isConnecting ? "Connecting..." : (isConnected ? "Reconnect" : "Connect Zoho CRM")}
                        </Button>
                    </div>
                </CardContent>
            </Card>

            {/* Field Selection */}
            {isConnected && (
                <>
                    <Card>
                        <CardHeader>
                            <CardTitle>Lead Description Fields</CardTitle>
                            <CardDescription>
                                Select which fields to include in the Zoho lead description
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {/* Default Fields */}
                            <div>
                                <Label className="text-sm font-medium mb-2 block">Default Fields (Always Included)</Label>
                                <div className="flex flex-wrap gap-2">
                                    {DEFAULT_FIELDS.map(field => (
                                        <Badge key={field} variant="secondary" className="px-3 py-1">
                                            {field}
                                        </Badge>
                                    ))}
                                </div>
                            </div>

                            {/* Selected Additional Fields */}
                            <div>
                                <Label className="text-sm font-medium mb-2 block">Additional Fields</Label>
                                {selectedFields.length > 0 && (
                                    <div className="flex flex-wrap gap-2 mb-3">
                                        {selectedFields.map(field => (
                                            <Badge
                                                key={field}
                                                variant="default"
                                                className="px-3 py-1 flex items-center gap-1 cursor-pointer hover:bg-primary/80"
                                            >
                                                {field}
                                                <X
                                                    className="h-3 w-3 ml-1"
                                                    onClick={() => handleRemoveField(field)}
                                                />
                                            </Badge>
                                        ))}
                                    </div>
                                )}

                                {/* Dropdown for adding fields */}
                                <Select onValueChange={handleAddField} value="">
                                    <SelectTrigger className="w-full">
                                        <SelectValue placeholder="Select fields to add..." />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {availableFields.length === 0 ? (
                                            <div className="px-2 py-1.5 text-sm text-muted-foreground">
                                                All fields selected
                                            </div>
                                        ) : (
                                            availableFields.map(field => (
                                                <SelectItem key={field} value={field}>
                                                    {field}
                                                </SelectItem>
                                            ))
                                        )}
                                    </SelectContent>
                                </Select>

                                {/* Warning message when add-on is not enabled */}
                                {!callRecordingsEnabled && (
                                    <div className="flex items-start gap-2 p-3 bg-yellow-50 dark:bg-yellow-950/20 border border-yellow-200 dark:border-yellow-900 rounded-md">
                                        <AlertCircle className="h-4 w-4 text-yellow-600 dark:text-yellow-500 mt-0.5 flex-shrink-0" />
                                        <p className="text-sm text-yellow-800 dark:text-yellow-200">
                                            You need to enable <span className="text-blue-600 dark:text-blue-400 font-semibold">'Call Recording add-on'</span> from settings page to select additional fields.
                                        </p>
                                    </div>
                                )}
                            </div>
                        </CardContent>
                    </Card>

                    {/* Agent Selection */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Select Agent</CardTitle>
                            <CardDescription>
                                Choose which agent should use this Zoho CRM integration
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Select value={selectedAgentId} onValueChange={setSelectedAgentId}>
                                <SelectTrigger className="w-full">
                                    <SelectValue placeholder="Select an agent..." />
                                </SelectTrigger>
                                <SelectContent>
                                    {agents.map(agent => (
                                        <SelectItem key={agent.id} value={agent.id}>
                                            {agent.name}
                                            <Badge variant="outline" className="ml-2">
                                                {agent.status}
                                            </Badge>
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            {agents.length === 0 && (
                                <p className="text-sm text-muted-foreground mt-2">No agents available</p>
                            )}
                        </CardContent>
                    </Card>

                    {/* Save Button */}
                    <div className="flex justify-end">
                        <Button onClick={handleSaveConfiguration} disabled={isLoading} size="lg">
                            {isLoading ? "Saving..." : "Save Configuration"}
                        </Button>
                    </div>

                    {/* Leads Table */}
                    <Card>
                        <CardHeader>
                            <div className="flex items-center justify-between">
                                <div>
                                    <CardTitle>Created Leads</CardTitle>
                                    <CardDescription>View all Zoho leads created by your agents</CardDescription>
                                </div>
                                <Select value={selectedLeadAgent} onValueChange={setSelectedLeadAgent}>
                                    <SelectTrigger className="w-48">
                                        <SelectValue placeholder="Filter by agent" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Agents</SelectItem>
                                        {agents.map(agent => (
                                            <SelectItem key={agent.id} value={agent.id}>
                                                {agent.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Lead ID</TableHead>
                                        <TableHead>Agent</TableHead>
                                        <TableHead>Date & Time</TableHead>
                                        <TableHead>Zoho Lead Link</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {filteredLeads.length === 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={4} className="text-center text-muted-foreground">
                                                No leads found
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        filteredLeads.map(lead => (
                                            <TableRow key={lead.id}>
                                                <TableCell className="font-medium">{lead.id}</TableCell>
                                                <TableCell>{lead.agent_name}</TableCell>
                                                <TableCell>{new Date(lead.date_time).toLocaleString()}</TableCell>
                                                <TableCell>
                                                    <a
                                                        href={lead.zoho_link}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="text-blue-600 hover:underline"
                                                    >
                                                        View Lead
                                                    </a>
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    )}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                </>
            )}
        </div>
    );
}
