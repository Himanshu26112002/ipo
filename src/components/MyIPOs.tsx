import { useState, useMemo } from "react";
import { IPOApplication } from "../lib/types";
import { Card, CardContent } from "./ui/card";
import { Badge } from "./ui/badge";
import { FileText, CheckCircle2, Clock, XCircle, Search } from "lucide-react";
import { Input } from "./ui/input";

interface MyIPOsProps {
  applications: IPOApplication[];
}

export function MyIPOs({ applications }: MyIPOsProps) {
  const [statusFilter, setStatusFilter] = useState<"all" | "Pending" | "Allotted" | "Not Allotted">("all");
  const [query, setQuery] = useState("");

  const filteredApps = useMemo(() => {
    return applications.filter((app) => {
      const matchesStatus = statusFilter === "all" || app.status === statusFilter;
      const q = query.trim().toLowerCase();
      const matchesQuery =
        !q ||
        app.ipoName.toLowerCase().includes(q) ||
        app.panNumber.toLowerCase().includes(q) ||
        app.upiId.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [applications, statusFilter, query]);

  const totalBlocked = useMemo(
    () =>
      applications
        .filter((a) => a.status !== "Not Allotted")
        .reduce((sum, a) => sum + (a.lotSize || 0) * (a.price || 0), 0),
    [applications]
  );

  const allottedCount = applications.filter((a) => a.status === "Allotted").length;
  const pendingCount = applications.filter((a) => a.status === "Pending").length;

  function renderStatusBadge(status: IPOApplication["status"]) {
    if (status === "Allotted") {
      return (
        <Badge className="bg-emerald-600 text-white hover:bg-emerald-600 gap-1">
          <CheckCircle2 className="h-3 w-3" />
          Allotted
        </Badge>
      );
    }
    if (status === "Not Allotted") {
      return (
        <Badge className="bg-slate-600 text-white hover:bg-slate-600 gap-1">
          <XCircle className="h-3 w-3" />
          Not Allotted
        </Badge>
      );
    }
    return (
      <Badge className="bg-blue-600 text-white hover:bg-blue-600 gap-1">
        <Clock className="h-3 w-3" />
        Mandate Pending
      </Badge>
    );
  }

  return (
    <div className="mx-auto max-w-[1600px] px-4 pb-12 pt-24 sm:px-6 lg:px-8 space-y-6">
      {/* Header & Summary Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card className="border-border bg-card shadow-xs">
          <CardContent className="p-4">
            <p className="text-xs font-medium text-muted-foreground">Total Applications</p>
            <p className="mt-1 text-2xl font-bold tabular-nums text-foreground">
              {applications.length}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">Across linked PAN profiles</p>
          </CardContent>
        </Card>

        <Card className="border-border bg-card shadow-xs">
          <CardContent className="p-4">
            <p className="text-xs font-medium text-muted-foreground">Mandates Pending</p>
            <p className="mt-1 text-2xl font-bold tabular-nums text-blue-600">
              {pendingCount}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">Awaiting UPI / registrar status</p>
          </CardContent>
        </Card>

        <Card className="border-border bg-card shadow-xs">
          <CardContent className="p-4">
            <p className="text-xs font-medium text-muted-foreground">Allotted Issues</p>
            <p className="mt-1 text-2xl font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
              {allottedCount}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">Shares credited to Demat</p>
          </CardContent>
        </Card>

        <Card className="border-border bg-card shadow-xs">
          <CardContent className="p-4">
            <p className="text-xs font-medium text-muted-foreground">Active Blocked Value</p>
            <p className="mt-1 text-2xl font-bold tabular-nums text-accent-foreground">
              ₹{totalBlocked.toLocaleString("en-IN")}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">UPI ASBA lien value</p>
          </CardContent>
        </Card>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          {(["all", "Pending", "Allotted", "Not Allotted"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusFilter(tab)}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                statusFilter === tab
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground hover:text-foreground"
              }`}
            >
              {tab === "all" ? `All (${applications.length})` : tab}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search IPO, PAN, or UPI ID..."
            className="h-9 rounded-xl bg-background pl-9 text-sm"
          />
        </div>
      </div>

      {/* Applications List */}
      {filteredApps.length === 0 ? (
        <Card className="border-border bg-card">
          <CardContent className="py-12 text-center space-y-2">
            <FileText className="mx-auto h-8 w-8 text-muted-foreground" />
            <p className="text-sm font-medium text-foreground">No IPO applications found</p>
            <p className="text-xs text-muted-foreground">
              Apply for an open IPO from the Market &amp; Apply tab to track mandates here.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3.5">
          {filteredApps.map((app) => {
            const bidValue = (app.lotSize || 0) * (app.price || 0);
            return (
              <Card key={app.id} className="border-border bg-card shadow-xs">
                <CardContent className="p-5">
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-bold text-foreground sm:text-lg">
                          {app.ipoName}
                        </h3>
                        {renderStatusBadge(app.status)}
                        {app.sme && (
                          <Badge variant="outline" className="text-xs">
                            SME
                          </Badge>
                        )}
                      </div>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        PAN: <span className="font-mono font-medium text-foreground">{app.panNumber}</span> •
                        UPI: <span className="font-medium text-foreground">{app.upiId}</span>
                        {app.registrar ? ` • Registrar: ${app.registrar}` : ""}
                      </p>
                    </div>

                    <div className="text-left sm:text-right tabular-nums">
                      <p className="text-xs text-muted-foreground">Total Bid Amount</p>
                      <p className="text-lg font-bold text-foreground">
                        ₹{bidValue.toLocaleString("en-IN")}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl border border-border/80 bg-muted/40 p-3 text-sm sm:grid-cols-4 tabular-nums">
                    <div>
                      <p className="text-[11px] text-muted-foreground">Shares Applied</p>
                      <p className="font-semibold text-foreground">{app.lotSize}</p>
                    </div>
                    <div>
                      <p className="text-[11px] text-muted-foreground">Cut-off Price</p>
                      <p className="font-semibold text-foreground">₹{app.price}</p>
                    </div>
                    <div>
                      <p className="text-[11px] text-muted-foreground">Demat / BO ID</p>
                      <p className="font-mono text-xs font-semibold text-accent-foreground">
                        {app.dmatAccount}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] text-muted-foreground">Applied On</p>
                      <p className="font-semibold text-foreground">
                        {new Date(app.createdAt).toLocaleDateString("en-IN", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}