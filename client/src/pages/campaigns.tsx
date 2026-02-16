import { useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@/components/ui/select";
import {
  Megaphone,
  Play,
  Pause,
  MoreVertical,
  Plus,
  Loader2,
  Edit,
  Trash2,
  BarChart
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { useAuth } from "@/hooks/use-auth";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { API_BASE_URL } from "@/config/api";
import { fetchWithAuth } from "@/lib/api-utils";
import { useLocation } from "wouter";


// Interfaces
interface Agent {
  id: string;
  name: string;
  status: string;
}

interface AgentsResponse {
  items: Agent[];
}

interface ContactList {
  id: string;
  name: string;
}

interface Campaign {
  id: string;
  name: string;
  status: string;
  agent_id: string;
  agent_name: string;
  contact_list_id: string;
  created_at: string;
  schedule_time: string;
  is_instant: boolean;
  max_concurrent_calls?: number;
  max_retries?: number;
}

interface CampaignsResponse {
  items: Campaign[];
  page: number;
  pages: number;
  per_page: number;
  total: number;
}

export default function Campaigns() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [, setLocation] = useLocation();

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const perPage = 10;

  // Modal states
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  // Form states
  const [campaignName, setCampaignName] = useState("");
  const [selectedAgentId, setSelectedAgentId] = useState("");
  const [selectedListId, setSelectedListId] = useState("");
  const [maxConcurrentCalls, setMaxConcurrentCalls] = useState("5");
  const [maxRetries, setMaxRetries] = useState("2");
  const [startImmediately, setStartImmediately] = useState(true);
  const [scheduleDateTime, setScheduleDateTime] = useState("");

  // Edit/Delete states
  const [editingCampaignId, setEditingCampaignId] = useState<string | null>(null);
  const [deletingCampaignId, setDeletingCampaignId] = useState<string | null>(null);
  const [deletingCampaignName, setDeletingCampaignName] = useState("");
  const [updatingStatusId, setUpdatingStatusId] = useState<string | null>(null);

  // Fetch agents (active only)
  const { data: agentsResponse } = useQuery<AgentsResponse>({
    queryKey: [`/api/users/${user?.user?.id}/agents`],
    queryFn: async () => {
      const response = await fetchWithAuth(`${API_BASE_URL}/api/users/${user?.user?.id}/agents?page=1&per_page=20`);
      if (!response.ok) throw new Error('Failed to fetch agents');
      return response.json();
    },
    enabled: !!(user?.user?.id) && (isCreateModalOpen || isEditModalOpen),
  });

  const activeAgents = agentsResponse?.items.filter(agent => agent.status === "Active") || [];

  // Fetch user credits
  const { data: creditsData } = useQuery({
    queryKey: [`/api/users/${user?.user?.id}/credits`],
    queryFn: async () => {
      const response = await fetchWithAuth(`${API_BASE_URL}/api/users/${user?.user?.id}/credits`);
      if (!response.ok) throw new Error('Failed to fetch credits');
      return response.json();
    },
    enabled: !!(user?.user?.id),
  });

  // Fetch contact lists
  const { data: contactLists } = useQuery<ContactList[]>({
    queryKey: [`/api/users/${user?.user?.id}/contact-lists`],
    queryFn: async () => {
      const response = await fetchWithAuth(`${API_BASE_URL}/api/users/${user?.user?.id}/contact-lists`);
      if (!response.ok) throw new Error('Failed to fetch contact lists');
      return response.json();
    },
    enabled: !!(user?.user?.id) && (isCreateModalOpen || isEditModalOpen),
  });

  // Fetch campaigns
  const { data: campaignsResponse, isLoading: isLoadingCampaigns } = useQuery<CampaignsResponse>({
    queryKey: [`/api/users/${user?.user?.id}/campaigns`, currentPage],
    queryFn: async () => {
      const response = await fetchWithAuth(`${API_BASE_URL}/api/users/${user?.user?.id}/campaigns?page=${currentPage}&per_page=${perPage}`);
      if (!response.ok) throw new Error('Failed to fetch campaigns');
      return response.json();
    },
    enabled: !!(user?.user?.id),
  });

  const campaigns = (campaignsResponse?.items || []).sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

  // Create campaign mutation
  const createCampaignMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await fetchWithAuth(`${API_BASE_URL}/api/campaigns`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error('Failed to create campaign');
      return response.json();
    },
    onSuccess: () => {
      toast({ title: "Success", description: "Campaign created successfully" });
      queryClient.invalidateQueries({ queryKey: [`/api/users/${user?.user?.id}/campaigns`] });
      setIsCreateModalOpen(false);
      resetForm();
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  // Update campaign mutation
  const updateCampaignMutation = useMutation({
    mutationFn: async (data: { campaignId: string; payload: any }) => {
      const response = await fetchWithAuth(`${API_BASE_URL}/api/campaigns/${data.campaignId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data.payload),
      });
      if (!response.ok) throw new Error('Failed to update campaign');
      return response.json();
    },
    onSuccess: () => {
      toast({ title: "Success", description: "Campaign updated successfully" });
      queryClient.invalidateQueries({ queryKey: [`/api/users/${user?.user?.id}/campaigns`] });
      setIsEditModalOpen(false);
      resetForm();
      setEditingCampaignId(null);
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  // Delete campaign mutation
  const deleteCampaignMutation = useMutation({
    mutationFn: async (campaignId: string) => {
      const response = await fetchWithAuth(`${API_BASE_URL}/api/campaigns/${campaignId}`, {
        method: 'DELETE',
      });
      if (!response.ok) throw new Error('Failed to delete campaign');
      return response.json();
    },
    onSuccess: () => {
      toast({ title: "Success", description: "Campaign deleted successfully" });
      queryClient.invalidateQueries({ queryKey: [`/api/users/${user?.user?.id}/campaigns`] });
      setIsDeleteModalOpen(false);
      setDeletingCampaignId(null);
      setDeletingCampaignName("");
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  // Update campaign status mutation
  const updateStatusMutation = useMutation({
    mutationFn: async (data: { campaignId: string; status: string }) => {
      const response = await fetchWithAuth(`${API_BASE_URL}/api/campaigns/${data.campaignId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: data.status }),
      });
      if (!response.ok) throw new Error('Failed to update campaign status');
      return response.json();
    },
    onSuccess: () => {
      toast({ title: "Success", description: "Campaign status updated" });
      queryClient.invalidateQueries({ queryKey: [`/api/users/${user?.user?.id}/campaigns`] });
      setUpdatingStatusId(null);
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
      setUpdatingStatusId(null);
    },
  });

  // Handlers
  const resetForm = () => {
    setCampaignName("");
    setSelectedAgentId("");
    setSelectedListId("");
    setMaxConcurrentCalls("5");
    setMaxRetries("2");
    setStartImmediately(true);
    setScheduleDateTime("");
  };

  const handleCreateCampaign = () => {
    const scheduleTime = startImmediately
      ? new Date().toISOString().slice(0, 19)
      : scheduleDateTime;

    createCampaignMutation.mutate({
      user_id: user?.user?.id,
      name: campaignName,
      agent_id: selectedAgentId,
      contact_list_id: selectedListId,
      schedule_time: scheduleTime,
      is_instant: startImmediately,
      max_concurrent_calls: parseInt(maxConcurrentCalls),
      max_retries: parseInt(maxRetries),
    });
  };

  const handleEditCampaign = (campaign: Campaign) => {
    setEditingCampaignId(campaign.id);
    setCampaignName(campaign.name);
    setSelectedAgentId(campaign.agent_id);
    setSelectedListId(campaign.contact_list_id);
    setMaxConcurrentCalls(campaign.max_concurrent_calls?.toString() || "5");
    setMaxRetries(campaign.max_retries?.toString() || "2");
    setStartImmediately(campaign.is_instant);
    setScheduleDateTime(campaign.schedule_time);
    setIsEditModalOpen(true);
  };

  const handleUpdateCampaign = () => {
    const scheduleTime = startImmediately
      ? new Date().toISOString().slice(0, 19)
      : scheduleDateTime;

    updateCampaignMutation.mutate({
      campaignId: editingCampaignId!,
      payload: {
        name: campaignName,
        agent_id: selectedAgentId,
        contact_list_id: selectedListId,
        schedule_time: scheduleTime,
        is_instant: startImmediately,
        max_concurrent_calls: parseInt(maxConcurrentCalls),
        max_retries: parseInt(maxRetries),
      },
    });
  };

  const handleDeleteCampaign = (campaign: Campaign) => {
    // Check if campaign is in progress
    if (campaign.status.toLowerCase() === "in progress") {
      toast({
        title: "Cannot Delete Campaign",
        description: "In Progress Campaign cannot be deleted.",
        variant: "destructive"
      });
      return;
    }

    setDeletingCampaignId(campaign.id);
    setDeletingCampaignName(campaign.name);
    setIsDeleteModalOpen(true);
  };

  const handleStartCampaign = async (campaignId: string) => {
    // Check wallet balance before starting campaign
    try {
      const response = await fetchWithAuth(`${API_BASE_URL}/api/users/${user?.user?.id}/credits`);
      if (!response.ok) {
        toast({
          title: "Error",
          description: "Failed to check wallet balance",
          variant: "destructive"
        });
        return;
      }

      const creditsData = await response.json();

      if (creditsData.credits_balance <= 0) {
        toast({
          title: "Insufficient Balance",
          description: "Recharge your account to run campaign.",
          variant: "destructive"
        });
        return;
      }

      // If balance is sufficient, proceed with starting campaign
      setUpdatingStatusId(campaignId);
      updateStatusMutation.mutate({ campaignId, status: "In Progress" });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to verify wallet balance",
        variant: "destructive"
      });
    }
  };

  const handlePauseCampaign = (campaignId: string) => {
    setUpdatingStatusId(campaignId);
    updateStatusMutation.mutate({ campaignId, status: "Paused" });
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case "in progress":
        return "bg-green-500 hover:bg-green-600 text-white";
      case "completed":
        return "bg-white hover:bg-gray-100 text-gray-900 border";
      case "failed":
        return "bg-red-500 hover:bg-red-600 text-white";
      case "draft":
        return "bg-yellow-500 hover:bg-yellow-600 text-white";
      case "paused":
        return "bg-blue-500 hover:bg-blue-600 text-white";
      default:
        return "";
    }
  };

  const formatDateTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Campaigns</h1>
          <p className="text-muted-foreground">Create and manage your dialing campaigns.</p>
        </div>
        <Button onClick={() => setIsCreateModalOpen(true)}>
          <Plus className="mr-2 h-4 w-4" /> Create Campaign
        </Button>
      </div>

      <div className="rounded-md border bg-card">
        {isLoadingCampaigns ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Campaign</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Agent</TableHead>
                <TableHead>Created At</TableHead>
                <TableHead>Schedule Time</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {campaigns.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                    No campaigns found
                  </TableCell>
                </TableRow>
              ) : (
                campaigns.map((campaign) => (
                  <TableRow key={campaign.id}>
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-2">
                        <div className="h-8 w-8 rounded bg-primary/10 flex items-center justify-center text-primary">
                          <Megaphone className="h-4 w-4" />
                        </div>
                        {campaign.name}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge className={getStatusColor(campaign.status)}>
                        {campaign.status}
                      </Badge>
                    </TableCell>
                    <TableCell>{campaign.agent_name}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {formatDateTime(campaign.created_at)}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {formatDateTime(campaign.schedule_time)}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        {campaign.status.toLowerCase() === "in progress" && (
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => handlePauseCampaign(campaign.id)}
                            disabled={updatingStatusId === campaign.id}
                          >
                            {updatingStatusId === campaign.id ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <Pause className="h-4 w-4" />
                            )}
                          </Button>
                        )}
                        {(campaign.status.toLowerCase() === "paused" || campaign.status.toLowerCase() === "draft") && (
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => handleStartCampaign(campaign.id)}
                            disabled={updatingStatusId === campaign.id}
                          >
                            {updatingStatusId === campaign.id ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <Play className="h-4 w-4" />
                            )}
                          </Button>
                        )}
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <MoreVertical className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => handleEditCampaign(campaign)}>
                              <Edit className="mr-2 h-4 w-4" /> Edit Details
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => setLocation(`/monitoring?campaign=${campaign.id}`)}>
                              <BarChart className="mr-2 h-4 w-4" /> View Analytics
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              className="text-destructive"
                              onClick={() => handleDeleteCampaign(campaign)}
                            >
                              <Trash2 className="mr-2 h-4 w-4" /> Delete Campaign
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        )}
      </div>

      {/* Pagination */}
      {campaignsResponse && campaignsResponse.pages > 1 && (
        <div className="flex justify-center mt-4">
          <Pagination>
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  className={currentPage === 1 ? "pointer-events-none opacity-50 cursor-not-allowed" : "cursor-pointer"}
                />
              </PaginationItem>

              {Array.from({ length: campaignsResponse.pages }, (_, i) => i + 1).map((page) => (
                <PaginationItem key={page}>
                  <PaginationLink
                    onClick={() => setCurrentPage(page)}
                    isActive={currentPage === page}
                    className="cursor-pointer"
                  >
                    {page}
                  </PaginationLink>
                </PaginationItem>
              ))}

              <PaginationItem>
                <PaginationNext
                  onClick={() => setCurrentPage(p => Math.min(campaignsResponse.pages, p + 1))}
                  className={currentPage === campaignsResponse.pages ? "pointer-events-none opacity-50 cursor-not-allowed" : "cursor-pointer"}
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        </div>
      )}

      {/* Create Campaign Modal */}
      <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>Create New Campaign</DialogTitle>
            <DialogDescription>
              Configure a new outbound calling campaign.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="name">Campaign Name *</Label>
              <Input
                id="name"
                placeholder="e.g. Winter Sale Calling"
                value={campaignName}
                onChange={(e) => setCampaignName(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="agent">Select Agent *</Label>
                <Select value={selectedAgentId} onValueChange={setSelectedAgentId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select an agent" />
                  </SelectTrigger>
                  <SelectContent>
                    {activeAgents.map(agent => (
                      <SelectItem key={agent.id} value={agent.id}>
                        {agent.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="list">Contact List *</Label>
                <Select value={selectedListId} onValueChange={setSelectedListId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a list" />
                  </SelectTrigger>
                  <SelectContent>
                    {contactLists?.map(list => (
                      <SelectItem key={list.id} value={list.id}>
                        {list.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Schedule</Label>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="immediate"
                  checked={startImmediately}
                  onCheckedChange={(checked) => setStartImmediately(checked as boolean)}
                />
                <label
                  htmlFor="immediate"
                  className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                >
                  Start Immediately
                </label>
              </div>
              {!startImmediately && (
                <div className="mt-2">
                  <Input
                    type="datetime-local"
                    value={scheduleDateTime}
                    onChange={(e) => setScheduleDateTime(e.target.value)}
                  />
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="concurrency">Max Concurrent Calls (max 5) *</Label>
                <Input
                  id="concurrency"
                  type="number"
                  min="1"
                  max="5"
                  value={maxConcurrentCalls}
                  onChange={(e) => setMaxConcurrentCalls(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="retries">Max Retries (max 2) *</Label>
                <Input
                  id="retries"
                  type="number"
                  min="0"
                  max="2"
                  value={maxRetries}
                  onChange={(e) => setMaxRetries(e.target.value)}
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setIsCreateModalOpen(false); resetForm(); }}>
              Cancel
            </Button>
            <Button
              onClick={handleCreateCampaign}
              disabled={!campaignName || !selectedAgentId || !selectedListId || createCampaignMutation.isPending}
            >
              {createCampaignMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Launch Campaign
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Campaign Modal */}
      <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>Edit Campaign</DialogTitle>
            <DialogDescription>
              Update campaign configuration.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="edit-name">Campaign Name *</Label>
              <Input
                id="edit-name"
                value={campaignName}
                onChange={(e) => setCampaignName(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-agent">Select Agent *</Label>
                <Select value={selectedAgentId} onValueChange={setSelectedAgentId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select an agent" />
                  </SelectTrigger>
                  <SelectContent>
                    {activeAgents.map(agent => (
                      <SelectItem key={agent.id} value={agent.id}>
                        {agent.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-list">Contact List *</Label>
                <Select value={selectedListId} onValueChange={setSelectedListId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a list" />
                  </SelectTrigger>
                  <SelectContent>
                    {contactLists?.map(list => (
                      <SelectItem key={list.id} value={list.id}>
                        {list.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Schedule</Label>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="edit-immediate"
                  checked={startImmediately}
                  onCheckedChange={(checked) => setStartImmediately(checked as boolean)}
                />
                <label
                  htmlFor="edit-immediate"
                  className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                >
                  Start Immediately
                </label>
              </div>
              {!startImmediately && (
                <div className="mt-2">
                  <Input
                    type="datetime-local"
                    value={scheduleDateTime}
                    onChange={(e) => setScheduleDateTime(e.target.value)}
                  />
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-concurrency">Max Concurrent Calls (max 5) *</Label>
                <Input
                  id="edit-concurrency"
                  type="number"
                  min="1"
                  max="5"
                  value={maxConcurrentCalls}
                  onChange={(e) => setMaxConcurrentCalls(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-retries">Max Retries (max 2) *</Label>
                <Input
                  id="edit-retries"
                  type="number"
                  min="0"
                  max="2"
                  value={maxRetries}
                  onChange={(e) => setMaxRetries(e.target.value)}
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setIsEditModalOpen(false); resetForm(); setEditingCampaignId(null); }}>
              Cancel
            </Button>
            <Button
              onClick={handleUpdateCampaign}
              disabled={!campaignName || !selectedAgentId || !selectedListId || updateCampaignMutation.isPending}
            >
              {updateCampaignMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Update Campaign
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Campaign Confirmation Modal */}
      <Dialog open={isDeleteModalOpen} onOpenChange={setIsDeleteModalOpen}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>Delete Campaign</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete "{deletingCampaignName}"? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDeleteModalOpen(false)}>Cancel</Button>
            <Button
              variant="destructive"
              onClick={() => {
                if (deletingCampaignId) {
                  deleteCampaignMutation.mutate(deletingCampaignId);
                }
              }}
              disabled={deleteCampaignMutation.isPending}
            >
              {deleteCampaignMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Delete Campaign
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
