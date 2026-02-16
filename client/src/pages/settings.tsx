import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Loader2, Wallet, CreditCard } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { useAuth } from "@/hooks/use-auth";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { loadStripe } from "@stripe/stripe-js";
import { Elements, CardElement, useStripe, useElements } from "@stripe/react-stripe-js";
import { API_BASE_URL } from "@/config/api";
import { fetchWithAuth } from "@/lib/api-utils";

// Initialize Stripe
const stripePromise = loadStripe("pk_test_51ScMbrFyqzsSVGNK6gSBAJW9ntqDdoCTIVPUzlXcCjnPHM8j9M9w7MNuUfUTfbWg0MAV1kvEhIV2cplAjQVhzurX00nY3Goq4g");

// Stripe Payment Form Component
function StripePaymentForm({ onSuccess }: { onSuccess: () => void }) {
  const stripe = useStripe();
  const elements = useElements();
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [amount, setAmount] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  const addCreditsMutation = useMutation({
    mutationFn: async (data: { amount: number; transaction_id: string }) => {
      const response = await fetchWithAuth(`${API_BASE_URL}/api/users/${user?.user?.id}/credits`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error('Failed to add credits');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/users/${user?.user?.id}/credits`] });
      toast({ title: "Success", description: "Credits added successfully!" });
      setAmount("");
      onSuccess();
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    const amountNum = parseFloat(amount);
    if (!amountNum || amountNum <= 0) {
      toast({ title: "Error", description: "Please enter a valid amount", variant: "destructive" });
      return;
    }

    setIsProcessing(true);

    try {
      const cardElement = elements.getElement(CardElement);
      if (!cardElement) {
        throw new Error("Card element not found");
      }

      // Create payment method
      const { error, paymentMethod } = await stripe.createPaymentMethod({
        type: 'card',
        card: cardElement,
      });

      if (error) {
        throw new Error(error.message);
      }

      // In a real implementation, you would send this to your backend
      // which would create a payment intent and confirm it
      // For now, we'll simulate success and use the payment method ID as transaction ID
      const transactionId = paymentMethod.id;

      // Add credits to user account
      await addCreditsMutation.mutateAsync({
        amount: amountNum,
        transaction_id: transactionId,
      });

      // Clear the card element
      cardElement.clear();
    } catch (error: any) {
      toast({
        title: "Payment Failed",
        description: error.message || "An error occurred during payment",
        variant: "destructive"
      });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="amount">Amount (USD)</Label>
        <Input
          id="amount"
          type="number"
          step="0.01"
          min="1"
          placeholder="Enter amount"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          disabled={isProcessing}
        />
      </div>

      <div className="space-y-2">
        <Label>Card Details</Label>
        <div className="border rounded-md p-3">
          <CardElement
            options={{
              style: {
                base: {
                  fontSize: '16px',
                  color: '#424770',
                  '::placeholder': {
                    color: '#aab7c4',
                  },
                },
                invalid: {
                  color: '#9e2146',
                },
              },
            }}
          />
        </div>
        <p className="text-xs text-muted-foreground">
          Test card: 4242 4242 4242 4242 | Any future date | Any 3 digits
        </p>
      </div>

      <Button type="submit" disabled={!stripe || isProcessing} className="w-full">
        {isProcessing && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        {isProcessing ? "Processing..." : "Add Credits"}
      </Button>
    </form>
  );
}

export default function Settings() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [callRecordingsEnabled, setCallRecordingsEnabled] = useState(false);
  const [isTogglingRecording, setIsTogglingRecording] = useState(false);

  // Load call recordings state from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('callRecordingsEnabled');
    if (saved !== null) {
      setCallRecordingsEnabled(JSON.parse(saved));
    }
  }, []);

  // Handle Call Recording toggle with API call
  const handleCallRecordingToggle = async (enabled: boolean) => {
    setIsTogglingRecording(true);
    try {
      const response = await fetchWithAuth(
        `${API_BASE_URL}/api/users/call_recording`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            user_id: user?.user?.id,
            call_recording: enabled
          })
        }
      );

      if (!response.ok) {
        throw new Error('Failed to update Call Recording setting');
      }

      const data = await response.json();

      // Check if backend prevented disabling due to fields in use
      if (data.agent_name && data.message) {
        // User tried to disable but has fields in use
        toast({
          title: "Cannot Disable",
          description: `${data.message}\n${data.agent_name}`,
          variant: "destructive",
        });
        // Don't change the toggle state
        return;
      }

      // Success case
      if (data.message === "success") {
        setCallRecordingsEnabled(enabled);
        localStorage.setItem('callRecordingsEnabled', JSON.stringify(enabled));

        toast({
          title: "Success",
          description: enabled
            ? "Call Recording add-on has been enabled successfully."
            : "Call Recording add-on has been disabled successfully.",
        });
      }
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to update Call Recording setting",
        variant: "destructive",
      });
    } finally {
      setIsTogglingRecording(false);
    }
  };

  // Get user info - support both snake_case and camelCase
  const firstName = (user?.user as any)?.first_name || user?.user?.firstName || "";
  const lastName = (user?.user as any)?.last_name || user?.user?.lastName || "";
  const email = user?.user?.email || "";
  const userInitials = firstName && lastName
    ? `${firstName[0]}${lastName[0]}`.toUpperCase()
    : "U";

  // Fetch wallet balance - disable caching to get fresh data every time
  const { data: creditsData, isLoading: isLoadingCredits } = useQuery({
    queryKey: [`/api/users/${user?.user?.id}/credits`],
    queryFn: async () => {
      const response = await fetchWithAuth(`${API_BASE_URL}/api/users/${user?.user?.id}/credits`);
      if (!response.ok) throw new Error('Failed to fetch credits');
      return response.json();
    },
    enabled: !!(user?.user?.id),
    staleTime: 0, // Always fetch fresh data
    gcTime: 0, // Don't cache
  });

  // Reset password mutation
  const resetPasswordMutation = useMutation({
    mutationFn: async (data: { reset_token: string; new_password: string }) => {
      const response = await fetchWithAuth(`${API_BASE_URL}/api/auth/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to reset password');
      }
      return response.json();
    },
    onSuccess: () => {
      toast({ title: "Success", description: "Password changed successfully" });
      setNewPassword("");
      setConfirmPassword("");
    },
    onError: (error: Error) => {
      if (error.message.includes('expired') || error.message.includes('invalid')) {
        toast({
          title: "Error",
          description: "Your session has expired. Please log in again to change your password.",
          variant: "destructive"
        });
      } else {
        toast({ title: "Error", description: error.message, variant: "destructive" });
      }
    },
  });

  const handleChangePassword = () => {
    // Validation
    if (!newPassword || !confirmPassword) {
      toast({ title: "Error", description: "Please fill in all fields", variant: "destructive" });
      return;
    }

    if (newPassword !== confirmPassword) {
      toast({ title: "Error", description: "Passwords do not match", variant: "destructive" });
      return;
    }

    if (newPassword.length < 6) {
      toast({ title: "Error", description: "Password must be at least 6 characters", variant: "destructive" });
      return;
    }

    // Get reset token from user session
    const resetToken = user?.token;

    if (!resetToken) {
      toast({
        title: "Error",
        description: "No valid session found. Please log in again.",
        variant: "destructive"
      });
      return;
    }

    resetPasswordMutation.mutate({
      reset_token: resetToken,
      new_password: newPassword,
    });
  };

  return (
    <div className="space-y-6 max-w-5xl animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Settings</h1>
        <p className="text-muted-foreground">Manage your account, billing, and team preferences.</p>
      </div>

      <Tabs defaultValue="profile" className="space-y-4">
        <TabsList>
          <TabsTrigger value="profile">Profile</TabsTrigger>
          <TabsTrigger value="billing">Billing</TabsTrigger>
          <TabsTrigger value="team">Team</TabsTrigger>
          <TabsTrigger value="addons">Add-ons</TabsTrigger>
        </TabsList>

        <TabsContent value="profile" className="space-y-4">
          {/* Profile Information - Read Only */}
          <Card>
            <CardHeader>
              <CardTitle>Profile Information</CardTitle>
              <CardDescription>Your personal account details.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center gap-4">
                <Avatar className="h-20 w-20">
                  <AvatarImage src="https://github.com/shadcn.png" />
                  <AvatarFallback>{userInitials}</AvatarFallback>
                </Avatar>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="firstName">First name</Label>
                  <Input id="firstName" value={firstName} readOnly disabled className="bg-muted" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="lastName">Last name</Label>
                  <Input id="lastName" value={lastName} readOnly disabled className="bg-muted" />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" value={email} readOnly disabled className="bg-muted" />
              </div>
            </CardContent>
          </Card>

          {/* Change Password */}
          <Card>
            <CardHeader>
              <CardTitle>Change Password</CardTitle>
              <CardDescription>Update your password to keep your account secure.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="newPassword">New Password</Label>
                <Input
                  id="newPassword"
                  type="password"
                  placeholder="Enter new password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="confirmPassword">Confirm Password</Label>
                <Input
                  id="confirmPassword"
                  type="password"
                  placeholder="Confirm new password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
              </div>
            </CardContent>
            <CardFooter>
              <Button
                onClick={handleChangePassword}
                disabled={resetPasswordMutation.isPending}
              >
                {resetPasswordMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Save Changes
              </Button>
            </CardFooter>
          </Card>
        </TabsContent>

        <TabsContent value="billing" className="space-y-4">
          {/* Wallet Balance */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Wallet className="h-5 w-5" />
                Wallet Balance
              </CardTitle>
              <CardDescription>Your current account balance.</CardDescription>
            </CardHeader>
            <CardContent>
              {isLoadingCredits ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              ) : (
                <>
                  <div className="text-4xl font-bold text-primary">
                    ${creditsData?.credits_balance?.toFixed(2) || "0.00"}
                  </div>
                  <p className="text-sm text-muted-foreground mt-4">
                    To recharge your account contact administrator:{" "}
                    <a
                      href={`mailto:hello@agentox.ai?subject=Account Recharge: ${user?.user?.id}&body=Hi Agentox, I need to recharge my account with <enter-your-amount> $, please send me billing options. Thanks`}
                      className="text-primary hover:underline font-medium"
                    >
                      hello@agentox.ai
                    </a>
                  </p>
                </>
              )}
            </CardContent>
          </Card>

          {/* Add Credits with Stripe */}
          {/* <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="h-5 w-5" />
                Add Credits
              </CardTitle>
              <CardDescription>Add funds to your wallet using a credit or debit card.</CardDescription>
            </CardHeader>
            <CardContent>
              <Elements stripe={stripePromise}>
                <StripePaymentForm
                  onSuccess={() => {
                    queryClient.invalidateQueries({ queryKey: [`/api/users/${user?.user?.id}/credits`] });
                  }}
                />
              </Elements>
            </CardContent>
          </Card> */}
        </TabsContent>

        <TabsContent value="team">
          <Card>
            <CardHeader>
              <CardTitle>Team Collaboration</CardTitle>
              <CardDescription>Invite team members to collaborate on campaigns.</CardDescription>
            </CardHeader>
            <CardContent className="py-12">
              <div className="text-center text-muted-foreground">
                <p className="text-lg">Feature will be added soon, where you can invite your team mates to collaborate.</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="addons" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Available Add-ons</CardTitle>
              <CardDescription>Enhance your experience with premium features.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Call Recordings Add-on */}
              <div className="border rounded-lg p-6 space-y-4">
                <div className="flex items-start justify-between">
                  <div className="space-y-2 flex-1">
                    <div className="flex items-center gap-3">
                      <h3 className="text-lg font-semibold">Call Recordings</h3>
                      <span className="text-sm font-medium text-primary bg-primary/10 px-2 py-1 rounded">
                        $0.01 / minute
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      This feature will allow you to record calls handled by agents in campaigns and will help to send information on attached plugins based on conversation in recorded session. Moreover, you can have options to listen to recording and see transcription on monitoring page.
                    </p>
                  </div>
                  <div className="ml-6">
                    <Switch
                      checked={callRecordingsEnabled}
                      onCheckedChange={handleCallRecordingToggle}
                      disabled={isTogglingRecording}
                    />
                  </div>
                </div>
                {callRecordingsEnabled && (
                  <div className="pt-2 border-t">
                    <p className="text-sm text-green-600 dark:text-green-400 flex items-center gap-2">
                      <span className="h-2 w-2 bg-green-600 dark:bg-green-400 rounded-full"></span>
                      Call Recordings is now enabled
                    </p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
