import { useState, useEffect } from "react";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/hooks/use-auth";
import { API_BASE_URL } from "@/config/api";
import { fetchWithAuth } from "@/lib/api-utils";
import { Loader2, RefreshCw, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface AuditLog {
    timestamp: string;
    method: string;
    endpoint: string;
    status_code: number;
    request_payload: any;
    response_payload: any;
}

interface AuditLogsResponse {
    logs: AuditLog[];
    total_pages: number;
}

export default function AuditLogs() {
    const { user } = useAuth();
    const { toast } = useToast();
    const [logs, setLogs] = useState<AuditLog[]>([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [loading, setLoading] = useState(false);
    const [expandedRow, setExpandedRow] = useState<number | null>(null);

    // Filter states
    const [filterEndpoint, setFilterEndpoint] = useState("");
    const [filterMethod, setFilterMethod] = useState("all");
    const [filterStatus, setFilterStatus] = useState("");
    const [filterErrors, setFilterErrors] = useState(false);
    const [filterTimeRange, setFilterTimeRange] = useState("all");
    const [filterStartTime, setFilterStartTime] = useState("");
    const [filterEndTime, setFilterEndTime] = useState("");
    const [perPage, setPerPage] = useState(10);

    // Load logs function
    const loadLogs = async (page: number = 1) => {
        if (!user?.user?.email) {
            console.error("No user email found");
            return;
        }

        setLoading(true);
        try {
            const response = await fetchWithAuth(
                `${API_BASE_URL}/api/admin/logs`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        email: user.user.email,
                        page: page,
                        per_page: perPage,
                        endpoint: filterEndpoint,
                        method: filterMethod === "all" ? "" : filterMethod,
                        status: filterStatus,
                        errors: filterErrors,
                        time: getTimeParameter(),
                    }),
                }
            );

            if (!response.ok) {
                throw new Error("Failed to fetch audit logs");
            }

            const data: AuditLogsResponse = await response.json();
            setLogs(data.logs);
            setTotalPages(data.total_pages);
            setCurrentPage(page);
        } catch (error) {
            console.error("Error loading audit logs:", error);
            setLogs([]);
        } finally {
            setLoading(false);
        }
    };

    // Load logs on component mount
    useEffect(() => {
        loadLogs(1);
    }, []);

    // Apply time range filter
    const applyTimeRangeFilter = (timeRange: string) => {
        setFilterTimeRange(timeRange);

        // Don't automatically apply filters - user must click Apply Filters button
        if (timeRange === "all") {
            setFilterStartTime("");
            setFilterEndTime("");
        } else if (timeRange === "custom") {
            // User will set custom times
            setFilterStartTime("");
            setFilterEndTime("");
        } else {
            // Clear custom times for preset ranges
            setFilterStartTime("");
            setFilterEndTime("");
        }
    };

    // Format datetime to YYYY-MM-DD HH24:MI:SS
    const formatDateTime = (dateTimeLocal: string): string => {
        if (!dateTimeLocal) return "";
        const date = new Date(dateTimeLocal);
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const hours = String(date.getHours()).padStart(2, '0');
        const minutes = String(date.getMinutes()).padStart(2, '0');
        const seconds = String(date.getSeconds()).padStart(2, '0');
        return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
    };

    // Get time parameter for API
    const getTimeParameter = (): string => {
        switch (filterTimeRange) {
            case "all":
                return "all";
            case "30min":
                return "30m";
            case "5hours":
                return "5h";
            case "24hours":
                return "24h";
            case "custom":
                if (!filterStartTime || !filterEndTime) {
                    return ""; // Will be validated in handleApplyFilters
                }
                const startFormatted = formatDateTime(filterStartTime);
                const endFormatted = formatDateTime(filterEndTime);
                return `${startFormatted}&${endFormatted}`;
            default:
                return "all";
        }
    };

    // Filter logs by time range (client-side)
    const filterLogsByTime = (logsData: AuditLog[]) => {
        // Remove client-side filtering since backend now handles it
        return logsData;
    };

    // Apply filters
    const handleApplyFilters = () => {
        // Validate custom range
        if (filterTimeRange === "custom") {
            if (!filterStartTime || !filterEndTime) {
                toast({
                    title: "Validation Error",
                    description: "Please select both start time and end time for custom range.",
                    variant: "destructive",
                });
                return;
            }
        }
        loadLogs(1);
    };

    // Clear all filters
    const handleClearFilters = () => {
        setFilterEndpoint("");
        setFilterMethod("all");
        setFilterStatus("");
        setFilterErrors(false);
        setFilterTimeRange("all");
        setFilterStartTime("");
        setFilterEndTime("");
        setPerPage(10);
    };

    // Refresh data
    const handleRefresh = () => {
        loadLogs(currentPage);
    };

    // Handle page change
    const handlePageChange = (page: number) => {
        loadLogs(page);
    };

    // Toggle row expansion
    const toggleRowExpansion = (index: number) => {
        setExpandedRow(expandedRow === index ? null : index);
    };

    // Get status badge styling
    const getStatusBadge = (statusCode: number) => {
        const isSuccess = String(statusCode).startsWith("2");
        const badgeClass = isSuccess
            ? "bg-green-50 text-green-700 border-green-700"
            : "bg-red-50 text-red-700 border-red-700";

        return (
            <span
                className={`px-2 py-1 rounded-full text-xs font-semibold border ${badgeClass}`}
            >
                {statusCode}
            </span>
        );
    };

    // Format JSON for display
    const formatJSON = (data: any): string => {
        if (typeof data === "object") {
            return JSON.stringify(data, null, 2);
        }
        return String(data);
    };

    // Render pagination
    const renderPagination = () => {
        if (totalPages <= 1) return null;

        const pages = [];
        for (let i = 1; i <= totalPages; i++) {
            pages.push(
                <Button
                    key={i}
                    variant={i === currentPage ? "default" : "outline"}
                    size="sm"
                    onClick={() => handlePageChange(i)}
                    disabled={loading}
                >
                    {i}
                </Button>
            );
        }

        return (
            <div className="flex justify-center gap-2 mt-6">
                {pages}
            </div>
        );
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold text-gray-900">API Audit Logs</h1>
                <p className="text-gray-500 mt-1">
                    View and filter API request logs for administrative purposes
                </p>
            </div>

            {/* Filters */}
            <Card>
                <CardContent className="pt-6">
                    <div className="space-y-4">
                        {/* First Row: Basic Filters */}
                        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                            {/* Endpoint Filter */}
                            <div>
                                <Label className="text-xs text-gray-500 mb-1">Endpoint</Label>
                                <Input
                                    placeholder="Endpoint..."
                                    value={filterEndpoint}
                                    onChange={(e) => setFilterEndpoint(e.target.value)}
                                />
                            </div>

                            {/* Method Filter */}
                            <div>
                                <Label className="text-xs text-gray-500 mb-1">Method</Label>
                                <Select value={filterMethod} onValueChange={setFilterMethod}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="All Methods" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Methods</SelectItem>
                                        <SelectItem value="GET">GET</SelectItem>
                                        <SelectItem value="POST">POST</SelectItem>
                                        <SelectItem value="PUT">PUT</SelectItem>
                                        <SelectItem value="DELETE">DELETE</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            {/* Status Filter */}
                            <div>
                                <Label className="text-xs text-gray-500 mb-1">Status Code</Label>
                                <Input
                                    placeholder="Status (e.g. 200)"
                                    value={filterStatus}
                                    onChange={(e) => setFilterStatus(e.target.value)}
                                />
                            </div>

                            {/* Time Range Filter */}
                            <div>
                                <Label className="text-xs text-gray-500 mb-1">Time Range</Label>
                                <Select value={filterTimeRange} onValueChange={applyTimeRangeFilter}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="All Time" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Time</SelectItem>
                                        <SelectItem value="30min">Last 30 Minutes</SelectItem>
                                        <SelectItem value="5hours">Last 5 Hours</SelectItem>
                                        <SelectItem value="24hours">Last 24 Hours</SelectItem>
                                        <SelectItem value="custom">Custom Range</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            {/* Per Page */}
                            <div>
                                <Label className="text-xs text-gray-500 mb-1">Records/Page</Label>
                                <Input
                                    type="number"
                                    min="1"
                                    max="100"
                                    placeholder="10"
                                    value={perPage}
                                    onChange={(e) => setPerPage(parseInt(e.target.value) || 10)}
                                />
                            </div>
                        </div>

                        {/* Second Row: Custom Time Range (shown only when custom is selected) */}
                        {filterTimeRange === "custom" && (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <Label className="text-xs text-gray-500 mb-1">Start Time</Label>
                                    <Input
                                        type="datetime-local"
                                        value={filterStartTime}
                                        onChange={(e) => setFilterStartTime(e.target.value)}
                                    />
                                </div>
                                <div>
                                    <Label className="text-xs text-gray-500 mb-1">End Time</Label>
                                    <Input
                                        type="datetime-local"
                                        value={filterEndTime}
                                        onChange={(e) => setFilterEndTime(e.target.value)}
                                    />
                                </div>
                            </div>
                        )}

                        {/* Third Row: Errors Checkbox and Action Buttons */}
                        <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-2">
                                <Checkbox
                                    id="filter-errors"
                                    checked={filterErrors}
                                    onCheckedChange={(checked) =>
                                        setFilterErrors(checked as boolean)
                                    }
                                />
                                <Label
                                    htmlFor="filter-errors"
                                    className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                                >
                                    Only Errors
                                </Label>
                            </div>

                            <div className="flex gap-2">
                                {/* Refresh Button */}
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={handleRefresh}
                                    disabled={loading}
                                >
                                    <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
                                </Button>

                                {/* Clear Filters Button */}
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={handleClearFilters}
                                    disabled={loading}
                                >
                                    <X className="h-4 w-4 mr-1" />
                                    Clear
                                </Button>

                                {/* Apply Filters Button */}
                                <Button
                                    onClick={handleApplyFilters}
                                    disabled={loading}
                                    size="sm"
                                >
                                    {loading ? (
                                        <>
                                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                            Loading...
                                        </>
                                    ) : (
                                        "Apply Filters"
                                    )}
                                </Button>
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Logs Table */}
            <Card>
                <CardContent className="p-0">
                    <div className="overflow-x-auto">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Timestamp (PKT)</TableHead>
                                    <TableHead>Method</TableHead>
                                    <TableHead>Endpoint</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead>Payload Detail</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {loading && logs.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={5} className="text-center py-8">
                                            <Loader2 className="h-6 w-6 animate-spin mx-auto" />
                                            <p className="text-sm text-gray-500 mt-2">
                                                Loading audit logs...
                                            </p>
                                        </TableCell>
                                    </TableRow>
                                ) : logs.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={5} className="text-center py-8">
                                            <p className="text-sm text-gray-500">
                                                No audit logs found. Try adjusting your filters.
                                            </p>
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    logs.map((log, index) => (
                                        <>
                                            <TableRow
                                                key={index}
                                                className="hover:bg-gray-50 cursor-pointer"
                                            >
                                                <TableCell className="text-sm text-gray-600">
                                                    {log.timestamp}
                                                </TableCell>
                                                <TableCell className="font-bold">
                                                    {log.method}
                                                </TableCell>
                                                <TableCell className="text-blue-600 text-sm font-medium">
                                                    {log.endpoint}
                                                </TableCell>
                                                <TableCell>{getStatusBadge(log.status_code)}</TableCell>
                                                <TableCell>
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        onClick={() => toggleRowExpansion(index)}
                                                    >
                                                        {expandedRow === index
                                                            ? "Hide Payloads"
                                                            : "View Payloads"}
                                                    </Button>
                                                </TableCell>
                                            </TableRow>
                                            {expandedRow === index && (
                                                <TableRow>
                                                    <TableCell colSpan={5} className="bg-gray-900 p-4">
                                                        <div className="text-green-400 font-mono text-xs whitespace-pre-wrap max-h-96 overflow-y-auto">
                                                            <div className="mb-4">
                                                                <strong className="text-white">
                                                                    Request Payload:
                                                                </strong>
                                                                <br />
                                                                {formatJSON(log.request_payload)}
                                                            </div>
                                                            <div>
                                                                <strong className="text-white">
                                                                    Response Payload:
                                                                </strong>
                                                                <br />
                                                                {formatJSON(log.response_payload)}
                                                            </div>
                                                        </div>
                                                    </TableCell>
                                                </TableRow>
                                            )}
                                        </>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </div>
                </CardContent>
            </Card>

            {/* Pagination */}
            {renderPagination()}
        </div>
    );
}
