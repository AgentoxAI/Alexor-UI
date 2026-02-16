import { useState, useEffect } from "react";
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
import { Badge } from "@/components/ui/badge";
import {
  Search,
  Filter,
  Download,
  Loader2,
  X
} from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { useAuth } from "@/hooks/use-auth";
import { useQuery } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { API_BASE_URL } from "@/config/api";
import { fetchWithAuth } from "@/lib/api-utils";
import { useLocation } from "wouter";

// Interfaces
interface CallLog {
  id: string;
  status: string;
  contact_name: string;
  contact_number: string;
  agent_name: string;
  campaign_id: string;
  campaign_name: string;
  duration_seconds: number;
  recording_url: string | null;
  transcript: string | null;
  direction: string;
  cost: number;
  created_at: string;
  contact_id: string;
  sentiment: string | null;
  call_status: string | null;
}

interface CallLogsResponse {
  items: CallLog[][];
  page: number;
  pages: number;
  per_page: number;
  total: number;
}

interface Campaign {
  id: string;
  name: string;
}

interface CampaignsResponse {
  items: Campaign[];
}

export default function Monitoring() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [location] = useLocation();

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const perPage = 10;

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCampaignId, setSelectedCampaignId] = useState<string | null>(null);
  const [selectedCall, setSelectedCall] = useState<CallLog | null>(null);
  const [isSheetOpen, setIsSheetOpen] = useState(false);

  // Read campaign parameter from URL on mount
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const campaignId = params.get('campaign');
    if (campaignId) {
      setSelectedCampaignId(campaignId);
    }
  }, []);

  // Fetch call logs
  const { data: callLogsResponse, isLoading: isLoadingCalls } = useQuery<CallLogsResponse>({
    queryKey: [`/api/users/${user?.user?.id}/calls`, currentPage],
    queryFn: async () => {
      const response = await fetchWithAuth(`${API_BASE_URL}/api/users/${user?.user?.id}/calls?page=${currentPage}&per_page=${perPage}`);
      if (!response.ok) throw new Error('Failed to fetch call logs');
      return response.json();
    },
    enabled: !!(user?.user?.id),
  });

  // Fetch campaigns for filter
  const { data: campaignsResponse } = useQuery<CampaignsResponse>({
    queryKey: [`/api/users/${user?.user?.id}/campaigns`],
    queryFn: async () => {
      const response = await fetchWithAuth(`${API_BASE_URL}/api/users/${user?.user?.id}/campaigns?page=1&per_page=100`);
      if (!response.ok) throw new Error('Failed to fetch campaigns');
      return response.json();
    },
    enabled: !!(user?.user?.id),
  });

  const campaigns = campaignsResponse?.items || [];

  // Flatten nested arrays - with pagination, items might already be flat
  const flattenedCalls: CallLog[] = (() => {
    if (!callLogsResponse?.items || !Array.isArray(callLogsResponse.items)) {
      return [];
    }
    // Check if items is nested array (old format) or flat array (paginated format)
    if (callLogsResponse.items.length > 0 && Array.isArray(callLogsResponse.items[0])) {
      return (callLogsResponse.items as CallLog[][]).flat();
    }
    return callLogsResponse.items as CallLog[];
  })();

  // Filter calls
  const filteredCalls = flattenedCalls.filter(call => {
    const matchesSearch =
      call.contact_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      call.contact_number.includes(searchQuery) ||
      call.agent_name.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCampaign = !selectedCampaignId || call.campaign_id === selectedCampaignId;

    return matchesSearch && matchesCampaign;
  }).sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, selectedCampaignId]);

  // Format duration
  const formatDuration = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;

    if (h > 0) return `${h}h ${m}m ${s}s`;
    if (m > 0) return `${m}m ${s}s`;
    return `${s}s`;
  };

  // Format datetime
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

  // Get status badge
  const getStatusBadge = (status: string) => {
    const statusLower = status.toLowerCase();

    switch (statusLower) {
      case "completed":
        return <Badge className="bg-green-500 hover:bg-green-600 text-white">Completed</Badge>;
      case "no_answer":
        return <Badge variant="outline" className="border-red-500 text-red-600">No Answer</Badge>;
      case "busy":
        return <Badge className="bg-yellow-500 hover:bg-yellow-600 text-white">Busy</Badge>;
      case "failed":
        return <Badge className="bg-red-500 hover:bg-red-600 text-white">Failed</Badge>;
      case "in progress":
      case "in_progress":
        return <Badge className="bg-blue-500 hover:bg-blue-600 text-white">In Progress</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  // Get AI call status badge
  const getAICallStatusBadge = (callStatus: string | null) => {
    if (!callStatus) {
      return <Badge variant="outline" className="border-gray-400 text-gray-500 bg-gray-50">Not Identified</Badge>;
    }
    return <Badge className="bg-blue-500 hover:bg-blue-600 text-white">{callStatus}</Badge>;
  };

  // Clear campaign filter
  const clearCampaignFilter = () => {
    setSelectedCampaignId(null);
  };

  // Handle view call details
  const handleViewCall = (call: CallLog) => {
    setSelectedCall(call);
    setIsSheetOpen(true);
  };

  // Parse transcript into messages
  const parseTranscript = (transcript: string | null) => {
    if (!transcript) return [];

    const lines = transcript.split('\n').filter(line => line.trim());
    const messages: { speaker: 'user' | 'bot'; text: string }[] = [];

    lines.forEach(line => {
      if (line.toLowerCase().startsWith('user:')) {
        messages.push({ speaker: 'user', text: line.substring(5).trim() });
      } else if (line.toLowerCase().startsWith('bot:')) {
        messages.push({ speaker: 'bot', text: line.substring(4).trim() });
      }
    });

    return messages;
  };

  // Export to CSV
  const handleExportCSV = () => {
    // Prepare CSV headers
    const headers = [
      'Status',
      'Contact Name',
      'Contact Number',
      'Agent',
      'Campaign',
      'Duration',
      'Direction',
      'Cost',
      'AI Call Status',
      'Created At'
    ];

    // Prepare CSV rows
    const rows = filteredCalls.map(call => [
      call.status,
      call.contact_name,
      call.contact_number,
      call.agent_name,
      call.campaign_name,
      formatDuration(call.duration_seconds),
      call.direction,
      `$${call.cost.toFixed(2)}`,
      call.call_status || 'Not Identified',
      formatDateTime(call.created_at)
    ]);

    // Combine headers and rows
    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    // Create blob and download
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);

    link.setAttribute('href', url);
    link.setAttribute('download', `call_logs_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    toast({ title: "Success", description: "Call logs exported successfully" });
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Monitoring</h1>
          <p className="text-muted-foreground">Real-time call logs and recording analysis.</p>
          <p className="text-muted-foreground text-sm">All calls from non-failed campaigns will be shown here.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleExportCSV}>
            <Download className="mr-2 h-4 w-4" /> Export Logs
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-2">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search by contact or agent..."
            className="pl-8"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        {/* Campaign Filter */}
        <div className="flex items-center gap-2">
          <Select value={selectedCampaignId || ""} onValueChange={(value) => setSelectedCampaignId(value || null)}>
            <SelectTrigger className="w-[200px]">
              <div className="flex items-center gap-2">
                <Filter className="h-4 w-4" />
                <SelectValue placeholder="Filter by Campaign" />
              </div>
            </SelectTrigger>
            <SelectContent>
              {campaigns.map(campaign => (
                <SelectItem key={campaign.id} value={campaign.id}>
                  {campaign.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {selectedCampaignId && (
            <Button
              variant="ghost"
              size="icon"
              onClick={clearCampaignFilter}
              className="h-10 w-10"
            >
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>

      {/* Calls Table */}
      <div className="rounded-md border bg-card">
        {isLoadingCalls ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Status</TableHead>
                <TableHead>Contact</TableHead>
                <TableHead>Agent</TableHead>
                <TableHead>Campaign</TableHead>
                <TableHead>Duration</TableHead>
                <TableHead>Direction</TableHead>
                <TableHead>Cost</TableHead>
                <TableHead>AI Call Status</TableHead>
                <TableHead>Created At</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredCalls.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={10} className="text-center py-8 text-muted-foreground">
                    No call logs found
                  </TableCell>
                </TableRow>
              ) : (
                filteredCalls.map((call) => (
                  <TableRow key={call.id}>
                    <TableCell>
                      {getStatusBadge(call.status)}
                    </TableCell>
                    <TableCell>
                      <div className="font-medium">{call.contact_name}</div>
                      <div className="text-xs text-muted-foreground">{call.contact_number}</div>
                    </TableCell>
                    <TableCell>{call.agent_name}</TableCell>
                    <TableCell>{call.campaign_name}</TableCell>
                    <TableCell className="font-mono text-sm">{formatDuration(call.duration_seconds)}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className={call.direction.toLowerCase() === "outbound" ? "border-blue-500 text-blue-600" : "border-green-500 text-green-600"}>
                        {call.direction}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-mono">${call.cost.toFixed(2)}</TableCell>
                    <TableCell>
                      {getAICallStatusBadge(call.call_status)}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {formatDateTime(call.created_at)}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleViewCall(call)}
                      >
                        View
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        )}
      </div>

      {/* Pagination */}
      {callLogsResponse && callLogsResponse.pages > 1 && (
        <div className="flex justify-center mt-4">
          <Pagination>
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  className={currentPage === 1 ? "pointer-events-none opacity-50 cursor-not-allowed" : "cursor-pointer"}
                />
              </PaginationItem>

              {Array.from({ length: callLogsResponse.pages }, (_, i) => i + 1).map((page) => (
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
                  onClick={() => setCurrentPage(p => Math.min(callLogsResponse.pages, p + 1))}
                  className={currentPage === callLogsResponse.pages ? "pointer-events-none opacity-50 cursor-not-allowed" : "cursor-pointer"}
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        </div>
      )}

      {/* Call Details Sheet */}
      <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
        <SheetContent className="w-[400px] sm:w-[540px] overflow-y-auto">
          {selectedCall && (
            <>
              <SheetHeader className="mb-6">
                <SheetTitle>Call Details</SheetTitle>
                <SheetDescription>
                  Call ID: {selectedCall.id}
                </SheetDescription>
              </SheetHeader>

              <div className="space-y-6">
                {/* Audio Player */}
                {selectedCall.recording_url && (
                  <div className="space-y-2">
                    <h4 className="text-sm font-medium">Recording</h4>
                    <audio
                      controls
                      className="w-full"
                      src={selectedCall.recording_url}
                    >
                      Your browser does not support the audio element.
                    </audio>
                  </div>
                )}

                {/* Transcript Chat View */}
                {selectedCall.transcript && (
                  <div className="space-y-2">
                    <h4 className="text-sm font-medium">Conversation</h4>
                    <ScrollArea className="h-[500px] rounded-md border p-4">
                      <div className="space-y-3">
                        {parseTranscript(selectedCall.transcript).map((message, index) => (
                          <div
                            key={index}
                            className={`flex ${message.speaker === 'user' ? 'justify-start' : 'justify-end'}`}
                          >
                            <div
                              className={`max-w-[80%] rounded-lg px-4 py-2 ${message.speaker === 'user'
                                ? 'bg-green-100 dark:bg-green-900/30 text-green-900 dark:text-green-100'
                                : 'bg-blue-100 dark:bg-blue-900/30 text-blue-900 dark:text-blue-100'
                                }`}
                            >
                              <div className="text-xs font-semibold mb-1 opacity-70">
                                {message.speaker === 'user' ? 'User' : 'Agent'}
                              </div>
                              <div className="text-sm">{message.text}</div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </ScrollArea>
                  </div>
                )}

                {!selectedCall.recording_url && !selectedCall.transcript && (
                  <div className="text-center py-8 text-muted-foreground">
                    No recording or transcript available for this call.
                  </div>
                )}
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}
