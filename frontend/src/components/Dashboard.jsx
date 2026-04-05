import { useEffect, useMemo, useState } from "react";
import { io } from "socket.io-client";
import campaignsData from "../data/campaigns.json";
import NotificationCenter from "./NotificationCenter";
import {
    ResponsiveContainer,
    LineChart,
    Line,
    XAxis,
    YAxis,
    Tooltip,
    CartesianGrid,
    Legend,
} from "recharts";

function Dashboard() {
    const campaigns = campaignsData.campaigns;

    const [selectedClient, setSelectedClient] = useState("All Clients");
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [sortKey, setSortKey] = useState("spend");
    const [sortOrder, setSortOrder] = useState("desc");
    const [range, setRange] = useState("30d");
    const [notifications, setNotifications] = useState([]);

    useEffect(() => {
        const socket = io("http://localhost:5000");

        socket.on("connect", () => {
            console.log("Connected to websocket server");
        });

        socket.on("alert", (data) => {
            console.log("Real-time alert received:", data);

            setNotifications((prev) => [
                { ...data, isRead: false },
                ...prev,
            ]);
        });

        socket.on("disconnect", () => {
            console.log("Disconnected from websocket server");
        });

        return () => {
            socket.disconnect();
        };
    }, []);

    const unreadCount = useMemo(() => {
        return notifications.filter((item) => !item.isRead).length;
    }, [notifications]);

    const markAllRead = () => {
        setNotifications((prev) =>
            prev.map((item) => ({
                ...item,
                isRead: true,
            }))
        );
    };

    const clients = useMemo(() => {
        return ["All Clients", ...new Set(campaigns.map((c) => c.client))];
    }, [campaigns]);

    const filteredCampaigns = useMemo(() => {
        let result = [...campaigns];

        if (selectedClient !== "All Clients") {
            result = result.filter((c) => c.client === selectedClient);
        }

        if (statusFilter !== "all") {
            result = result.filter((c) => c.status === statusFilter);
        }

        if (searchTerm.trim()) {
            const q = searchTerm.toLowerCase();
            result = result.filter(
                (c) =>
                    c.name.toLowerCase().includes(q) ||
                    c.client.toLowerCase().includes(q) ||
                    c.status.toLowerCase().includes(q)
            );
        }

        result.sort((a, b) => {
            const aValue = a[sortKey];
            const bValue = b[sortKey];

            if (typeof aValue === "string") {
                return sortOrder === "asc"
                    ? aValue.localeCompare(bValue)
                    : bValue.localeCompare(aValue);
            }

            return sortOrder === "asc" ? aValue - bValue : bValue - aValue;
        });

        return result;
    }, [campaigns, selectedClient, statusFilter, searchTerm, sortKey, sortOrder]);

    const totals = useMemo(() => {
        const impressions = filteredCampaigns.reduce((sum, c) => sum + c.impressions, 0);
        const clicks = filteredCampaigns.reduce((sum, c) => sum + c.clicks, 0);
        const conversions = filteredCampaigns.reduce((sum, c) => sum + c.conversions, 0);
        const spend = filteredCampaigns.reduce((sum, c) => sum + c.spend, 0);
        const revenue = filteredCampaigns.reduce((sum, c) => sum + c.revenue, 0);

        const ctr = impressions ? ((clicks / impressions) * 100).toFixed(2) : "0.00";
        const roas = spend ? (revenue / spend).toFixed(2) : "0.00";

        return { impressions, clicks, conversions, spend, revenue, ctr, roas };
    }, [filteredCampaigns]);

    const selectedCampaign = filteredCampaigns[0] || campaigns[0];

    const chartData = useMemo(() => {
        if (!selectedCampaign?.trend) return [];

        if (range === "7d") return selectedCampaign.trend.slice(-2);
        if (range === "30d") return selectedCampaign.trend;
        if (range === "90d") return selectedCampaign.trend;
        return selectedCampaign.trend;
    }, [selectedCampaign, range]);

    const toggleSort = (key) => {
        if (sortKey === key) {
            setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"));
        } else {
            setSortKey(key);
            setSortOrder("desc");
        }
    };

    return (
        <div className="mx-auto max-w-7xl p-4 sm:p-6">
            <div className="flex flex-col gap-6 lg:flex-row">
                <aside className="w-full rounded-3xl bg-white p-5 shadow-sm dark:bg-slate-900 lg:w-72">
                    <div className="mb-6">
                        <h2 className="text-xl font-bold">Clients</h2>
                        <p className="text-sm text-slate-500 dark:text-slate-400">
                            Browse by account
                        </p>
                    </div>

                    <div className="mb-5">
                        <label className="mb-2 block text-sm font-medium text-slate-600 dark:text-slate-300">
                            Select Client
                        </label>
                        <select
                            value={selectedClient}
                            onChange={(e) => setSelectedClient(e.target.value)}
                            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 outline-none dark:border-slate-700 dark:bg-slate-800"
                        >
                            {clients.map((client) => (
                                <option key={client} value={client}>
                                    {client}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                            Campaign List
                        </h3>

                        <div className="space-y-3">
                            {filteredCampaigns.map((campaign) => (
                                <div
                                    key={campaign.id}
                                    className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800"
                                >
                                    <p className="font-semibold">{campaign.name}</p>
                                    <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                                        {campaign.client}
                                    </p>
                                    <span
                                        className={`mt-3 inline-flex rounded-full px-3 py-1 text-xs font-semibold capitalize ${getStatusClasses(
                                            campaign.status
                                        )}`}
                                    >
                    {campaign.status}
                  </span>
                                </div>
                            ))}
                        </div>
                    </div>
                </aside>

                <main className="flex-1">
                    <div className="mb-6">
                        <h1 className="text-3xl font-bold">Campaign Dashboard</h1>
                        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                            Live campaign metrics, performance trends, sortable reporting, and real-time alerts
                        </p>
                    </div>

                    <section className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                        <KpiCard title="Impressions" value={totals.impressions.toLocaleString()} />
                        <KpiCard title="Clicks" value={totals.clicks.toLocaleString()} />
                        <KpiCard title="CTR" value={`${totals.ctr}%`} />
                        <KpiCard title="Conversions" value={totals.conversions.toLocaleString()} />
                        <KpiCard title="Spend" value={`$${totals.spend.toLocaleString()}`} />
                        <KpiCard title="ROAS" value={totals.roas} />
                    </section>

                    <section className="mb-6 grid grid-cols-1 gap-6 xl:grid-cols-3">
                        <div className="rounded-3xl bg-white p-5 shadow-sm dark:bg-slate-900 xl:col-span-2">
                            <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                <div>
                                    <h2 className="text-lg font-semibold">30-Day Performance Trend</h2>
                                    <p className="text-sm text-slate-500 dark:text-slate-400">
                                        Showing trend for {selectedCampaign?.name || "selected campaign"}
                                    </p>
                                </div>

                                <div className="flex flex-wrap gap-2">
                                    {["7d", "30d", "90d", "custom"].map((item) => (
                                        <button
                                            key={item}
                                            onClick={() => setRange(item)}
                                            className={`rounded-xl px-4 py-2 text-sm font-medium ${
                                                range === item
                                                    ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900"
                                                    : "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200"
                                            }`}
                                        >
                                            {item === "custom" ? "Custom" : `Last ${item}`}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="h-[320px] w-full">
                                <ResponsiveContainer width="100%" height="100%">
                                    <LineChart data={chartData}>
                                        <CartesianGrid strokeDasharray="3 3" />
                                        <XAxis dataKey="day" />
                                        <YAxis />
                                        <Tooltip />
                                        <Legend />
                                        <Line type="monotone" dataKey="clicks" stroke="#2563eb" strokeWidth={3} />
                                        <Line
                                            type="monotone"
                                            dataKey="conversions"
                                            stroke="#16a34a"
                                            strokeWidth={3}
                                        />
                                    </LineChart>
                                </ResponsiveContainer>
                            </div>
                        </div>

                        <NotificationCenter
                            notifications={notifications}
                            unreadCount={unreadCount}
                            onMarkAllRead={markAllRead}
                        />
                    </section>

                    <section className="mb-6 rounded-3xl bg-white p-5 shadow-sm dark:bg-slate-900">
                        <h2 className="mb-4 text-lg font-semibold">Quick Filters</h2>

                        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                            <div>
                                <label className="mb-2 block text-sm font-medium text-slate-600 dark:text-slate-300">
                                    Search
                                </label>
                                <input
                                    type="text"
                                    placeholder="Search campaigns..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 outline-none dark:border-slate-700 dark:bg-slate-800"
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium text-slate-600 dark:text-slate-300">
                                    Status
                                </label>
                                <select
                                    value={statusFilter}
                                    onChange={(e) => setStatusFilter(e.target.value)}
                                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 outline-none dark:border-slate-700 dark:bg-slate-800"
                                >
                                    <option value="all">All</option>
                                    <option value="active">Active</option>
                                    <option value="paused">Paused</option>
                                    <option value="completed">Completed</option>
                                </select>
                            </div>

                            <div className="grid grid-cols-1 gap-2">
                                <SummaryRow
                                    label="Active Campaigns"
                                    value={filteredCampaigns.filter((c) => c.status === "active").length}
                                />
                                <SummaryRow
                                    label="Revenue"
                                    value={`$${totals.revenue.toLocaleString()}`}
                                />
                            </div>
                        </div>
                    </section>

                    <section className="rounded-3xl bg-white p-5 shadow-sm dark:bg-slate-900">
                        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                                <h2 className="text-lg font-semibold">Campaign Table</h2>
                                <p className="text-sm text-slate-500 dark:text-slate-400">
                                    Sortable and filterable campaign metrics
                                </p>
                            </div>

                            <div className="flex flex-wrap gap-2">
                                <button
                                    onClick={() => toggleSort("name")}
                                    className="rounded-xl bg-slate-100 px-3 py-2 text-sm dark:bg-slate-800"
                                >
                                    Sort Name
                                </button>
                                <button
                                    onClick={() => toggleSort("spend")}
                                    className="rounded-xl bg-slate-100 px-3 py-2 text-sm dark:bg-slate-800"
                                >
                                    Sort Spend
                                </button>
                                <button
                                    onClick={() => toggleSort("clicks")}
                                    className="rounded-xl bg-slate-100 px-3 py-2 text-sm dark:bg-slate-800"
                                >
                                    Sort Clicks
                                </button>
                            </div>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="min-w-full">
                                <thead>
                                <tr className="border-b border-slate-200 text-left dark:border-slate-700">
                                    <th className="px-3 py-3 text-sm font-semibold">Campaign</th>
                                    <th className="px-3 py-3 text-sm font-semibold">Client</th>
                                    <th className="px-3 py-3 text-sm font-semibold">Status</th>
                                    <th className="px-3 py-3 text-sm font-semibold">Budget</th>
                                    <th className="px-3 py-3 text-sm font-semibold">Spend</th>
                                    <th className="px-3 py-3 text-sm font-semibold">Impressions</th>
                                    <th className="px-3 py-3 text-sm font-semibold">Clicks</th>
                                    <th className="px-3 py-3 text-sm font-semibold">Conversions</th>
                                    <th className="px-3 py-3 text-sm font-semibold">CTR</th>
                                </tr>
                                </thead>
                                <tbody>
                                {filteredCampaigns.map((campaign) => {
                                    const ctr = campaign.impressions
                                        ? ((campaign.clicks / campaign.impressions) * 100).toFixed(2)
                                        : "0.00";

                                    return (
                                        <tr
                                            key={campaign.id}
                                            className="border-b border-slate-100 dark:border-slate-800"
                                        >
                                            <td className="px-3 py-4 font-medium">{campaign.name}</td>
                                            <td className="px-3 py-4">{campaign.client}</td>
                                            <td className="px-3 py-4">
                          <span
                              className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold capitalize ${getStatusClasses(
                                  campaign.status
                              )}`}
                          >
                            {campaign.status}
                          </span>
                                            </td>
                                            <td className="px-3 py-4">${campaign.budget.toLocaleString()}</td>
                                            <td className="px-3 py-4">${campaign.spend.toLocaleString()}</td>
                                            <td className="px-3 py-4">{campaign.impressions.toLocaleString()}</td>
                                            <td className="px-3 py-4">{campaign.clicks.toLocaleString()}</td>
                                            <td className="px-3 py-4">{campaign.conversions.toLocaleString()}</td>
                                            <td className="px-3 py-4">{ctr}%</td>
                                        </tr>
                                    );
                                })}
                                </tbody>
                            </table>
                        </div>
                    </section>
                </main>
            </div>
        </div>
    );
}

function KpiCard({ title, value }) {
    return (
        <div className="rounded-3xl bg-white p-5 shadow-sm dark:bg-slate-900">
            <p className="text-sm text-slate-500 dark:text-slate-400">{title}</p>
            <h3 className="mt-2 text-2xl font-bold">{value}</h3>
        </div>
    );
}

function SummaryRow({ label, value }) {
    return (
        <div className="flex items-center justify-between rounded-2xl bg-slate-50 px-4 py-3 dark:bg-slate-800">
            <span className="text-sm text-slate-600 dark:text-slate-300">{label}</span>
            <span className="font-semibold">{value}</span>
        </div>
    );
}

function getStatusClasses(status) {
    switch (status) {
        case "active":
            return "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300";
        case "paused":
            return "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300";
        case "completed":
            return "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300";
        default:
            return "bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-300";
    }
}

export default Dashboard;