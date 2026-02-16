import { Link, useLocation } from "wouter";
import {
  LayoutDashboard,
  Users,
  Contact2,
  Phone,
  Megaphone,
  Activity,
  Settings,
  Menu,
  Bell,
  LogOut,
  Workflow,
  BookOpen,
  PhoneIncoming,
  PhoneOutgoing,
  TestTube,
  Globe
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/use-auth";
import { API_BASE_URL } from "@/config/api";
import { fetchWithAuth } from "@/lib/api-utils";

interface SidebarProps {
  className?: string;
}

function Sidebar({ className }: SidebarProps) {
  const [location] = useLocation();

  const navigation = [
    { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { name: "Agents", href: "/agents", icon: Users },
    { name: "Knowledge Base", href: "/knowledge-base", icon: BookOpen },
    { name: "Contacts", href: "/contacts", icon: Contact2 },
    { name: "Twilio", href: "/twilio", icon: Phone },
    { name: "Campaigns", href: "/campaigns", icon: Megaphone },
    { name: "Monitoring", href: "/monitoring", icon: Activity },
    { name: "Workflows", href: "/workflows", icon: Workflow },
    { name: "Settings", href: "/settings", icon: Settings },
  ];

  return (
    <div className={cn("pb-12 min-h-screen bg-sidebar", className)}>
      <div className="space-y-4 py-4">
        <div className="px-4 py-2">
          <div className="flex items-center gap-2 px-2 mb-6">
            <img
              src="/alexor_logo_bg.png"
              alt="Alexor Logo"
              className="h-8 w-8 object-contain"
            />
            <h2 className="text-xl font-bold tracking-tight text-sidebar-foreground">
              Alexor
            </h2>
          </div>
          <div className="space-y-1">
            {navigation.map((item) => {
              const isActive = location === item.href;
              return (
                <Link key={item.name} href={item.href}>
                  <Button
                    variant={isActive ? "secondary" : "ghost"}
                    className={cn(
                      "w-full justify-start gap-2",
                      isActive
                        ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium"
                        : "text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent/50"
                    )}
                  >
                    <item.icon className="h-4 w-4" />
                    {item.name}
                  </Button>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

interface BillingSummary {
  inbound: { cost: number; time: number };
  outbound: { cost: number; time: number };
  test_call: { cost: number; time: number };
  web_call: { cost: number; time: number };
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const [billingSummary, setBillingSummary] = useState<BillingSummary | null>(null);

  // Fetch billing summary
  useEffect(() => {
    const fetchBillingSummary = async () => {
      if (!user?.user?.id) return;

      try {
        const response = await fetchWithAuth(`${API_BASE_URL}/api/billing/summary`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ user_id: user.user.id })
        });

        if (response.ok) {
          const data = await response.json();
          setBillingSummary(data);
        }
      } catch (error) {
        console.error('Failed to fetch billing summary:', error);
      }
    };

    fetchBillingSummary();
  }, [user?.user?.id]);

  const handleProfileClick = () => {
    setLocation("/settings");
  };

  const handleLogout = () => {
    // Clear session storage
    sessionStorage.clear();
    // Redirect to auth page
    setLocation("/auth");
  };

  // Get user initials for avatar fallback - support both snake_case and camelCase
  const firstName = (user?.user as any)?.first_name || user?.user?.firstName;
  const lastName = (user?.user as any)?.last_name || user?.user?.lastName;

  const userInitials = firstName && lastName
    ? `${firstName[0]}${lastName[0]}`.toUpperCase()
    : "U";

  const fullName = firstName && lastName
    ? `${firstName} ${lastName}`
    : "User";

  return (
    <div className="min-h-screen bg-background">
      {/* Mobile Sidebar */}
      <Sheet open={sidebarOpen} onOpenChange={setSidebarOpen}>
        <SheetContent side="left" className="p-0 bg-sidebar border-sidebar-border w-64">
          <Sidebar />
        </SheetContent>
      </Sheet>

      {/* Desktop Sidebar */}
      <div className="hidden md:flex w-64 flex-col fixed inset-y-0 z-50">
        <Sidebar />
      </div>

      {/* Main Content */}
      <div className="md:pl-64 flex flex-col min-h-screen">
        {/* Top Header */}
        <header className="sticky top-0 z-40 flex h-16 items-center gap-4 border-b bg-background px-6 shadow-sm">
          <Button
            variant="ghost"
            className="md:hidden -ml-2"
            size="icon"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu className="h-5 w-5" />
          </Button>

          {/* Billing Summary - Center */}
          <div className="flex-1 flex items-center justify-center gap-6">
            {billingSummary && (
              <>
                <span className="text-sm font-medium text-muted-foreground">Your overall Alexor Consumption</span>
                <div className="h-4 w-px bg-border" />

                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <div className="flex items-center gap-1.5 text-sm">
                        <PhoneIncoming className="h-4 w-4 text-blue-600" />
                        <span className="font-medium">${billingSummary.inbound.cost.toFixed(2)}</span>
                        <span className="text-muted-foreground text-xs">({billingSummary.inbound.time.toFixed(2)} min)</span>
                      </div>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>Inbound Calls</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>

                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <div className="flex items-center gap-1.5 text-sm">
                        <PhoneOutgoing className="h-4 w-4 text-green-600" />
                        <span className="font-medium">${billingSummary.outbound.cost.toFixed(2)}</span>
                        <span className="text-muted-foreground text-xs">({billingSummary.outbound.time.toFixed(2)} min)</span>
                      </div>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>Outbound Calls</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>

                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <div className="flex items-center gap-1.5 text-sm">
                        <TestTube className="h-4 w-4 text-purple-600" />
                        <span className="font-medium">${billingSummary.test_call.cost.toFixed(2)}</span>
                        <span className="text-muted-foreground text-xs">({billingSummary.test_call.time.toFixed(2)} min)</span>
                      </div>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>Test Calls</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>

                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <div className="flex items-center gap-1.5 text-sm">
                        <Globe className="h-4 w-4 text-orange-600" />
                        <span className="font-medium">${billingSummary.web_call.cost.toFixed(2)}</span>
                        <span className="text-muted-foreground text-xs">({billingSummary.web_call.time.toFixed(2)} min)</span>
                      </div>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>Web Calls</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </>
            )}
          </div>

          <div className="flex items-center gap-4">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="ghost" size="icon" className="rounded-full">
                    <Bell className="h-5 w-5" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Notifications will appear soon.</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <div className="flex items-center gap-2 border-l pl-4 ml-2 cursor-pointer hover:opacity-80 transition-opacity">
                  <div className="hidden md:block text-right mr-2">
                    <p className="text-sm font-medium leading-none">{fullName}</p>
                  </div>
                  <Avatar>
                    <AvatarImage src="https://github.com/shadcn.png" />
                    <AvatarFallback>{userInitials}</AvatarFallback>
                  </Avatar>
                </div>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>My Account</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleProfileClick}>
                  <Settings className="mr-2 h-4 w-4" />
                  Settings
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout} className="text-destructive focus:text-destructive">
                  <LogOut className="mr-2 h-4 w-4" />
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        <main className="flex-1 p-6 md:p-8 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
