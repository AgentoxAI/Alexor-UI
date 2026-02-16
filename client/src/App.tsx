import { Switch, Route, Redirect } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import DashboardLayout from "@/components/layout/DashboardLayout";
import NotFound from "@/pages/not-found";
import AuthPage from "@/pages/auth-page";
import ForgotPassword from "@/pages/forgot-password";
import { AuthProvider, useAuth } from "@/hooks/use-auth";
import { ProtectedRoute } from "./lib/protected-route";

// Placeholder pages - will be implemented in next step
import Dashboard from "@/pages/dashboard";
import Agents from "@/pages/agents";
import KnowledgeBase from "@/pages/knowledge-base";
import KnowledgeBaseCreate from "@/pages/knowledge-base-create";
import Contacts from "@/pages/contacts";
import Twilio from "@/pages/twilio";
import Campaigns from "@/pages/campaigns";
import Monitoring from "@/pages/monitoring";
import Settings from "@/pages/settings";
import Workflows from "@/pages/workflows";
import WebCall from "@/pages/web-call";
import GoogleCalendarConfig from "@/pages/google-calendar-config";
import OutlookCalendarConfig from "@/pages/outlook-calendar-config";
import Landing from "@/pages/Landing";
import ZohoConfig from "@/pages/zoho-config";
import PrivacyPolicy from "@/pages/privacy-policy";
import TermsOfService from "@/pages/terms-of-service";
import AuditLogs from "@/pages/audit-logs";

function Router() {
  const { user } = useAuth();

  return (
    <Switch>
      {/* Public Routes */}
      <Route path="/" component={Landing} />
      <Route path="/auth" component={AuthPage} />
      <Route path="/forgot-password" component={ForgotPassword} />
      <Route path="/web-call" component={WebCall} />

      {/* Protected Routes */}
      <Route path="/privacy-policy" component={PrivacyPolicy} />
      <Route path="/terms-of-service" component={TermsOfService} />
      <ProtectedRoute
        path="/workflows/google-calendar"
        component={() => (
          <DashboardLayout>
            <GoogleCalendarConfig />
          </DashboardLayout>
        )}
      />
      <ProtectedRoute
        path="/workflows/outlook-calendar"
        component={() => (
          <DashboardLayout>
            <OutlookCalendarConfig />
          </DashboardLayout>
        )}
      />
      <ProtectedRoute
        path="/workflows/zoho"
        component={() => (
          <DashboardLayout>
            <ZohoConfig />
          </DashboardLayout>
        )}
      />
      <ProtectedRoute
        path="/knowledge-base/create"
        component={() => (
          <DashboardLayout>
            <KnowledgeBaseCreate />
          </DashboardLayout>
        )}
      />
      <ProtectedRoute
        path="/dashboard"
        component={() => (
          <DashboardLayout>
            <Dashboard />
          </DashboardLayout>
        )}
      />
      <ProtectedRoute
        path="/agents"
        component={() => (
          <DashboardLayout>
            <Agents />
          </DashboardLayout>
        )}
      />
      <ProtectedRoute
        path="/knowledge-base"
        component={() => (
          <DashboardLayout>
            <KnowledgeBase />
          </DashboardLayout>
        )}
      />
      <ProtectedRoute
        path="/contacts"
        component={() => (
          <DashboardLayout>
            <Contacts />
          </DashboardLayout>
        )}
      />
      <ProtectedRoute
        path="/twilio"
        component={() => (
          <DashboardLayout>
            <Twilio />
          </DashboardLayout>
        )}
      />
      <ProtectedRoute
        path="/campaigns"
        component={() => (
          <DashboardLayout>
            <Campaigns />
          </DashboardLayout>
        )}
      />
      <ProtectedRoute
        path="/monitoring"
        component={() => (
          <DashboardLayout>
            <Monitoring />
          </DashboardLayout>
        )}
      />
      <ProtectedRoute
        path="/workflows"
        component={() => (
          <DashboardLayout>
            <Workflows />
          </DashboardLayout>
        )}
      />
      <ProtectedRoute
        path="/settings"
        component={() => (
          <DashboardLayout>
            <Settings />
          </DashboardLayout>
        )}
      />
      <ProtectedRoute
        path="/audit-logs"
        component={() => (
          <DashboardLayout>
            <AuditLogs />
          </DashboardLayout>
        )}
      />

      {/* 404 */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
