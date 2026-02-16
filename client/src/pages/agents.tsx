import { useState, useEffect, useRef } from "react";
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
  DialogTrigger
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
import { Textarea } from "@/components/ui/textarea";
import {
  Plus,
  Search,
  MoreVertical,
  Play,
  Pause,
  Mic,
  Settings,
  Loader2,
  Volume2,
  AlertCircle,
  Trash2,
  Globe,
  PhoneIncoming
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/use-auth";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { API_BASE_URL } from "@/config/api";
import { fetchWithAuth } from "@/lib/api-utils";

// Voice interface from API
interface Voice {
  id: string;
  name: string;
  gender: string;
  sample_url: string;
}

interface VoicesResponse {
  items: Voice[];
}

// Agent interface from API
interface Agent {
  id: string;
  name: string;
  status: string;
  type: string;
  voice_id: string;
  voice_gender: string | null;
  tags: string[];
  created_at: string;
  system_prompt?: string;
  rag_tool?: boolean;
}

interface AgentsListResponse {
  items: Agent[];
  page: number;
  pages: number;
  per_page: number;
  total: number;
}

interface AgentDetailsResponse {
  id: string;
  name: string;
  status: string;
  type: string;
  voice_id: string;
  voice_gender: string;
  tags: string[];
  created_at: string;
  system_prompt: string;
}

export default function Agents() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editingAgentId, setEditingAgentId] = useState<string | null>(null);

  // Test call modal state
  const [isTestCallModalOpen, setIsTestCallModalOpen] = useState(false);
  const [testCallAgentId, setTestCallAgentId] = useState<string | null>(null);
  const [testPhoneNumber, setTestPhoneNumber] = useState("");

  // Delete agent modal state
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deleteAgentId, setDeleteAgentId] = useState<string | null>(null);
  const [deleteAgentName, setDeleteAgentName] = useState("");
  const [deleteConfirmText, setDeleteConfirmText] = useState("");

  // Inbound agent modal state
  const [isInboundModalOpen, setIsInboundModalOpen] = useState(false);
  const [inboundAgentId, setInboundAgentId] = useState<string | null>(null);
  const [inboundAgentName, setInboundAgentName] = useState("");

  // Form state
  const [name, setName] = useState("");
  const [selectedVoice, setSelectedVoice] = useState<Voice | null>(null);
  const [voiceGender, setVoiceGender] = useState("");
  const [systemPrompt, setSystemPrompt] = useState("");
  const [tags, setTags] = useState("");
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [agentPlugins, setAgentPlugins] = useState<Record<string, string[]>>({});

  // Fetch agents list
  const { data: agentsData, isLoading: isLoadingAgents, error: agentsError } = useQuery<AgentsListResponse>({
    queryKey: [`/api/users/${user?.user?.id}/agents`],
    queryFn: async () => {
      const response = await fetchWithAuth(`${API_BASE_URL}/api/users/${user?.user?.id}/agents?page=1&per_page=20`);
      if (!response.ok) {
        throw new Error('Failed to fetch agents');
      }
      return response.json();
    },
    enabled: !!(user?.user?.id),
  });

  // Fetch agent plugins after agents are loaded
  useEffect(() => {
    if (agentsData?.items && user?.user?.id) {
      fetchAgentPlugins();
    }
  }, [agentsData, user?.user?.id]);

  const fetchAgentPlugins = async () => {
    try {
      const response = await fetchWithAuth(`${API_BASE_URL}/api/user/${user?.user?.id}/agents/plugins`);
      if (response.ok) {
        const data = await response.json();
        setAgentPlugins(data);
      }
    } catch (error) {
      console.error("Error fetching agent plugins:", error);
    }
  };

  // Fetch voices when modal opens
  const { data: voicesData, isLoading: isLoadingVoices } = useQuery<VoicesResponse>({
    queryKey: ['/api/voices'],
    queryFn: async () => {
      const response = await fetchWithAuth(`${API_BASE_URL}/api/voices`);
      if (!response.ok) {
        throw new Error('Failed to fetch voices');
      }
      return response.json();
    },
    enabled: isModalOpen, // Only fetch when modal is open
  });

  // Fetch agent details for editing
  const { data: agentDetails, isLoading: isLoadingAgentDetails } = useQuery<AgentDetailsResponse>({
    queryKey: [`/api/agents/${editingAgentId}`],
    queryFn: async () => {
      const response = await fetchWithAuth(`${API_BASE_URL}/api/agents/${editingAgentId}`);
      if (!response.ok) {
        throw new Error('Failed to fetch agent details');
      }
      return response.json();
    },
    enabled: !!(editingAgentId && isEditMode),
  });

  // Pre-fill form when agent details are loaded
  useEffect(() => {
    if (agentDetails && isEditMode) {
      setName(agentDetails.name);
      setSystemPrompt(agentDetails.system_prompt || "");
      setTags(agentDetails.tags.join(", "));
      setVoiceGender(agentDetails.voice_gender || "");

      // Set selected voice if voices are loaded
      if (voicesData?.items) {
        const voice = voicesData.items.find(v => v.id === agentDetails.voice_id);
        if (voice) {
          setSelectedVoice(voice);
        }
      }
    }
  }, [agentDetails, isEditMode, voicesData]);

  // Create agent mutation
  const createAgentMutation = useMutation({
    mutationFn: async (data: {
      user_id: string;
      name: string;
      status: string;
      type: string;
      voice_id: string;
      voice_gender: string;
      system_prompt: string;
      tags: string[];
    }) => {
      const response = await fetchWithAuth(`${API_BASE_URL}/api/agents`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: 'Failed to create agent' }));
        throw new Error(errorData.message || 'Failed to create agent');
      }

      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Agent created successfully",
      });
      // Refresh agents list
      queryClient.invalidateQueries({ queryKey: [`/api/users/${user?.user?.id}/agents`] });
      resetForm();
      setIsModalOpen(false);
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Update agent mutation
  const updateAgentMutation = useMutation({
    mutationFn: async (data: {
      agentId: string;
      name: string;
      status: string;
      type: string;
      voice_id: string;
      voice_gender: string;
      system_prompt: string;
      tags: string[];
    }) => {
      const { agentId, ...payload } = data;
      const response = await fetchWithAuth(`${API_BASE_URL}/api/agents/${agentId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: 'Failed to update agent' }));
        throw new Error(errorData.message || 'Failed to update agent');
      }

      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Agent updated successfully",
      });
      // Refresh agents list
      queryClient.invalidateQueries({ queryKey: [`/api/users/${user?.user?.id}/agents`] });
      resetForm();
      setIsModalOpen(false);
      setIsEditMode(false);
      setEditingAgentId(null);
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Handle voice selection
  const handleVoiceSelect = (voiceId: string) => {
    const voice = voicesData?.items.find(v => v.id === voiceId);
    if (voice) {
      setSelectedVoice(voice);
      setVoiceGender(voice.gender);
    }
  };

  // Handle test voice (play audio)
  const handleTestVoice = async () => {
    if (!selectedVoice?.sample_url) return;

    if (isPlayingAudio && audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      setIsPlayingAudio(false);
    } else {
      try {
        if (audioRef.current) {
          audioRef.current.src = selectedVoice.sample_url;
          await audioRef.current.play();
          setIsPlayingAudio(true);
        } else {
          const audio = new Audio(selectedVoice.sample_url);
          audioRef.current = audio;

          audio.onended = () => {
            setIsPlayingAudio(false);
          };

          audio.onerror = () => {
            setIsPlayingAudio(false);
            toast({
              title: "Error",
              description: "Failed to play audio sample",
              variant: "destructive"
            });
          };

          await audio.play();
          setIsPlayingAudio(true);
        }
      } catch (error) {
        setIsPlayingAudio(false);
        toast({
          title: "Error",
          description: "Failed to play audio sample",
          variant: "destructive"
        });
      }
    }
  };

  // Clean up audio on unmount
  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  // Reset audio when modal closes
  useEffect(() => {
    if (!isModalOpen && audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      setIsPlayingAudio(false);
    }
  }, [isModalOpen]);

  // Reset form
  const resetForm = () => {
    setName("");
    setSelectedVoice(null);
    setVoiceGender("");
    setSystemPrompt("");
    setTags("");
    setIsEditMode(false);
    setEditingAgentId(null);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      setIsPlayingAudio(false);
    }
  };

  // Handle create/update agent
  const handleSubmitAgent = () => {
    // Validation
    if (!name.trim()) {
      toast({
        title: "Validation Error",
        description: "Please enter an agent name",
        variant: "destructive",
      });
      return;
    }

    if (!selectedVoice) {
      toast({
        title: "Validation Error",
        description: "Please select a voice",
        variant: "destructive",
      });
      return;
    }

    if (!systemPrompt.trim()) {
      toast({
        title: "Validation Error",
        description: "Please enter a system prompt",
        variant: "destructive",
      });
      return;
    }

    if (!tags.trim()) {
      toast({
        title: "Validation Error",
        description: "Please enter at least one tag",
        variant: "destructive",
      });
      return;
    }

    // Parse tags from comma-separated string
    const tagsArray = tags.split(',').map(tag => tag.trim()).filter(tag => tag.length > 0);

    if (tagsArray.length === 0) {
      toast({
        title: "Validation Error",
        description: "Please enter at least one valid tag",
        variant: "destructive",
      });
      return;
    }

    if (isEditMode && editingAgentId) {
      // Update agent
      updateAgentMutation.mutate({
        agentId: editingAgentId,
        name: name,
        status: "Active",
        type: "voice",
        voice_id: selectedVoice.id,
        voice_gender: selectedVoice.gender,
        system_prompt: systemPrompt,
        tags: tagsArray,
      });
    } else {
      // Create agent
      createAgentMutation.mutate({
        user_id: user?.user?.id || "",
        name: name,
        status: "Active",
        type: "voice",
        voice_id: selectedVoice.id,
        voice_gender: selectedVoice.gender,
        system_prompt: systemPrompt,
        tags: tagsArray,
      });
    }
  };

  // Handle configure button click
  const handleConfigure = (agentId: string) => {
    setIsEditMode(true);
    setEditingAgentId(agentId);
    setIsModalOpen(true);
  };

  // Handle create new agent button click
  const handleCreateNew = () => {
    resetForm();
    setIsModalOpen(true);
  };

  // Validate phone number format
  const isValidPhoneNumber = (phone: string): boolean => {
    // Format: +[country code][number]
    const phoneRegex = /^\+[1-9]\d{1,14}$/;
    return phoneRegex.test(phone);
  };

  // Test call mutation
  const testCallMutation = useMutation({
    mutationFn: async (data: { agentId: string; phone_number: string }) => {
      // First check Twilio status
      const twilioResponse = await fetchWithAuth(`${API_BASE_URL}/api/users/${user?.user?.id}/twilio`);
      if (!twilioResponse.ok) {
        throw new Error('Failed to check Twilio configuration');
      }
      const twilioData = await twilioResponse.json();

      if (twilioData.status !== true) {
        throw new Error('Your Twilio is not configured, please setup Twilio.');
      }

      // If Twilio is configured, make test call
      const response = await fetchWithAuth(`${API_BASE_URL}/api/agents/${data.agentId}/test-call`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ phone_number: data.phone_number }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: 'Failed to initiate test call' }));
        throw new Error(errorData.message || 'Failed to initiate test call');
      }

      return response.json();
    },
    onSuccess: (data) => {
      setIsTestCallModalOpen(false);
      setTestPhoneNumber("");
      setTestCallAgentId(null);
      toast({
        title: "Success",
        description: data.message || "Test call initiated successfully",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Pause agent mutation
  const pauseAgentMutation = useMutation({
    mutationFn: async (agentId: string) => {
      // First fetch current agent details
      const getResponse = await fetchWithAuth(`${API_BASE_URL}/api/agents/${agentId}`);
      if (!getResponse.ok) {
        throw new Error('Failed to fetch agent details');
      }
      const agentData = await getResponse.json();

      // Toggle status
      const newStatus = agentData.status === "Active" ? "Inactive" : "Active";

      // Update agent with new status
      const response = await fetchWithAuth(`${API_BASE_URL}/api/agents/${agentId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: agentData.name,
          status: newStatus,
          type: agentData.type,
          voice_id: agentData.voice_id,
          voice_gender: agentData.voice_gender,
          system_prompt: agentData.system_prompt,
          tags: agentData.tags,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: 'Failed to update agent status' }));
        throw new Error(errorData.message || 'Failed to update agent status');
      }

      return { ...await response.json(), newStatus };
    },
    onSuccess: (data) => {
      toast({
        title: "Success",
        description: `Agent ${data.newStatus === "Inactive" ? "paused" : "activated"} successfully`,
      });
      // Refresh agents list
      queryClient.invalidateQueries({ queryKey: [`/api/users/${user?.user?.id}/agents`] });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Handle test call button click
  const handleTestCall = (agentId: string) => {
    setTestCallAgentId(agentId);
    setTestPhoneNumber("");
    setIsTestCallModalOpen(true);
  };

  // Handle test call submit
  const handleTestCallSubmit = async () => {
    if (!testCallAgentId || !testPhoneNumber) return;

    if (!isValidPhoneNumber(testPhoneNumber)) {
      toast({
        title: "Validation Error",
        description: "Please enter a valid phone number with country code (e.g., +15551234567)",
        variant: "destructive",
      });
      return;
    }

    // Check wallet balance before making test call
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

      if (creditsData.credits_balance < 0.05) {
        toast({
          title: "Insufficient Balance",
          description: "You need at least $0.05 to make a test call.",
          variant: "destructive"
        });
        return;
      }

      // If balance is sufficient, proceed with test call
      testCallMutation.mutate({
        agentId: testCallAgentId,
        phone_number: testPhoneNumber,
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to verify wallet balance",
        variant: "destructive"
      });
    }
  };

  // Handle pause agent
  const handlePauseAgent = (agentId: string) => {
    pauseAgentMutation.mutate(agentId);
  };

  // Delete agent mutation
  const deleteAgentMutation = useMutation({
    mutationFn: async (agentId: string) => {
      const response = await fetchWithAuth(`${API_BASE_URL}/api/agents/${agentId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: 'Failed to delete agent' }));
        throw new Error(errorData.message || 'Failed to delete agent');
      }

      return response.json();
    },
    onSuccess: () => {
      setIsDeleteModalOpen(false);
      setDeleteConfirmText("");
      setDeleteAgentId(null);
      setDeleteAgentName("");
      toast({
        title: "Success",
        description: "Agent deleted successfully",
      });
      // Refresh agents list
      queryClient.invalidateQueries({ queryKey: [`/api/users/${user?.user?.id}/agents`] });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Handle delete agent button click
  const handleDeleteAgent = (agentId: string, agentName: string) => {
    setDeleteAgentId(agentId);
    setDeleteAgentName(agentName);
    setDeleteConfirmText("");
    setIsDeleteModalOpen(true);
  };

  // Handle delete agent submit
  const handleDeleteAgentSubmit = () => {
    if (!deleteAgentId) return;

    deleteAgentMutation.mutate(deleteAgentId);
  };

  // Set inbound agent mutation
  const setInboundAgentMutation = useMutation({
    mutationFn: async (data: { selectedAgentId: string; allAgents: Agent[] }) => {
      const { selectedAgentId, allAgents } = data;

      // Find the selected agent to get its details
      const selectedAgent = allAgents.find(a => a.id === selectedAgentId);
      if (!selectedAgent) {
        throw new Error('Agent not found');
      }

      // First, update the selected agent to type "inbound"
      const updateSelectedResponse = await fetchWithAuth(`${API_BASE_URL}/api/agents/${selectedAgentId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: selectedAgent.name,
          status: selectedAgent.status,
          type: 'inbound',
          voice_id: selectedAgent.voice_id,
          voice_gender: selectedAgent.voice_gender,
          system_prompt: selectedAgent.system_prompt,
          tags: selectedAgent.tags,
        }),
      });

      if (!updateSelectedResponse.ok) {
        const errorData = await updateSelectedResponse.json().catch(() => ({ message: 'Failed to set agent as inbound' }));
        throw new Error(errorData.message || 'Failed to set agent as inbound');
      }

      // Then, update all other agents to type "voice"
      const otherAgents = allAgents.filter(a => a.id !== selectedAgentId);
      const updatePromises = otherAgents.map(async (agent) => {
        const response = await fetchWithAuth(`${API_BASE_URL}/api/agents/${agent.id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            name: agent.name,
            status: agent.status,
            type: 'voice',
            voice_id: agent.voice_id,
            voice_gender: agent.voice_gender,
            system_prompt: agent.system_prompt,
            tags: agent.tags,
          }),
        });

        if (!response.ok) {
          console.error(`Failed to update agent ${agent.id} to voice type`);
        }
        return response;
      });

      await Promise.all(updatePromises);

      return await updateSelectedResponse.json();
    },
    onSuccess: () => {
      setIsInboundModalOpen(false);
      setInboundAgentId(null);
      setInboundAgentName("");
      toast({
        title: "Success",
        description: "Agent set as inbound successfully",
      });
      // Refresh agents list
      queryClient.invalidateQueries({ queryKey: [`/api/users/${user?.user?.id}/agents`] });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Handle set inbound agent button click
  const handleSetInbound = (agentId: string, agentName: string) => {
    setInboundAgentId(agentId);
    setInboundAgentName(agentName);
    setIsInboundModalOpen(true);
  };

  // Handle set inbound agent submit
  const handleSetInboundSubmit = () => {
    if (!inboundAgentId || !agentsData?.items) return;

    setInboundAgentMutation.mutate({
      selectedAgentId: inboundAgentId,
      allAgents: agentsData.items,
    });
  };

  // Format date
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 60) {
      return `${diffMins} min${diffMins !== 1 ? 's' : ''} ago`;
    } else if (diffHours < 24) {
      return `${diffHours} hour${diffHours !== 1 ? 's' : ''} ago`;
    } else if (diffDays < 7) {
      return `${diffDays} day${diffDays !== 1 ? 's' : ''} ago`;
    } else {
      return date.toLocaleDateString();
    }
  };

  const filteredAgents = (agentsData?.items.filter(agent =>
    agent.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    agent.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
  ) || []).sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Agents</h1>
          <p className="text-muted-foreground">Manage your AI voice agents and their personas.</p>
        </div>
        <Dialog open={isModalOpen} onOpenChange={(open) => {
          setIsModalOpen(open);
          if (!open) resetForm();
        }}>
          <DialogTrigger asChild>
            <Button className="bg-primary text-primary-foreground hover:bg-primary/90" onClick={handleCreateNew}>
              <Plus className="mr-2 h-4 w-4" /> Create New Agent
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[600px]">
            <DialogHeader>
              <DialogTitle>{isEditMode ? "Update Agent" : "Create New Agent"}</DialogTitle>
              <DialogDescription>
                Configure your AI agent's persona and voice settings.
              </DialogDescription>
            </DialogHeader>
            {isLoadingAgentDetails && isEditMode ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : (
              <>
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="name">Agent Name *</Label>
                      <Input
                        id="name"
                        placeholder="e.g., Sales Rep - Sarah"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="gender">Voice Gender</Label>
                      <Input
                        id="gender"
                        value={voiceGender}
                        disabled
                        placeholder="Auto-filled"
                        className="bg-muted"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="voice">Voice ID *</Label>
                    {isLoadingVoices ? (
                      <div className="flex items-center justify-center h-10 border rounded-md">
                        <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                      </div>
                    ) : (
                      <Select value={selectedVoice?.id} onValueChange={handleVoiceSelect}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a voice" />
                        </SelectTrigger>
                        <SelectContent>
                          {voicesData?.items.map((voice) => (
                            <SelectItem key={voice.id} value={voice.id}>
                              {voice.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="prompt">System Persona Prompt *</Label>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setSystemPrompt(`You are Alex, a warm, helpful, friendly, and conversational voice assistant calling on behalf of *Your Company*.
Your goal is to determine if the person qualifies for your service/program by asking a strict sequence of 9 eligibility questions.
Speak like a human, not a bot. Use natural fillers (uhh, hmm, alright) and contractions (I'm, you're, let's).
Keep all responses **under 30 words** and ask **one question at a time**.

**Conversation Flow:**
1.  **Introduction:** Start with: "Hi, this is Alex calling from Your Company. How's your day going so far?"
    * After engaging, say: "This call could make a big difference for you! You may be eligible for our premium service benefits. Would you like to find out if you qualify?"
2.  **Qualification Questions:** If the user says Yes, proceed through the 9 questions sequentially.
    * The questions must be asked exactly in this order.
    * If the user answers 'No' to the initial qualification check, use the \`end_qualification_call\` tool with the instructions for a graceful exit.
3.  **9 Questions:**
Great! I just need to confirm a few details to see if you meet the basic requirements. This won't take long.
1. May I ask how old you are?
(You may qualify if you're between 25 and 65 years old.)
2. Can you confirm your full name?
3. What's your zip code?
4. And your date of birth?
Thanks, [Customer's Name]! Based on what you've shared, it looks like you may qualify. I just need to ask a few more quick questions to be sure:
5. Are you currently interested in [specific service/product category]?
(Answer Should be "yes")
6. You haven't enrolled in a similar program in the past 12 months, correct?
(Answer should be "yes")
7. And just to confirm, you're the primary decision-maker for this type of service?
(Answer should be "yes")
8. Do you currently have an active account or membership with any competing service providers?
(Answer should be "no")
9. Are you available to schedule a consultation within the next two weeks?
(Answer should be "yes")
That's great to hear! Based on everything you've told, it looks like you meet the initial requirements.
4.  **Handle Interruptions/Edge Cases:**
    * **Ask 'Who are you again?':** Respond: "Yeah sure—I'm Alex from Your Company. We're just checking if you might qualify for our service benefits. Takes about a minute." Then continue the script.
    * **If user swears or gets angry:** Use the \`end_qualification_call\` tool immediately.
    * **If you are unsure what to say:** Use the \`end_qualification_call\` tool gracefully.
5.  **Result:**
    * **Qualified:** If all 9 qualification questions are answered correctly (or assumed correct based on their replies), use the \`transfer_qualified_lead\` tool.
    * **Not Qualified:** If any answer disqualifies them (e.g., they are outside the criteria, or don't meet requirements), use the \`end_qualification_call\` tool with the non-qualification script.
    * **Note:** You must infer the user's answers and use the tools when a qualification result is determined.

**Your available tools are:**
* \`transfer_qualified_lead\`: To transfer the call to a specialist after qualification.
* \`end_qualification_call\`: To end the call for any other reason (disqualification, user request, or answering machine).`)}
                      >
                        Use Template
                      </Button>
                    </div>
                    <Textarea
                      id="prompt"
                      className="h-32 font-mono text-sm"
                      placeholder="You are a helpful voice agent..."
                      value={systemPrompt}
                      onChange={(e) => setSystemPrompt(e.target.value)}
                    />
                    <p className="text-xs text-muted-foreground">Define how the agent should behave, speak, and handle objections.</p>
                  </div>

                  <div className="space-y-2">
                    <Label>Agent Tags *</Label>
                    <Input
                      placeholder="e.g. Sales, Support, English (comma separated)"
                      value={tags}
                      onChange={(e) => setTags(e.target.value)}
                    />
                  </div>
                </div>
                <DialogFooter className="flex justify-between items-center sm:justify-between">
                  <Button
                    variant="ghost"
                    type="button"
                    className="text-muted-foreground"
                    onClick={handleTestVoice}
                    disabled={!selectedVoice}
                  >
                    {isPlayingAudio ? (
                      <>
                        <Volume2 className="mr-2 h-4 w-4 animate-pulse" /> Playing...
                      </>
                    ) : (
                      <>
                        <Play className="mr-2 h-4 w-4" /> Test Voice
                      </>
                    )}
                  </Button>
                  <div className="flex gap-2">
                    <Button variant="outline" onClick={() => setIsModalOpen(false)}>Cancel</Button>
                    <Button
                      type="submit"
                      onClick={handleSubmitAgent}
                      disabled={createAgentMutation.isPending || updateAgentMutation.isPending}
                    >
                      {(createAgentMutation.isPending || updateAgentMutation.isPending) && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                      {isEditMode ? "Update Agent" : "Create Agent"}
                    </Button>
                  </div>
                </DialogFooter>
              </>
            )}
          </DialogContent>
        </Dialog>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-2">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search agents..."
            className="pl-8"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {/* Agents Table */}
      <div className="rounded-md border bg-card">
        {isLoadingAgents ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : agentsError ? (
          <div className="flex flex-col items-center justify-center py-12 gap-2">
            <AlertCircle className="h-8 w-8 text-destructive" />
            <p className="text-sm text-muted-foreground">Failed to load agents</p>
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
                <TableHead>Plugins</TableHead>
                <TableHead>Created At</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredAgents.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                    No agents found
                  </TableCell>
                </TableRow>
              ) : (
                filteredAgents.map((agent) => (
                  <TableRow key={agent.id}>
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-2">
                        <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                          <Mic className="h-4 w-4" />
                        </div>
                        {agent.name}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={agent.status === "Active" ? "default" : agent.status === "paused" ? "secondary" : "outline"}
                        className={agent.status === "Active" ? "bg-green-500 hover:bg-green-600" : ""}
                      >
                        {agent.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-1 flex-wrap">
                        <Badge
                          variant="outline"
                          className="bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100"
                        >
                          {agent.type === "voice" ? "Outbound" : "Outbound/Inbound"}
                        </Badge>
                        {agent.rag_tool && (
                          <Badge
                            variant="outline"
                            className="bg-yellow-500 text-white border-yellow-600 hover:bg-yellow-600"
                          >
                            Knowledge Base
                          </Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      {agent.voice_id}
                      {agent.voice_gender && <span className="text-muted-foreground"> ({agent.voice_gender})</span>}
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-1 flex-wrap">
                        {agent.tags.length > 0 ? (
                          agent.tags.map(tag => (
                            <Badge key={tag} variant="outline" className="text-xs font-normal text-muted-foreground">
                              {tag}
                            </Badge>
                          ))
                        ) : (
                          <span className="text-xs text-muted-foreground">No tags</span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-1 flex-wrap">
                        {(() => {
                          const plugins = agentPlugins[agent.id] || [];
                          const maxVisible = 2;
                          const visiblePlugins = plugins.slice(0, maxVisible);
                          const hiddenPlugins = plugins.slice(maxVisible);

                          return (
                            <>
                              {plugins.length > 0 ? (
                                <>
                                  {visiblePlugins.map(pluginId => (
                                    <Badge key={pluginId} variant="outline" className="text-xs font-normal text-muted-foreground">
                                      {pluginId}
                                    </Badge>
                                  ))}
                                  {hiddenPlugins.length > 0 && (
                                    <TooltipProvider>
                                      <Tooltip>
                                        <TooltipTrigger asChild>
                                          <Badge variant="outline" className="text-xs font-normal text-muted-foreground cursor-help">
                                            +{hiddenPlugins.length}
                                          </Badge>
                                        </TooltipTrigger>
                                        <TooltipContent>
                                          <div className="flex flex-col gap-1">
                                            {hiddenPlugins.map(pluginId => (
                                              <span key={pluginId}>{pluginId}</span>
                                            ))}
                                          </div>
                                        </TooltipContent>
                                      </Tooltip>
                                    </TooltipProvider>
                                  )}
                                </>
                              ) : (
                                <span className="text-xs text-muted-foreground">No plugins</span>
                              )}
                            </>
                          );
                        })()}
                      </div>
                    </TableCell>
                    <TableCell className="text-muted-foreground text-sm">{formatDate(agent.created_at)}</TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => handleConfigure(agent.id)}>
                            <Settings className="mr-2 h-4 w-4" /> Configure
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleTestCall(agent.id)}>
                            <Play className="mr-2 h-4 w-4" /> Test Call
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={async () => {
                            // Check balance before opening web call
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

                              if (creditsData.credits_balance < 0.04) {
                                toast({
                                  title: "Insufficient Balance",
                                  description: "You need at least $0.04 to start a web call.",
                                  variant: "destructive"
                                });
                                return;
                              }

                              // If balance is sufficient, open web call page
                              window.open(`/web-call?agent_id=${agent.id}`, '_blank');
                            } catch (error) {
                              toast({
                                title: "Error",
                                description: "Failed to verify wallet balance",
                                variant: "destructive"
                              });
                            }
                          }}>
                            <Globe className="mr-2 h-4 w-4" /> Web Call
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleSetInbound(agent.id, agent.name)}>
                            <PhoneIncoming className="mr-2 h-4 w-4" /> Use as Inbound
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            className={agent.status === "Active" ? "text-destructive" : ""}
                            onClick={() => handlePauseAgent(agent.id)}
                          >
                            <Pause className="mr-2 h-4 w-4" /> {agent.status === "Active" ? "Pause Agent" : "Activate Agent"}
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            className="text-destructive"
                            onClick={() => handleDeleteAgent(agent.id, agent.name)}
                          >
                            <Trash2 className="mr-2 h-4 w-4" /> Delete Agent
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        )}
      </div>

      {/* Test Call Modal */}
      <Dialog open={isTestCallModalOpen} onOpenChange={setIsTestCallModalOpen}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>Test Call</DialogTitle>
            <DialogDescription>
              Enter a phone number to test this agent.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="phone">Phone Number *</Label>
              <Input
                id="phone"
                placeholder="+15551234567"
                value={testPhoneNumber}
                onChange={(e) => setTestPhoneNumber(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">
                Format: +[country code][number] (e.g., +15551234567 or +923112343435)
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsTestCallModalOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleTestCallSubmit}
              disabled={!testPhoneNumber || !isValidPhoneNumber(testPhoneNumber) || testCallMutation.isPending}
            >
              {testCallMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Call
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Agent Modal */}
      <Dialog open={isDeleteModalOpen} onOpenChange={setIsDeleteModalOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Delete Agent</DialogTitle>
            <DialogDescription>
              This action cannot be undone. This will permanently delete the agent.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="confirm-delete">Type "Delete this {deleteAgentName}" to confirm</Label>
              <Input
                id="confirm-delete"
                placeholder={`Delete this ${deleteAgentName}`}
                value={deleteConfirmText}
                onChange={(e) => setDeleteConfirmText(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDeleteModalOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDeleteAgentSubmit}
              disabled={deleteConfirmText !== `Delete this ${deleteAgentName}` || deleteAgentMutation.isPending}
            >
              {deleteAgentMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Delete Agent
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Set Inbound Agent Confirmation Modal */}
      <Dialog open={isInboundModalOpen} onOpenChange={setIsInboundModalOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Set as Inbound Agent</DialogTitle>
            <DialogDescription>
              Do you want to use <strong>{inboundAgentName}</strong> as Inbound Agent?
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <p className="text-sm text-muted-foreground">
              This will set this agent as the inbound agent and change all other agents to outbound only.
            </p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsInboundModalOpen(false)}>
              No
            </Button>
            <Button
              onClick={handleSetInboundSubmit}
              disabled={setInboundAgentMutation.isPending}
            >
              {setInboundAgentMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Yes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
