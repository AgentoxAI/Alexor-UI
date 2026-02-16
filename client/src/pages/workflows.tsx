import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Search } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { useLocation } from "wouter";
import { API_BASE_URL } from "@/config/api";
import { fetchWithAuth } from "@/lib/api-utils";

interface IntegrationTool {
    id: string;
    name: string;
    description: string;
    icon: string;
    category: string;
}

const integrationTools: IntegrationTool[] = [
    { id: "n8n", name: "n8n", description: "Workflow automation platform for technical teams", icon: "🔄", category: "Automation" },
    { id: "ghl", name: "GoHighLevel", description: "All-in-one marketing and CRM platform", icon: "📊", category: "CRM" },
    { id: "calendar", name: "Google Calendar", description: "Schedule and manage appointments", icon: "📅", category: "Calendar" },
    { id: "outlook", name: "Microsoft Calendar", description: "Outlook calendar integration for scheduling", icon: "📆", category: "Calendar" },
    { id: "zapier", name: "Zapier", description: "Connect your apps and automate workflows", icon: "⚡", category: "Automation" },
    { id: "make", name: "Make", description: "Visual platform for building integrations", icon: "🔧", category: "Automation" },
    { id: "slack", name: "Slack", description: "Team communication and collaboration", icon: "💬", category: "Communication" },
    { id: "discord", name: "Discord", description: "Voice, video, and text communication", icon: "🎮", category: "Communication" },
    { id: "telegram", name: "Telegram", description: "Fast and secure messaging", icon: "✈️", category: "Communication" },
    { id: "whatsapp", name: "WhatsApp Business", description: "Business messaging platform", icon: "📱", category: "Communication" },
    { id: "hubspot", name: "HubSpot", description: "Inbound marketing and sales platform", icon: "🎯", category: "CRM" },
    { id: "salesforce", name: "Salesforce", description: "Customer relationship management", icon: "☁️", category: "CRM" },
    { id: "pipedrive", name: "Pipedrive", description: "Sales CRM and pipeline management", icon: "🔵", category: "CRM" },
    { id: "zoho", name: "Zoho CRM", description: "Complete customer relationship management", icon: "🟠", category: "CRM" },
    { id: "mailchimp", name: "Mailchimp", description: "Email marketing and automation", icon: "📧", category: "Marketing" },
    { id: "sendgrid", name: "SendGrid", description: "Email delivery and marketing platform", icon: "📮", category: "Marketing" },
    { id: "stripe", name: "Stripe", description: "Payment processing platform", icon: "💳", category: "Payment" },
    { id: "paypal", name: "PayPal", description: "Online payment solutions", icon: "💰", category: "Payment" },
    { id: "shopify", name: "Shopify", description: "E-commerce platform", icon: "🛒", category: "E-commerce" },
    { id: "woocommerce", name: "WooCommerce", description: "WordPress e-commerce plugin", icon: "🛍️", category: "E-commerce" },
    { id: "airtable", name: "Airtable", description: "Collaborative database platform", icon: "📋", category: "Database" },
    { id: "notion", name: "Notion", description: "All-in-one workspace", icon: "📝", category: "Productivity" },
    { id: "asana", name: "Asana", description: "Project management and collaboration", icon: "✅", category: "Project Management" },
    { id: "trello", name: "Trello", description: "Visual project management boards", icon: "📌", category: "Project Management" },
    { id: "jira", name: "Jira", description: "Issue and project tracking", icon: "🔷", category: "Project Management" },
    { id: "monday", name: "Monday.com", description: "Work operating system", icon: "🗓️", category: "Project Management" },
    { id: "clickup", name: "ClickUp", description: "All-in-one productivity platform", icon: "⬆️", category: "Project Management" },
    { id: "github", name: "GitHub", description: "Code hosting and collaboration", icon: "🐙", category: "Development" },
    { id: "gitlab", name: "GitLab", description: "DevOps platform", icon: "🦊", category: "Development" },
    { id: "bitbucket", name: "Bitbucket", description: "Git repository management", icon: "🪣", category: "Development" },
    { id: "aws", name: "AWS", description: "Amazon Web Services cloud platform", icon: "☁️", category: "Cloud" },
    { id: "gcp", name: "Google Cloud", description: "Google Cloud Platform", icon: "🌐", category: "Cloud" },
    { id: "azure", name: "Microsoft Azure", description: "Cloud computing services", icon: "🔷", category: "Cloud" },
    { id: "dropbox", name: "Dropbox", description: "Cloud storage and file sharing", icon: "📦", category: "Storage" },
    { id: "gdrive", name: "Google Drive", description: "Cloud storage and collaboration", icon: "💾", category: "Storage" },
    { id: "onedrive", name: "OneDrive", description: "Microsoft cloud storage", icon: "☁️", category: "Storage" },
    { id: "zoom", name: "Zoom", description: "Video conferencing platform", icon: "📹", category: "Communication" },
    { id: "teams", name: "Microsoft Teams", description: "Collaboration and communication", icon: "👥", category: "Communication" },
    { id: "meet", name: "Google Meet", description: "Video meetings and conferencing", icon: "🎥", category: "Communication" },
    { id: "calendly", name: "Calendly", description: "Scheduling automation platform", icon: "📆", category: "Calendar" },
    { id: "acuity", name: "Acuity Scheduling", description: "Online appointment scheduling", icon: "⏰", category: "Calendar" },
    { id: "typeform", name: "Typeform", description: "Online forms and surveys", icon: "📝", category: "Forms" },
    { id: "jotform", name: "JotForm", description: "Form builder platform", icon: "📄", category: "Forms" },
    { id: "surveymonkey", name: "SurveyMonkey", description: "Survey creation and analysis", icon: "📊", category: "Forms" },
    { id: "intercom", name: "Intercom", description: "Customer messaging platform", icon: "💭", category: "Support" },
    { id: "zendesk", name: "Zendesk", description: "Customer service and support", icon: "🎫", category: "Support" },
    { id: "freshdesk", name: "Freshdesk", description: "Customer support software", icon: "🆘", category: "Support" },
    { id: "twilio", name: "Twilio", description: "Communication APIs", icon: "📞", category: "Communication" },
    { id: "sendbird", name: "Sendbird", description: "In-app messaging platform", icon: "💬", category: "Communication" },
    { id: "firebase", name: "Firebase", description: "Google's app development platform", icon: "🔥", category: "Development" },
    { id: "supabase", name: "Supabase", description: "Open source Firebase alternative", icon: "⚡", category: "Development" },
];

export default function Workflows() {
    const [searchQuery, setSearchQuery] = useState("");
    const { toast } = useToast();
    const { user } = useAuth();
    const [, setLocation] = useLocation();
    const [configuredPlugins, setConfiguredPlugins] = useState<string[]>([]);
    const [statusFilter, setStatusFilter] = useState<"all" | "configured" | "not-configured">("all");

    useEffect(() => {
        fetchConfiguredPlugins();
    }, []);

    const fetchConfiguredPlugins = async () => {
        try {
            const response = await fetchWithAuth(
                `${API_BASE_URL}/api/user/${user?.user?.id}/plugins`
            );
            if (response.ok) {
                const data = await response.json();
                setConfiguredPlugins(data.configured_plugins || []);
            }
        } catch (error) {
            console.error("Error fetching configured plugins:", error);
        }
    };

    const isPluginConfigured = (pluginId: string) => {
        return configuredPlugins.includes(pluginId);
    };

    const filteredTools = integrationTools.filter(
        (tool) => {
            // Search filter
            const matchesSearch =
                tool.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                tool.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                tool.category.toLowerCase().includes(searchQuery.toLowerCase());

            // Status filter
            const matchesStatus =
                statusFilter === "all" ||
                (statusFilter === "configured" && isPluginConfigured(tool.id)) ||
                (statusFilter === "not-configured" && !isPluginConfigured(tool.id));

            return matchesSearch && matchesStatus;
        }
    );

    const handleConnect = (toolId: string, toolName: string) => {
        if (toolId === "calendar") {
            // Navigate to Google Calendar configuration page
            setLocation("/workflows/google-calendar");
        } else if (toolId === "outlook") {
            // Navigate to Outlook Calendar configuration page
            setLocation("/workflows/outlook-calendar");
        } else if (toolId === "zoho") {
            // Navigate to Zoho CRM configuration page
            setLocation("/workflows/zoho");
        } else {
            toast({
                title: "Under Development",
                description: `${toolName} integration is currently under development. Stay tuned!`,
                variant: "default",
            });
        }
    };

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Workflows</h1>
                <p className="text-muted-foreground mt-2">
                    Connect and integrate with third-party tools and platforms
                </p>
            </div>

            {/* Search and Filter Bar */}
            <div className="flex gap-4 items-center">
                <div className="relative flex-1 max-w-md">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                        type="text"
                        placeholder="Search tools and platforms..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-10"
                    />
                </div>
                <Select value={statusFilter} onValueChange={(value: any) => setStatusFilter(value)}>
                    <SelectTrigger className="w-48">
                        <SelectValue placeholder="Filter by status" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">All Integrations</SelectItem>
                        <SelectItem value="configured">Configured</SelectItem>
                        <SelectItem value="not-configured">Not Configured</SelectItem>
                    </SelectContent>
                </Select>
            </div>

            {/* Integration Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {filteredTools.map((tool) => (
                    <Card key={tool.id} className="hover:shadow-lg transition-shadow duration-200">
                        <CardHeader className="text-center pb-3">
                            <div className="flex justify-center mb-3 relative">
                                <div className="text-5xl">{tool.icon}</div>
                                {isPluginConfigured(tool.id) && (
                                    <Badge className="absolute top-0 right-0 bg-green-500">
                                        Configured
                                    </Badge>
                                )}
                            </div>
                            <CardTitle className="text-lg">{tool.name}</CardTitle>
                            <CardDescription className="text-xs text-muted-foreground">
                                {tool.category}
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            <p className="text-sm text-muted-foreground min-h-[40px]">
                                {tool.description}
                            </p>
                            <Button
                                className="w-full"
                                variant="outline"
                                onClick={() => handleConnect(tool.id, tool.name)}
                            >
                                {isPluginConfigured(tool.id) ? "Configure" : "Connect"}
                            </Button>
                        </CardContent>
                    </Card>
                ))}
            </div>

            {filteredTools.length === 0 && (
                <div className="text-center py-12">
                    <p className="text-muted-foreground">No tools found matching your search.</p>
                </div>
            )}
        </div>
    );
}
