import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Phone, CheckCircle2, AlertCircle, Copy, XCircle, Loader2, ArrowLeft } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { API_BASE_URL } from "@/config/api";
import { fetchWithAuth } from "@/lib/api-utils";

interface TwilioConfig {
  id?: string;
  account_sid: string;
  auth_token?: string;
  phone_number: string;
  webhook_url?: string;
  status?: string;
  friendly_name?: string;
  type?: string;
}

interface TwilioGetResponse {
  account_sid: string;
  auth_token?: string;
  friendly_name: string;
  id: string;
  phone_number: string;
  status: boolean;
  type: string;
  webhook_url: string;
}

interface TwilioPostResponse {
  account_sid: string;
  friendly_name: string;
  id: string;
  message: string;
  phone_number: string;
  status: boolean;
  type: string;
  webhook_url: string;
}

interface CustomSipGetResponse {
  id: string;
  name: string;
  address: string;
  number: string[];
  username: string;
  password: string;
  livekit_trunk_id: string | null;
}

interface CustomSipPostResponse {
  message: string;
  name: string;
  address: string;
  number: string[];
  username: string;
}

export default function Twilio() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient(); // Added useQueryClient

  // Integration selection state
  const [selectedIntegration, setSelectedIntegration] = useState<null | "twilio" | "customsip">(null);

  const [accountSid, setAccountSid] = useState("");
  const [authToken, setAuthToken] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [webhookUrl, setWebhookUrl] = useState("");
  const [connectionStatus, setConnectionStatus] = useState<"connected" | "failed" | "none">("none");
  const [friendlyName, setFriendlyName] = useState("");
  const [accountType, setAccountType] = useState("");

  // Custom SIP Trunk state
  const [sipTrunkName, setSipTrunkName] = useState("");
  const [sipAddress, setSipAddress] = useState("");
  const [sipNumbers, setSipNumbers] = useState("");
  const [sipAuthUsername, setSipAuthUsername] = useState("");
  const [sipAuthPassword, setSipAuthPassword] = useState("");
  const [sipConnectionStatus, setSipConnectionStatus] = useState<"connected" | "failed" | "none">("none");

  // Fetch existing Twilio configuration on mount
  const { data: existingConfig, isLoading } = useQuery<TwilioGetResponse>({
    queryKey: [`/api/users/${user?.user?.id}/twilio`],
    queryFn: async () => {
      const response = await fetchWithAuth(`${API_BASE_URL}/api/users/${user?.user?.id}/twilio`);
      if (!response.ok) {
        if (response.status === 404) {
          return null;
        }
        throw new Error("Failed to fetch Twilio configuration");
      }
      return response.json();
    },
    enabled: !!(user?.user?.id),
  });

  // Fetch existing Custom SIP configuration
  const { data: existingSipConfig, isLoading: isLoadingSip } = useQuery<CustomSipGetResponse>({
    queryKey: [`/api/users/${user?.user?.id}/customsip`],
    queryFn: async () => {
      const response = await fetchWithAuth(`${API_BASE_URL}/api/users/${user?.user?.id}/customsip`);
      if (!response.ok) {
        if (response.status === 404) {
          return null;
        }
        throw new Error("Failed to fetch Custom SIP configuration");
      }
      return response.json();
    },
    enabled: !!(user?.user?.id),
  });

  // Update form fields when existing config is loaded
  useEffect(() => {
    if (existingConfig) {
      setAccountSid(existingConfig.account_sid || "");
      setPhoneNumber(existingConfig.phone_number || "");
      setWebhookUrl(existingConfig.webhook_url || "");
      setConnectionStatus(existingConfig.status === true ? "connected" : "failed");
      setFriendlyName(existingConfig.friendly_name && existingConfig.friendly_name !== "N/A" ? existingConfig.friendly_name : "");
      setAccountType(existingConfig.type && existingConfig.type !== "N/A" ? existingConfig.type : "");
    }
  }, [existingConfig]);

  // Update SIP form fields when existing config is loaded
  useEffect(() => {
    if (existingSipConfig) {
      setSipTrunkName(existingSipConfig.name || "");
      setSipAddress(existingSipConfig.address || "");
      setSipNumbers(Array.isArray(existingSipConfig.number) ? existingSipConfig.number.join(", ") : existingSipConfig.number || "");
      setSipAuthUsername(existingSipConfig.username || "");
      setSipConnectionStatus("connected");
    }
  }, [existingSipConfig]);

  // Save Twilio configuration mutation
  const saveMutation = useMutation({
    mutationFn: async (data: { account_sid: string; auth_token: string; phone_number: string }) => {
      const response = await fetchWithAuth(`${API_BASE_URL}/api/users/${user?.user?.id}/twilio`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });
      if (!response.ok) {
        throw new Error("Failed to save Twilio configuration");
      }
      return response.json();
    },
    onSuccess: (data: TwilioPostResponse) => {
      setWebhookUrl(data.webhook_url || "");
      setConnectionStatus(data.status === true ? "connected" : "failed");
      setFriendlyName(data.friendly_name && data.friendly_name !== "N/A" ? data.friendly_name : "");
      setAccountType(data.type && data.type !== "N/A" ? data.type : "");
      queryClient.invalidateQueries({ queryKey: [`/api/users/${user?.user?.id}/twilio`] }); // Invalidate query to refetch latest config

      toast({
        title: "Success",
        description: data.message || "Twilio configuration saved successfully",
      });
    },
    onError: (error: Error) => {
      setConnectionStatus("failed");
      toast({
        title: "Connection Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleSaveAndTest = () => {
    if (!accountSid.trim() || !authToken.trim() || !phoneNumber.trim()) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    saveMutation.mutate({
      account_sid: accountSid,
      auth_token: authToken,
      phone_number: phoneNumber,
    });
  };

  const handleCopyWebhook = async () => {
    if (!webhookUrl) return;

    try {
      await navigator.clipboard.writeText(webhookUrl);
      toast({
        title: "Copied!",
        description: "Webhook URL copied to clipboard",
      });
    } catch (error) {
      toast({
        title: "Failed to copy",
        description: "Please copy the URL manually",
        variant: "destructive",
      });
    }
  };

  // Custom SIP Trunk mutation
  const sipTrunkMutation = useMutation({
    mutationFn: async (data: {
      name: string;
      address: string;
      number: string[];
      username: string;
      password: string;
    }) => {
      const response = await fetchWithAuth(`${API_BASE_URL}/api/users/${user?.user?.id}/customsip`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error("Failed to save Custom SIP configuration");
      }

      return response.json();
    },
    onSuccess: (data: CustomSipPostResponse) => {
      setSipConnectionStatus("connected");
      toast({
        title: "Success",
        description: data.message || "Custom SIP Trunk configured successfully",
      });
    },
    onError: (error: Error) => {
      setSipConnectionStatus("failed");
      toast({
        title: "Configuration Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleSaveSipTrunk = () => {
    if (!sipTrunkName.trim() || !sipAddress.trim() || !sipNumbers.trim() || !sipAuthUsername.trim() || !sipAuthPassword.trim()) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    const numbersArray = sipNumbers.split(',').map(num => num.trim()).filter(num => num.length > 0);

    if (numbersArray.length === 0) {
      toast({
        title: "Validation Error",
        description: "Please provide at least one phone number",
        variant: "destructive",
      });
      return;
    }

    sipTrunkMutation.mutate({
      name: sipTrunkName,
      address: sipAddress,
      number: numbersArray,
      username: sipAuthUsername,
      password: sipAuthPassword,
    });
  };

  if (isLoading || isLoadingSip) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  // Integration Selection View
  if (selectedIntegration === null) {
    return (
      <div className="space-y-6 animate-in fade-in duration-500">
        <div className="text-center">
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Phone Integration</h1>
          <p className="text-muted-foreground mt-2">Choose your preferred integration method</p>
        </div>

        <div className="flex items-center justify-center min-h-[50vh]">
          <div className="grid gap-6 md:grid-cols-2 max-w-4xl w-full">
            {/* Twilio Integration Card */}
            <Card
              className="cursor-pointer transition-all hover:shadow-lg hover:scale-105 border-2 hover:border-primary"
              onClick={() => setSelectedIntegration("twilio")}
            >
              <CardHeader className="text-center pb-4">
                <div className="flex justify-center mb-4">
                  <img
                    src="/twilio_logo.png"
                    alt="Twilio"
                    className="h-24 w-24 object-contain"
                  />
                </div>
                <CardTitle className="text-2xl">Twilio Integration</CardTitle>
                <CardDescription className="text-base mt-2">
                  Connect your Twilio account for reliable cloud-based calling
                </CardDescription>
              </CardHeader>
              <CardContent className="text-center">
                <ul className="text-sm text-muted-foreground space-y-2">
                  <li>✓ Easy setup with API credentials</li>
                  <li>✓ Global coverage and reliability</li>
                  <li>✓ Pay-as-you-go pricing</li>
                </ul>
              </CardContent>
            </Card>

            {/* Custom SIP Integration Card */}
            <Card
              className="cursor-pointer transition-all hover:shadow-lg hover:scale-105 border-2 hover:border-primary"
              onClick={() => setSelectedIntegration("customsip")}
            >
              <CardHeader className="text-center pb-4">
                <div className="flex justify-center mb-4">
                  <img
                    src="/custom_sip_logo.png"
                    alt="Custom SIP"
                    className="h-24 w-24 object-contain"
                  />
                </div>
                <CardTitle className="text-2xl">Custom SIP Integration</CardTitle>
                <CardDescription className="text-base mt-2">
                  Use your own SIP provider for maximum flexibility
                </CardDescription>
              </CardHeader>
              <CardContent className="text-center">
                <ul className="text-sm text-muted-foreground space-y-2">
                  <li>✓ Bring your own provider</li>
                  <li>✓ Full control over configuration</li>
                  <li>✓ Cost-effective for high volume</li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  // Twilio Configuration Form
  if (selectedIntegration === "twilio") {
    return (
      <div className="space-y-6 max-w-4xl animate-in fade-in duration-500">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setSelectedIntegration(null)}
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-foreground">Twilio Integration</h1>
            <p className="text-muted-foreground">Configure your Twilio account for calling capabilities.</p>
          </div>
        </div>

        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Phone className="h-5 w-5 text-primary" />
              Configuration
            </CardTitle>
            <CardDescription>
              Enter your Twilio API credentials. You can find these in your Twilio Dashboard.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="sid">Account SID</Label>
              <Input
                id="sid"
                placeholder="AC..."
                className="font-mono"
                value={accountSid}
                onChange={(e) => setAccountSid(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="token">Auth Token</Label>
              <Input
                id="token"
                type="password"
                placeholder="••••••••••••••••••••••••"
                value={authToken}
                onChange={(e) => setAuthToken(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">Twilio Phone Number</Label>
              <Input
                id="phone"
                placeholder="+1234567890"
                className="font-mono"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">Must be a purchased number in your Twilio account.</p>
            </div>

            {friendlyName && (
              <div className="pt-2 space-y-1 text-sm">
                <p className="text-muted-foreground">
                  <span className="font-medium">Account:</span> {friendlyName}
                </p>
                {accountType && (
                  <p className="text-muted-foreground">
                    <span className="font-medium">Type:</span> {accountType}
                  </p>
                )}
              </div>
            )}
          </CardContent>
          <CardFooter className="flex justify-between border-t p-6">
            <div className="flex items-center text-sm font-medium">
              {connectionStatus === "connected" && (
                <>
                  <CheckCircle2 className="mr-2 h-4 w-4 text-green-600" />
                  <span className="text-green-600">Connected</span>
                </>
              )}
              {connectionStatus === "failed" && (
                <>
                  <XCircle className="mr-2 h-4 w-4 text-red-600" />
                  <span className="text-red-600">Connection Failed</span>
                </>
              )}
              {connectionStatus === "none" && (
                <span className="text-muted-foreground">Not configured</span>
              )}
            </div>
            <Button
              onClick={handleSaveAndTest}
              disabled={saveMutation.isPending}
            >
              {saveMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Save & Test Connection
            </Button>
          </CardFooter>
        </Card>

        {webhookUrl && (
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Webhook Configuration Required</AlertTitle>
            <AlertDescription>
              <p className="mb-2">Copy this webhook URL and add it to your Twilio phone number configuration:</p>
              <div className="flex items-center gap-2 mt-2">
                <code className="flex-1 bg-muted px-3 py-2 rounded text-sm font-mono break-all">
                  {webhookUrl}
                </code>
                <Button size="sm" variant="outline" onClick={handleCopyWebhook}>
                  <Copy className="h-4 w-4" />
                </Button>
              </div>
            </AlertDescription>
          </Alert>
        )}
      </div>
    );
  }

  // Custom SIP Configuration Form
  if (selectedIntegration === "customsip") {
    return (
      <div className="space-y-6 max-w-4xl animate-in fade-in duration-500">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setSelectedIntegration(null)}
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-foreground">Custom SIP Integration</h1>
            <p className="text-muted-foreground">Configure a third-party SIP provider for calling capabilities.</p>
          </div>
        </div>

        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Phone className="h-5 w-5 text-primary" />
              Custom SIP Trunk
            </CardTitle>
            <CardDescription>
              Configure a third-party SIP provider for calling capabilities.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="sip-name">Trunk Name *</Label>
              <Input
                id="sip-name"
                placeholder="e.g., My Custom Trunk"
                value={sipTrunkName}
                onChange={(e) => setSipTrunkName(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="sip-address">SIP Address *</Label>
              <Input
                id="sip-address"
                placeholder="provider-sip-domain.com"
                className="font-mono"
                value={sipAddress}
                onChange={(e) => setSipAddress(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">Provider's SIP termination domain</p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="sip-numbers">Phone Number(s) *</Label>
              <Input
                id="sip-numbers"
                placeholder="+1234567890 or +1234567890, +0987654321"
                className="font-mono"
                value={sipNumbers}
                onChange={(e) => setSipNumbers(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">E.164 format. Separate multiple numbers with commas.</p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="sip-username">Auth Username *</Label>
              <Input
                id="sip-username"
                placeholder="SIP credential username"
                value={sipAuthUsername}
                onChange={(e) => setSipAuthUsername(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="sip-password">Auth Password *</Label>
              <Input
                id="sip-password"
                type="password"
                placeholder="••••••••••••••••••••••••"
                value={sipAuthPassword}
                onChange={(e) => setSipAuthPassword(e.target.value)}
              />
            </div>
          </CardContent>
          <CardFooter className="flex justify-between border-t p-6">
            <div className="flex items-center text-sm font-medium">
              {sipConnectionStatus === "connected" && (
                <>
                  <CheckCircle2 className="mr-2 h-4 w-4 text-green-600" />
                  <span className="text-green-600">Connected</span>
                </>
              )}
              {sipConnectionStatus === "failed" && (
                <>
                  <XCircle className="mr-2 h-4 w-4 text-red-600" />
                  <span className="text-red-600">Connection Failed</span>
                </>
              )}
              {sipConnectionStatus === "none" && (
                <span className="text-muted-foreground">Not configured</span>
              )}
            </div>
            <Button
              onClick={handleSaveSipTrunk}
              disabled={sipTrunkMutation.isPending}
            >
              {sipTrunkMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Configure SIP Trunk
            </Button>
          </CardFooter>
        </Card>
      </div>
    );
  }

  return null;
}
