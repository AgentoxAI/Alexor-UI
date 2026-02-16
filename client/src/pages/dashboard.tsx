import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Phone,
  Clock,
  Users,
  DollarSign,
  TrendingUp,
  ArrowUpRight,
  Play,
  Upload,
  Link as LinkIcon,
  Loader2,
  AlertCircle
} from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar
} from "recharts";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { getQueryFn } from "@/lib/queryClient";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";

interface DashboardMetrics {
  calls_today?: number;
  calls_today_change?: string;
  total_call_hours?: number;
  call_hours_change?: string;
  active_campaigns?: number;
  paused_campaigns?: number;
  agents_status?: string;
  active_agents?: number;
  total_cost?: number;
  cost_change?: string;
  success_rate?: number;
  success_rate_change?: string;
}

interface CallsOverTimeData {
  time: string;
  calls: number;
}

interface CallsOverTimeResponse {
  data: CallsOverTimeData[];
  start_time: string;
  end_time: string;
}

interface CallOutcome {
  status: string;
  count: number;
  percentage: number;
}

interface CallOutcomesResponse {
  data: CallOutcome[];
  total_calls: number;
}

interface AgentPerformance {
  agent_name: string;
  total_calls: number;
  completed_calls: number;
  success_rate: number;
  avg_duration_seconds: number;
  total_duration_hours: number;
}

interface AgentPerformanceResponse {
  data: AgentPerformance[];
}

export default function Dashboard() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const handleStartCampaign = () => {
    setLocation("/campaigns");
  };

  console.log("Dashboard: user object", user);
  console.log("Dashboard: user?.user?.id", user?.user?.id);

  // Fetch dashboard metrics from API
  const { data: metricsData, isLoading, error } = useQuery<DashboardMetrics>({
    queryKey: [`/api/dashboard/metrics?user_id=${user?.user?.id}`],
    queryFn: getQueryFn({ on401: "returnNull" }),
    enabled: !!(user?.user?.id),
  });

  // Fetch calls over time data
  const { data: callsOverTimeData } = useQuery<CallsOverTimeResponse>({
    queryKey: [`/api/dashboard/calls-over-time?user_id=${user?.user?.id}`],
    queryFn: getQueryFn({ on401: "returnNull" }),
    enabled: !!(user?.user?.id),
  });

  // Fetch call outcomes data
  const { data: callOutcomesData } = useQuery<CallOutcomesResponse>({
    queryKey: [`/api/dashboard/call-outcomes?user_id=${user?.user?.id}`],
    queryFn: getQueryFn({ on401: "returnNull" }),
    enabled: !!(user?.user?.id),
  });

  // Fetch agent performance data
  const { data: agentPerformanceData } = useQuery<AgentPerformanceResponse>({
    queryKey: [`/api/dashboard/agent-performance?user_id=${user?.user?.id}`],
    queryFn: getQueryFn({ on401: "returnNull" }),
    enabled: !!(user?.user?.id),
  });

  console.log("Dashboard: metricsData", metricsData);
  console.log("Dashboard: isLoading", isLoading);
  console.log("Dashboard: error", error);

  // Map API data to KPI format
  const kpiData = [
    {
      title: "Calls Today",
      value: metricsData?.calls_today?.toString() || "0",
      change: "+0%", // API doesn't provide change data
      icon: Phone,
      trend: "neutral" as const
    },
    {
      title: "Total Call Hours",
      value: `${metricsData?.total_call_hours?.toFixed(2) || 0}h`,
      change: "+0%",
      icon: Clock,
      trend: "neutral" as const
    },
    {
      title: "Active Campaigns",
      value: metricsData?.active_campaigns?.toString() || "0",
      change: "All active",
      icon: Megaphone,
      trend: "neutral" as const
    },
    {
      title: "Active Agents",
      value: metricsData?.active_agents?.toString() || "0",
      change: "All online",
      icon: Users,
      trend: "neutral" as const
    },
    {
      title: "Total Cost",
      value: `$${metricsData?.total_cost?.toFixed(2) || 0}`,
      change: "+0%",
      icon: DollarSign,
      trend: "neutral" as const
    },
    {
      title: "Success Rate",
      value: `${metricsData?.success_rate?.toFixed(1) || 0}%`,
      change: "+0%",
      icon: TrendingUp,
      trend: "neutral" as const
    },
  ];

  // Transform API data for charts
  const callsData = callsOverTimeData?.data.map(item => ({
    time: new Date(item.time).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false }),
    calls: item.calls
  })) || [];

  const statusData = callOutcomesData?.data.map((item, index) => ({
    name: item.status,
    value: item.count,
    color: `hsl(var(--chart-${(index % 4) + 1}))`
  })) || [];

  const agentPerfData = agentPerformanceData?.data.map(item => ({
    name: item.agent_name, // Extract short name
    calls: item.total_calls,
    success: item.completed_calls,
    TotalDuration: item.total_duration_hours,

  })) || [];
  // .split(' - ')[1] || item.agent_name.split(' ')[0]

  // Loading state
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <AlertCircle className="h-12 w-12 text-destructive" />
        <h2 className="text-xl font-semibold">Failed to load dashboard metrics</h2>
        <p className="text-muted-foreground">{error.message}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Dashboard</h1>
        <div className="flex items-center gap-2">
          <Button size="sm" className="bg-primary hover:bg-primary/90 text-white" onClick={handleStartCampaign}>
            <Play className="mr-2 h-4 w-4" /> Start Campaign
          </Button>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {kpiData.map((kpi, i) => (
          <Card key={i} className="overflow-hidden border-l-4 border-l-primary shadow-sm hover:shadow-md transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 p-4">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {kpi.title}
              </CardTitle>
              <kpi.icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent className="p-4 pt-0">
              <div className="text-2xl font-bold text-foreground">{kpi.value}</div>
              <p className="text-xs text-muted-foreground mt-1 flex items-center">
                {kpi.trend === "up" && <ArrowUpRight className="mr-1 h-3 w-3 text-green-500" />}
                <span className={kpi.trend === "up" ? "text-green-600" : "text-muted-foreground"}>
                  {kpi.change}
                </span>
                <span className="ml-1 opacity-70">from last month</span>
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts Row 1 */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        {/* Line Chart */}
        <Card className="col-span-4 shadow-sm">
          <CardHeader>
            <CardTitle>Calls Over Time</CardTitle>
            <CardDescription>Hourly call volume for today</CardDescription>
          </CardHeader>
          <CardContent className="pl-2">
            <div className="h-[300px]">
              {callsData.length === 0 ? (
                <div className="h-full flex items-center justify-center text-muted-foreground">
                  <div className="text-center">
                    <AlertCircle className="h-12 w-12 mx-auto mb-2 opacity-50" />
                    <p className="text-sm font-medium">Data Not Available</p>
                  </div>
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={callsData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                    <XAxis
                      dataKey="time"
                      stroke="hsl(var(--muted-foreground))"
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis
                      stroke="hsl(var(--muted-foreground))"
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(value) => `${value}`}
                    />
                    <Tooltip
                      contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '8px' }}
                    />
                    <Line
                      type="monotone"
                      dataKey="calls"
                      stroke="hsl(var(--primary))"
                      strokeWidth={3}
                      dot={{ r: 4, fill: 'hsl(var(--primary))', strokeWidth: 2, stroke: 'white' }}
                      activeDot={{ r: 6 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Pie Chart */}
        <Card className="col-span-3 shadow-sm">
          <CardHeader>
            <CardTitle>Call Outcomes</CardTitle>
            <CardDescription>Distribution of call statuses</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] flex items-center justify-center">
              {statusData.length === 0 ? (
                <div className="h-full flex items-center justify-center text-muted-foreground">
                  <div className="text-center">
                    <AlertCircle className="h-12 w-12 mx-auto mb-2 opacity-50" />
                    <p className="text-sm font-medium">Data Not Available</p>
                  </div>
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={statusData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={90}
                      paddingAngle={5}
                      dataKey="value"
                      stroke="none"
                    >
                      {statusData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>
            {statusData.length > 0 && (
              <div className="flex justify-center gap-4 text-sm">
                {statusData.map((item, i) => (
                  <div key={i} className="flex items-center gap-1">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }}></div>
                    <span className="text-muted-foreground">{item.name}</span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Charts Row 2 + Quick Actions */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        {/* Bar Chart */}
        <Card className="col-span-4 shadow-sm">
          <CardHeader>
            <CardTitle>Agent Performance</CardTitle>
            <CardDescription>Calls vs Successful Conversions</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[250px]">
              {agentPerfData.length === 0 ? (
                <div className="h-full flex items-center justify-center text-muted-foreground">
                  <div className="text-center">
                    <AlertCircle className="h-12 w-12 mx-auto mb-2 opacity-50" />
                    <p className="text-sm font-medium">Data Not Available</p>
                  </div>
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={agentPerfData} barGap={8}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                    <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" axisLine={false} tickLine={false} />
                    <Tooltip cursor={{ fill: 'transparent' }} contentStyle={{ borderRadius: '8px' }} />
                    <Bar dataKey="calls" fill="hsl(var(--primary)/0.3)" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="success" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="TotalDuration" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Quick Actions / Recent Activity */}
        <Card className="col-span-3 shadow-sm flex flex-col">
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-4">
            <Button
              variant="outline"
              className="h-24 flex flex-col items-center justify-center gap-2 border-dashed border-2 hover:bg-primary/5 hover:border-primary transition-colors"
              onClick={() => setLocation("/campaigns")}
            >
              <Megaphone className="h-6 w-6 text-primary" />
              <span>New Campaign</span>
            </Button>
            <Button
              variant="outline"
              className="h-24 flex flex-col items-center justify-center gap-2 border-dashed border-2 hover:bg-primary/5 hover:border-primary transition-colors"
              onClick={() => setLocation("/contacts")}
            >
              <Upload className="h-6 w-6 text-primary" />
              <span>Upload Leads</span>
            </Button>
            <Button
              variant="outline"
              className="h-24 flex flex-col items-center justify-center gap-2 border-dashed border-2 hover:bg-primary/5 hover:border-primary transition-colors"
              onClick={() => setLocation("/agents")}
            >
              <Users className="h-6 w-6 text-primary" />
              <span>Create Agent</span>
            </Button>
            <Button
              variant="outline"
              className="h-24 flex flex-col items-center justify-center gap-2 border-dashed border-2 hover:bg-primary/5 hover:border-primary transition-colors"
              onClick={() => setLocation("/twilio")}
            >
              <LinkIcon className="h-6 w-6 text-primary" />
              <span>Connect Twilio</span>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

// Import for icon usage
import { Megaphone } from "lucide-react";
