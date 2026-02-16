import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Calendar, Plus, Trash2, Check, AlertCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { API_BASE_URL } from "@/config/api";
import { fetchWithAuth } from "@/lib/api-utils";

const DAYS_OF_WEEK = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

interface TimeSlot {
    start: string;
    end: string;
}

interface Availability {
    [key: string]: TimeSlot[];
}

interface Agent {
    id: string;
    name: string;
    status: string;
}

interface ScheduledEvent {
    id: string;
    agent_id: string;
    agent_name: string;
    event_title: string;
    start_time: string;
    end_time: string;
    attendee_email: string;
    link?: string;
}

export default function OutlookCalendarConfig() {
    const { toast } = useToast();
    const { user } = useAuth();
    const [isConnected, setIsConnected] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [isInitialLoading, setIsInitialLoading] = useState(true);
    const [agents, setAgents] = useState<Agent[]>([]);
    const [selectedAgentIds, setSelectedAgentIds] = useState<string[]>([]);
    const [availability, setAvailability] = useState<Availability>({
        Sunday: [],
        Monday: [],
        Tuesday: [],
        Wednesday: [],
        Thursday: [],
        Friday: [],
        Saturday: [],
    });
    const [scheduledEvents, setScheduledEvents] = useState<ScheduledEvent[]>([]);
    const [selectedEventAgent, setSelectedEventAgent] = useState<string>("all");
    const [accessToken, setAccessToken] = useState<string>("");

    // Check if already connected and load configuration
    useEffect(() => {
        const loadInitialData = async () => {
            setIsInitialLoading(true);
            await Promise.all([checkConnection(), fetchAgents()]);
            setIsInitialLoading(false);
        };
        loadInitialData();
    }, []);

    // Fetch scheduled events when agents are loaded and connected
    useEffect(() => {
        if (isConnected && agents.length > 0) {
            fetchScheduledEvents();
        }
    }, [isConnected, agents]);

    // Check URL for OAuth callback with authorization code
    useEffect(() => {
        const urlParams = new URLSearchParams(window.location.search);
        const code = urlParams.get('code');
        const state = urlParams.get('state');

        if (code && state) {
            // Exchange code for tokens
            exchangeCodeForTokens(code, state);
        }
    }, []);

    const exchangeCodeForTokens = async (code: string, state: string) => {
        try {
            console.log('Exchanging code for tokens...');

            const response = await fetchWithAuth(`${API_BASE_URL}/api/outlook/exchange-code`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    code,
                    user_id: user?.user?.id,
                    redirect_uri: `${window.location.origin}/workflows/google-calendar`
                })
            });

            if (!response.ok) {
                const errorText = await response.text();
                throw new Error(`Failed to exchange code: ${errorText}`);
            }

            const data = await response.json();
            console.log('Token exchange response:', data);

            // API returns: { "message": "Google Calendar connected successfully", "agents_updated": count }
            if (data.message) {
                setIsConnected(true);

                toast({
                    title: "Success",
                    description: data.message,
                });

                // Clean URL
                window.history.replaceState({}, document.title, window.location.pathname);

                // Reload configuration to get the latest data
                checkConnection();
            }
        } catch (error: any) {
            console.error('Error exchanging code:', error);
            toast({
                title: "Error",
                description: error.message || "Failed to complete Outlook Calendar connection",
                variant: "destructive",
            });

            // Clean URL even on error
            window.history.replaceState({}, document.title, window.location.pathname);
        }
    };

    const checkConnection = async () => {
        try {
            console.log('Checking connection for user:', user?.user?.id);

            const response = await fetchWithAuth(
                `${API_BASE_URL}/api/plugins/outlook/configration?user_id=${user?.user?.id}`
            );

            console.log('Check connection response status:', response.status);

            if (response.ok) {
                const data = await response.json();
                console.log('Configuration data:', data);

                // Check if connected using has_credentials boolean from API
                if (data.has_credentials) {
                    setIsConnected(true);

                    if (data.credentials?.access_token) {
                        setAccessToken(data.credentials.access_token);
                    } else if (data.access_token) {
                        setAccessToken(data.access_token);
                    }

                    if (data.availability) {
                        // Merge API data with default structure to ensure all days exist
                        const mergedAvailability = {
                            Sunday: [],
                            Monday: [],
                            Tuesday: [],
                            Wednesday: [],
                            Thursday: [],
                            Friday: [],
                            Saturday: [],
                            ...data.availability
                        };
                        setAvailability(mergedAvailability);
                    }

                    if (data.agent_ids) {
                        setSelectedAgentIds(data.agent_ids);
                    }

                    // Events will be fetched by useEffect when agents are loaded
                } else {
                    console.log('No connection found in response');
                    setIsConnected(false);
                }
            } else {
                console.log('Configuration API returned non-OK status');
                setIsConnected(false);
            }
        } catch (error) {
            console.error("Error checking connection:", error);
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

    const fetchScheduledEvents = async () => {
        try {
            const response = await fetchWithAuth(
                `${API_BASE_URL}/api/reports/scheduled-events-outlook?user_id=${user?.user?.id}`
            );
            if (response.ok) {
                const data = await response.json();
                console.log('Scheduled events response:', data);

                // API returns: { "agent_id": [ { dateandtime, event_name, link, recipients }, ... ] }
                // Transform to flat array with agent info
                const eventsArray: ScheduledEvent[] = [];

                Object.keys(data).forEach(agentId => {
                    const agentEvents = data[agentId];
                    const agent = agents.find(a => a.id === agentId);

                    agentEvents.forEach((event: any, index: number) => {
                        eventsArray.push({
                            id: `${agentId}-${index}`,
                            agent_id: agentId,
                            agent_name: agent?.name || 'Unknown Agent',
                            event_title: event.event_name,
                            start_time: event.dateandtime,
                            end_time: event.dateandtime, // API doesn't provide end time
                            attendee_email: event.recipients,
                            link: event.link
                        });
                    });
                });

                console.log('Transformed events:', eventsArray);
                setScheduledEvents(eventsArray);
            }
        } catch (error) {
            console.error("Error fetching scheduled events:", error);
        }
    };

    const handleConnectGoogle = async () => {
        if (isConnected) {
            const confirmed = window.confirm("You are already connected. Do you want to reconnect?");
            if (!confirmed) return;
        }

        try {
            console.log('Requesting auth URL...');

            const response = await fetchWithAuth(`${API_BASE_URL}/api/outlook/auth-url`, {
                method: 'GET'
            });

            console.log('Response status:', response.status);

            if (!response.ok) {
                const errorText = await response.text();
                console.error('API Error:', errorText);
                throw new Error(`Failed to get auth URL: ${response.status} ${errorText}`);
            }

            const data = await response.json();
            console.log('API Response:', data);

            if (!data.url) {
                throw new Error('No url in response');
            }

            console.log('Opening URL:', data.url);
            window.open(data.url, '_blank');
        } catch (error: any) {
            console.error('Error in handleConnectGoogle:', error);
            toast({
                title: "Error",
                description: error.message || "Failed to connect to Outlook Calendar",
                variant: "destructive",
            });
        }
    };

    const addTimeSlot = (day: string) => {
        setAvailability(prev => ({
            ...prev,
            [day]: [...prev[day], { start: "09:00", end: "17:00" }]
        }));
    };

    const removeTimeSlot = (day: string, index: number) => {
        setAvailability(prev => ({
            ...prev,
            [day]: prev[day].filter((_, i) => i !== index)
        }));
    };

    const updateTimeSlot = (day: string, index: number, field: 'start' | 'end', value: string) => {
        setAvailability(prev => ({
            ...prev,
            [day]: prev[day].map((slot, i) =>
                i === index ? { ...slot, [field]: value } : slot
            )
        }));
    };

    const toggleAgent = (agentId: string) => {
        setSelectedAgentIds(prev =>
            prev.includes(agentId)
                ? prev.filter(id => id !== agentId)
                : [...prev, agentId]
        );
    };

    const handleSaveConfiguration = async () => {
        if (!isConnected) {
            toast({
                title: "Error",
                description: "Please connect Outlook Calendar first",
                variant: "destructive",
            });
            return;
        }

        if (selectedAgentIds.length === 0) {
            toast({
                title: "Error",
                description: "Please select at least one agent",
                variant: "destructive",
            });
            return;
        }

        setIsLoading(true);
        try {
            const response = await fetchWithAuth(`${API_BASE_URL}/api/plugins/outlook/configration`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    user_id: user?.user?.id,
                    agent_ids: selectedAgentIds,
                    availability,
                    credentials: {
                        access_token: accessToken
                    }
                })
            });

            if (response.ok) {
                toast({
                    title: "Success",
                    description: "Outlook Calendar connected successfully!",
                });

                // Refresh all sections with updated data
                await checkConnection();
                fetchScheduledEvents();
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

    const filteredEvents = selectedEventAgent === "all"
        ? scheduledEvents
        : scheduledEvents.filter(event => event.agent_id === selectedEventAgent);

    // Show loader while checking connection
    if (isInitialLoading) {
        return (
            <div className="space-y-6">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Outlook Calendar Integration</h1>
                    <p className="text-muted-foreground mt-2">
                        Connect your Outlook Calendar and configure availability for your agents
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
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Outlook Calendar Integration</h1>
                <p className="text-muted-foreground mt-2">
                    Connect your Outlook Calendar and configure availability for your agents
                </p>
            </div>

            {/* Connection Status */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Calendar className="h-5 w-5" />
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
                        <Button onClick={handleConnectGoogle}>
                            {isConnected ? "Reconnect" : "Connect Outlook Calendar"}
                        </Button>
                    </div>
                </CardContent>
            </Card>

            {/* Working Hours Configuration */}
            {isConnected && (
                <>
                    <Card>
                        <CardHeader>
                            <CardTitle>Working Hours</CardTitle>
                            <CardDescription>
                                Set your availability for each day of the week. You can add multiple time slots per day.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {DAYS_OF_WEEK.map(day => (
                                <div key={day} className="border rounded-lg p-4 space-y-3">
                                    <div className="flex items-center justify-between">
                                        <Label className="text-base font-semibold">{day}</Label>
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            onClick={() => addTimeSlot(day)}
                                        >
                                            <Plus className="h-4 w-4 mr-1" />
                                            Add Slot
                                        </Button>
                                    </div>

                                    {availability[day].length === 0 ? (
                                        <p className="text-sm text-muted-foreground">Unavailable</p>
                                    ) : (
                                        <div className="space-y-2">
                                            {availability[day].map((slot, index) => (
                                                <div key={index} className="flex items-center gap-2">
                                                    <Input
                                                        type="time"
                                                        value={slot.start}
                                                        onChange={(e) => updateTimeSlot(day, index, 'start', e.target.value)}
                                                        className="w-32"
                                                    />
                                                    <span className="text-muted-foreground">to</span>
                                                    <Input
                                                        type="time"
                                                        value={slot.end}
                                                        onChange={(e) => updateTimeSlot(day, index, 'end', e.target.value)}
                                                        className="w-32"
                                                    />
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="icon"
                                                        onClick={() => removeTimeSlot(day, index)}
                                                    >
                                                        <Trash2 className="h-4 w-4 text-destructive" />
                                                    </Button>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            ))}
                        </CardContent>
                    </Card>

                    {/* Agent Selection */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Select Agents</CardTitle>
                            <CardDescription>
                                Choose which agents should use this Google Calendar integration
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-2">
                                {agents.map(agent => (
                                    <div key={agent.id} className="flex items-center space-x-2">
                                        <Checkbox
                                            id={agent.id}
                                            checked={selectedAgentIds.includes(agent.id)}
                                            onCheckedChange={() => toggleAgent(agent.id)}
                                        />
                                        <Label htmlFor={agent.id} className="cursor-pointer">
                                            {agent.name}
                                            <Badge variant="outline" className="ml-2">
                                                {agent.status}
                                            </Badge>
                                        </Label>
                                    </div>
                                ))}
                                {agents.length === 0 && (
                                    <p className="text-sm text-muted-foreground">No agents available</p>
                                )}
                            </div>
                        </CardContent>
                    </Card>

                    {/* Save Button */}
                    <div className="flex justify-end">
                        <Button onClick={handleSaveConfiguration} disabled={isLoading} size="lg">
                            {isLoading ? "Saving..." : "Save Configuration"}
                        </Button>
                    </div>

                    {/* Scheduled Events */}
                    <Card>
                        <CardHeader>
                            <div className="flex items-center justify-between">
                                <div>
                                    <CardTitle>Scheduled Events</CardTitle>
                                    <CardDescription>View all calendar events created by your agents</CardDescription>
                                </div>
                                <Select value={selectedEventAgent} onValueChange={setSelectedEventAgent}>
                                    <SelectTrigger className="w-48">
                                        <SelectValue placeholder="Filter by agent" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Agents</SelectItem>
                                        {agents.filter(a => selectedAgentIds.includes(a.id)).map(agent => (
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
                                        <TableHead>Event Title</TableHead>
                                        <TableHead>Agent</TableHead>
                                        <TableHead>Attendee</TableHead>
                                        <TableHead>Date & Time</TableHead>
                                        <TableHead>Meeting Link</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {filteredEvents.length === 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={5} className="text-center text-muted-foreground">
                                                No scheduled events found
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        filteredEvents.map(event => (
                                            <TableRow key={event.id}>
                                                <TableCell className="font-medium">{event.event_title}</TableCell>
                                                <TableCell>{event.agent_name}</TableCell>
                                                <TableCell>{event.attendee_email}</TableCell>
                                                <TableCell>{new Date(event.start_time).toLocaleString()}</TableCell>
                                                <TableCell>
                                                    {event.link ? (
                                                        <a
                                                            href={event.link}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="text-blue-600 hover:underline"
                                                        >
                                                            Join Meeting
                                                        </a>
                                                    ) : (
                                                        <span className="text-muted-foreground">-</span>
                                                    )}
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
