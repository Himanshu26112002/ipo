import { useState, useMemo } from "react";
import { supabase, SUPABASE_AVAILABLE } from "../lib/supabase";
import { IPO, PANCard, IPOApplication } from "../lib/types";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Card, CardContent } from "./ui/card";
import { Badge } from "./ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "./ui/dialog";
import { toast } from "sonner";
import {
  Plus,
  Trash2,
  TrendingUp,
  Search,
  RefreshCw,
  Calendar,
  Layers,
  Wallet,
  CheckCircle2,
  Info,
  Building2,
  BarChart3,
} from "lucide-react";

interface DashboardProps {
  userId: string;
  ipos: IPO[];
  panCards: PANCard[];
  applications: IPOApplication[];
  refreshIPOs: () => void;
  iposLoading?: boolean;
  onAddApplication?: (app: IPOApplication) => void;
  onAddPan?: (pan: PANCard) => void;
  onDeletePan?: (panId: string) => void;
}

function parseUpperPrice(priceBand: string): number {
  const matches = priceBand.match(/₹?\s*([\d,]+)/g);
  if (!matches || matches.length === 0) return 0;
  const last = matches[matches.length - 1].replace(/[₹,\s]/g, "");
  return Number(last) || 0;
}

export function Dashboard({
  userId,
  ipos,
  panCards,
  applications,
  refreshIPOs,
  iposLoading,
  onAddApplication,
  onAddPan,
  onDeletePan,
}: DashboardProps) {
  const [statusFilter, setStatusFilter] = useState<"all" | "open" | "upcoming" | "closed">("all");
  const [searchQuery, setSearchQuery] = useState("");

  const [showAddPAN, setShowAddPAN] = useState(false);
  const [showApplyIPO, setShowApplyIPO] = useState(false);
  const [detailsIPO, setDetailsIPO] = useState<IPO | null>(null);

  const [panNumber, setPanNumber] = useState("");
  const [panHolderName, setPanHolderName] = useState("");
  const [dmat, setDmat] = useState("");

  const [selectedIPO, setSelectedIPO] = useState<IPO | null>(null);
  const [selectedPanId, setSelectedPanId] = useState("");
  const [lots, setLots] = useState(1);
  const [upi, setUpi] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const filteredIPOs = useMemo(() => {
    return ipos.filter((ipo) => {
      const matchesStatus = statusFilter === "all" || ipo.status === statusFilter;
      const q = searchQuery.trim().toLowerCase();
      const matchesQuery =
        !q ||
        ipo.companyName.toLowerCase().includes(q) ||
        ipo.sector.toLowerCase().includes(q) ||
        ipo.priceBand.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [ipos, statusFilter, searchQuery]);

  const openCount = ipos.filter((i) => i.status === "open").length;
  const upcomingCount = ipos.filter((i) => i.status === "upcoming").length;
  const avgGmp =
    ipos.length > 0
      ? Math.round(ipos.reduce((acc, item) => acc + (item.gmp || 0), 0) / ipos.length)
      : 0;

  const cutOffPrice = selectedIPO ? parseUpperPrice(selectedIPO.priceBand) : 0;
  const totalShares = selectedIPO ? selectedIPO.lotSize * Math.max(1, lots) : 0;
  const totalBidAmount = totalShares * cutOffPrice;
  const estListingGain = selectedIPO ? totalShares * (selectedIPO.gmp || 0) : 0;

  async function handleAddPAN(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    const cleanPan = panNumber.trim().toUpperCase();
    const cleanDmat = dmat.trim();

    if (!/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(cleanPan)) {
      setError("Enter a valid 10-character PAN (e.g., ABCDE1234F).");
      return;
    }

    if (cleanDmat.length < 12) {
      setError("Enter a valid 12–16 digit Demat / BO ID.");
      return;
    }

    setSubmitting(true);
    try {
      if (SUPABASE_AVAILABLE && userId !== "demo-investor") {
        const { data, error: insertError } = await supabase
          .from("pan_cards")
          .insert({
            user_id: userId,
            pan_number: cleanPan,
            holder_name: panHolderName.trim(),
            dmat_account: cleanDmat,
          })
          .select()
          .single();

        if (insertError) {
          setError(insertError.code === "23505" ? "This PAN is already linked." : insertError.message);
          return;
        }

        onAddPan?.({
          id: data.id,
          userId,
          panNumber: cleanPan,
          holderName: panHolderName.trim() || "Account Holder",
          phone: "+91 98000 00000",
          dmatAccount: cleanDmat,
          verified: true,
          createdAt: new Date().toISOString(),
        });
      } else {
        onAddPan?.({
          id: `pan-${Date.now()}`,
          userId,
          panNumber: cleanPan,
          holderName: panHolderName.trim() || "Account Holder",
          phone: "+91 98290 00000",
          dmatAccount: cleanDmat,
          verified: true,
          createdAt: new Date().toISOString(),
        });
      }

      toast.success(`PAN ${cleanPan} added`);
      setPanHolderName("");
      setPanNumber("");
      setDmat("");
      setShowAddPAN(false);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDeletePAN(id: string) {
    if (SUPABASE_AVAILABLE && userId !== "demo-investor") {
      await supabase.from("pan_cards").delete().eq("id", id);
    }
    onDeletePan?.(id);
    toast.success("PAN profile removed");
  }

  function openApplyModal(ipo: IPO) {
    setSelectedIPO(ipo);
    setSelectedPanId(panCards[0]?.id || "");
    setLots(1);
    setUpi("");
    setError("");
    setShowApplyIPO(true);
  }

  async function handleSubmitApplication(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!selectedIPO) return;
    const chosenPan = panCards.find((p) => p.id === selectedPanId);
    if (!chosenPan) {
      setError("Please select a PAN & Demat profile first.");
      return;
    }
    if (!/^[a-zA-Z0-9._-]+@[a-zA-Z0-9]+$/.test(upi.trim())) {
      setError("Enter a valid UPI ID (e.g., investor@okicici).");
      return;
    }

    setSubmitting(true);
    try {
      const newApplication: IPOApplication = {
        id: `app-${Date.now()}`,
        userId,
        panNumber: chosenPan.panNumber,
        dmatAccount: chosenPan.dmatAccount,
        ipoName: selectedIPO.companyName,
        lotSize: totalShares,
        price: cutOffPrice,
        upiId: upi.trim().toLowerCase(),
        createdAt: new Date().toISOString(),
        status: "Pending",
        registrar: "Link Intime India Pvt Ltd",
        sme: selectedIPO.sector.toLowerCase().includes("sme"),
      };

      if (SUPABASE_AVAILABLE && userId !== "demo-investor") {
        const { error: insertError } = await supabase.from("ipo_applications").insert({
          user_id: userId,
          pan_number: chosenPan.panNumber,
          dmat_account: chosenPan.dmatAccount,
          ipo_name: selectedIPO.companyName,
          applied_lots: lots,
          price: cutOffPrice,
          upi_id: upi.trim().toLowerCase(),
          status: "Pending",
        });

        if (insertError) {
          setError(insertError.message);
          return;
        }
      }

      onAddApplication?.(newApplication);
      toast.success(`UPI mandate initiated for ${selectedIPO.companyName}`);
      setShowApplyIPO(false);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-[1600px] px-4 pb-12 pt-24 sm:px-6 lg:px-8">
      {/* Top KPI Summary */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card className="border-border bg-card shadow-xs">
          <CardContent className="p-4">
            <p className="text-xs font-medium text-muted-foreground">Open for Bidding</p>
            <p className="mt-1 text-2xl font-bold tabular-nums text-accent-foreground">{openCount} IPOs</p>
            <p className="mt-1 text-xs text-muted-foreground">{upcomingCount} upcoming in pipeline</p>
          </CardContent>
        </Card>

        <Card className="border-border bg-card shadow-xs">
          <CardContent className="p-4">
            <p className="text-xs font-medium text-muted-foreground">Average Grey Market (GMP)</p>
            <p className="mt-1 text-2xl font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
              +₹{avgGmp}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">Indicative premium across tracked issues</p>
          </CardContent>
        </Card>

        <Card className="border-border bg-card shadow-xs">
          <CardContent className="p-4">
            <p className="text-xs font-medium text-muted-foreground">Linked PAN &amp; Demat</p>
            <p className="mt-1 text-2xl font-bold tabular-nums text-foreground">{panCards.length}</p>
            <p className="mt-1 text-xs text-muted-foreground">Ready for multi-PAN bidding</p>
          </CardContent>
        </Card>

        <Card className="border-border bg-card shadow-xs">
          <CardContent className="p-4">
            <p className="text-xs font-medium text-muted-foreground">Active Applications</p>
            <p className="mt-1 text-2xl font-bold tabular-nums text-foreground">{applications.length}</p>
            <p className="mt-1 text-xs text-muted-foreground">
              {applications.filter((a) => a.status === "Allotted").length} allotted
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Split Workspace */}
      <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
        {/* Left: IPO Market List */}
        <div className="flex-1 space-y-4">
          <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-1.5">
              {(["all", "open", "upcoming", "closed"] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setStatusFilter(tab)}
                  className={`rounded-xl px-3 py-1.5 text-xs font-semibold capitalize transition ${
                    statusFilter === tab
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {tab === "all" ? `All (${ipos.length})` : tab}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <div className="relative flex-1 sm:w-56">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search company or sector..."
                  className="h-9 rounded-xl bg-background pl-9 text-sm"
                />
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={refreshIPOs}
                disabled={iposLoading}
                className="h-9 rounded-xl gap-1.5"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${iposLoading ? "animate-spin" : ""}`} />
                <span className="hidden sm:inline">Sync</span>
              </Button>
            </div>
          </div>

          {filteredIPOs.length === 0 ? (
            <Card className="border-border bg-card">
              <CardContent className="py-12 text-center text-sm text-muted-foreground">
                No IPOs match your current filter.
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3.5">
              {filteredIPOs.map((ipo) => {
                const upperPrice = parseUpperPrice(ipo.priceBand);
                const minInvestment = upperPrice * ipo.lotSize;
                const alreadyApplied = applications.some(
                  (a) => a.ipoName.toLowerCase() === ipo.companyName.toLowerCase()
                );

                return (
                  <Card
                    key={ipo.id}
                    className="border-border bg-card shadow-xs transition hover:border-primary/40 hover:shadow-sm"
                  >
                    <CardContent className="p-5">
                      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-base font-bold text-foreground sm:text-lg">
                              {ipo.companyName}
                            </h3>
                            <Badge
                              className={
                                ipo.status === "open"
                                  ? "bg-emerald-600 text-white hover:bg-emerald-600"
                                  : ipo.status === "upcoming"
                                  ? "bg-blue-600 text-white hover:bg-blue-600"
                                  : "bg-slate-600 text-white hover:bg-slate-600"
                              }
                            >
                              {ipo.status.toUpperCase()}
                            </Badge>
                            {alreadyApplied && (
                              <Badge variant="outline" className="border-accent-foreground/40 text-accent-foreground">
                                <CheckCircle2 className="mr-1 h-3 w-3" />
                                Applied
                              </Badge>
                            )}
                          </div>
                          <p className="mt-0.5 text-xs text-muted-foreground">
                            {ipo.sector} • Issue Size:{" "}
                            <span className="font-medium text-foreground">{ipo.ipoSize}</span> • Lot:{" "}
                            <span className="font-medium text-foreground">{ipo.lotSize} shares</span>
                          </p>
                        </div>

                        <div className="flex items-center gap-2">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => setDetailsIPO(ipo)}
                            className="rounded-xl gap-1.5"
                          >
                            <Info className="h-3.5 w-3.5" />
                            Details
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            disabled={ipo.status !== "open"}
                            onClick={() => openApplyModal(ipo)}
                            className="rounded-xl bg-primary px-4 text-primary-foreground hover:opacity-95 disabled:opacity-50"
                          >
                            {ipo.status === "open" ? "Apply with UPI" : "Bidding Inactive"}
                          </Button>
                        </div>
                      </div>

                      <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl border border-border/80 bg-muted/40 p-3 text-sm sm:grid-cols-4 tabular-nums">
                        <div>
                          <p className="text-[11px] text-muted-foreground">Price Band</p>
                          <p className="font-semibold text-foreground">{ipo.priceBand}</p>
                        </div>
                        <div>
                          <p className="text-[11px] text-muted-foreground">Est. GMP</p>
                          <p className="inline-flex items-center gap-1 font-semibold text-emerald-600 dark:text-emerald-400">
                            <TrendingUp className="h-3.5 w-3.5" />
                            +₹{ipo.gmp}
                          </p>
                        </div>
                        <div>
                          <p className="text-[11px] text-muted-foreground">Subscription</p>
                          <p className="font-semibold text-foreground">{ipo.subscription}</p>
                        </div>
                        <div>
                          <p className="text-[11px] text-muted-foreground">Min. Investment</p>
                          <p className="font-semibold text-foreground">
                            ₹{minInvestment.toLocaleString("en-IN")}
                          </p>
                        </div>
                      </div>

                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar className="h-3.5 w-3.5" />
                          Window: {ipo.openDate} → {ipo.closeDate}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Layers className="h-3.5 w-3.5" />
                          Allotment: {ipo.allotmentDate} • Listing: {ipo.listingDate}
                        </span>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </div>

        {/* Right: PAN & Demat Vault */}
        <aside className="w-full lg:w-[360px] lg:sticky lg:top-24 rounded-2xl border border-border bg-card p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Wallet className="h-4 w-4 text-accent-foreground" />
              <h3 className="font-bold text-foreground">PAN &amp; Demat Profiles</h3>
            </div>
            <Button
              type="button"
              size="sm"
              onClick={() => {
                setError("");
                setShowAddPAN(true);
              }}
              className="h-8 rounded-lg bg-primary text-xs text-primary-foreground"
            >
              <Plus className="mr-1 h-3.5 w-3.5" />
              Add PAN
            </Button>
          </div>

          <div className="space-y-2.5">
            {panCards.length === 0 ? (
              <div className="rounded-xl border border-dashed border-border p-6 text-center text-xs text-muted-foreground">
                No PAN card linked yet. Add a PAN &amp; Demat account to place IPO bids.
              </div>
            ) : (
              panCards.map((pan) => (
                <div
                  key={pan.id}
                  className="rounded-xl border border-border bg-background p-3.5 text-sm"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-mono font-semibold tracking-wide text-foreground">
                        {pan.panNumber}
                      </p>
                      <p className="text-xs text-muted-foreground">{pan.holderName}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeletePAN(pan.id)}
                      aria-label={`Remove ${pan.panNumber}`}
                      className="rounded-lg p-1.5 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <p className="mt-2 font-mono text-xs text-accent-foreground">
                    BO ID: {pan.dmatAccount}
                  </p>
                </div>
              ))
            )}
          </div>
        </aside>
      </div>

      {/* IPO Details & Subscription Breakdown Modal */}
      <Dialog open={!!detailsIPO} onOpenChange={(open) => !open && setDetailsIPO(null)}>
        <DialogContent className="max-w-2xl rounded-2xl max-h-[90vh] overflow-y-auto">
          {detailsIPO && (
            <>
              <DialogHeader>
                <div className="flex flex-wrap items-center gap-2">
                  <DialogTitle className="text-lg font-bold">{detailsIPO.companyName}</DialogTitle>
                  <Badge className="bg-primary text-primary-foreground">{detailsIPO.sector}</Badge>
                </div>
                <DialogDescription>
                  Issue Size: {detailsIPO.ipoSize} • Price Band: {detailsIPO.priceBand} • Lot Size: {detailsIPO.lotSize} shares
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4 pt-1 text-sm">
                {/* Key Issue & GMP Strip */}
                <div className="grid grid-cols-2 gap-3 rounded-xl border border-border bg-muted/40 p-3.5 sm:grid-cols-4 tabular-nums">
                  <div>
                    <p className="text-[11px] text-muted-foreground">Price Band</p>
                    <p className="font-semibold text-foreground">{detailsIPO.priceBand}</p>
                  </div>
                  <div>
                    <p className="text-[11px] text-muted-foreground">Lot Size</p>
                    <p className="font-semibold text-foreground">{detailsIPO.lotSize} Shares</p>
                  </div>
                  <div>
                    <p className="text-[11px] text-muted-foreground">Est. GMP</p>
                    <p className="font-semibold text-emerald-600 dark:text-emerald-400">
                      +₹{detailsIPO.gmp} / share
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-muted-foreground">Min. Bid (1 Lot)</p>
                    <p className="font-semibold text-foreground">
                      ₹{(parseUpperPrice(detailsIPO.priceBand) * detailsIPO.lotSize).toLocaleString("en-IN")}
                    </p>
                  </div>
                </div>

                {/* QIB / NII / Retail Subscription Breakdown */}
                <div className="rounded-xl border border-border bg-card p-4">
                  <div className="mb-3 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <BarChart3 className="h-4 w-4 text-accent-foreground" />
                      <h4 className="font-semibold text-foreground">Category Subscription Breakdown</h4>
                    </div>
                    <span className="text-xs font-semibold text-accent-foreground tabular-nums">
                      Overall: {detailsIPO.subscriptionBreakdown?.total ?? detailsIPO.subscription}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-3 text-center tabular-nums">
                    <div className="rounded-xl border border-border bg-background p-3">
                      <p className="text-[11px] font-medium text-muted-foreground">QIB (Institutional)</p>
                      <p className="mt-1 text-base font-bold text-foreground">
                        {detailsIPO.subscriptionBreakdown?.qib ?? "—"}
                      </p>
                    </div>
                    <div className="rounded-xl border border-border bg-background p-3">
                      <p className="text-[11px] font-medium text-muted-foreground">NII (HNI)</p>
                      <p className="mt-1 text-base font-bold text-foreground">
                        {detailsIPO.subscriptionBreakdown?.nii ?? "—"}
                      </p>
                    </div>
                    <div className="rounded-xl border border-border bg-background p-3">
                      <p className="text-[11px] font-medium text-muted-foreground">Retail (RII)</p>
                      <p className="mt-1 text-base font-bold text-foreground">
                        {detailsIPO.subscriptionBreakdown?.retail ?? "—"}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Company Financials: Revenue, Profit, EPS */}
                <div className="rounded-xl border border-border bg-card p-4">
                  <div className="mb-3 flex items-center gap-2">
                    <Building2 className="h-4 w-4 text-accent-foreground" />
                    <h4 className="font-semibold text-foreground">Financial Snapshot</h4>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 tabular-nums">
                    <div className="rounded-xl border border-border bg-muted/30 p-3">
                      <p className="text-[11px] text-muted-foreground">Revenue</p>
                      <p className="mt-1 font-bold text-foreground">{detailsIPO.financials.revenue}</p>
                    </div>
                    <div className="rounded-xl border border-border bg-muted/30 p-3">
                      <p className="text-[11px] text-muted-foreground">Net Profit (PAT)</p>
                      <p className="mt-1 font-bold text-emerald-600 dark:text-emerald-400">
                        {detailsIPO.financials.profit}
                      </p>
                    </div>
                    <div className="rounded-xl border border-border bg-muted/30 p-3">
                      <p className="text-[11px] text-muted-foreground">EPS</p>
                      <p className="mt-1 font-bold text-foreground">{detailsIPO.financials.eps}</p>
                    </div>
                  </div>
                </div>

                {/* Company & Business Overview */}
                <div className="space-y-2 rounded-xl border border-border bg-background p-4 text-xs leading-relaxed text-muted-foreground">
                  <p>
                    <span className="font-semibold text-foreground">Company Profile: </span>
                    {detailsIPO.companyProfile}
                  </p>
                  <p>
                    <span className="font-semibold text-foreground">Business Overview: </span>
                    {detailsIPO.businessOverview}
                  </p>
                  <p className="pt-1 font-medium text-foreground tabular-nums">
                    Schedule: Open {detailsIPO.openDate} • Close {detailsIPO.closeDate} • Allotment{" "}
                    {detailsIPO.allotmentDate} • Refund {detailsIPO.refundDate} • Listing{" "}
                    {detailsIPO.listingDate}
                  </p>
                </div>

                <div className="flex justify-end gap-2 pt-1">
                  <Button type="button" variant="outline" onClick={() => setDetailsIPO(null)}>
                    Close
                  </Button>
                  {detailsIPO.status === "open" && (
                    <Button
                      type="button"
                      onClick={() => {
                        const target = detailsIPO;
                        setDetailsIPO(null);
                        openApplyModal(target);
                      }}
                      className="bg-primary text-primary-foreground"
                    >
                      Apply with UPI
                    </Button>
                  )}
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Add PAN Dialog */}
      <Dialog open={showAddPAN} onOpenChange={setShowAddPAN}>
        <DialogContent className="max-w-md rounded-2xl">
          <DialogHeader>
            <DialogTitle>Link PAN &amp; Demat Account</DialogTitle>
            <DialogDescription>
              Used for ASBA / UPI IPO applications and allotment tracking.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleAddPAN} className="space-y-4">
            <div className="space-y-1.5">
              <Label>Account Holder Name *</Label>
              <Input
                value={panHolderName}
                onChange={(e) => setPanHolderName(e.target.value)}
                placeholder="Full name as per PAN"
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label>PAN Number *</Label>
              <Input
                value={panNumber}
                onChange={(e) => setPanNumber(e.target.value.toUpperCase())}
                placeholder="ABCDE1234F"
                maxLength={10}
                className="font-mono uppercase"
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label>Demat / BO ID *</Label>
              <Input
                value={dmat}
                onChange={(e) => setDmat(e.target.value)}
                placeholder="1208160048291045"
                maxLength={16}
                className="font-mono"
                required
              />
            </div>

            {error && <p className="text-xs font-medium text-destructive">{error}</p>}

            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setShowAddPAN(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={submitting} className="bg-primary text-primary-foreground">
                {submitting ? "Saving..." : "Save Profile"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Apply IPO Dialog */}
      <Dialog open={showApplyIPO} onOpenChange={setShowApplyIPO}>
        <DialogContent className="max-w-md rounded-2xl">
          <DialogHeader>
            <DialogTitle>Apply — {selectedIPO?.companyName}</DialogTitle>
            <DialogDescription>
              Cut-off bidding at ₹{cutOffPrice} per share • Lot size: {selectedIPO?.lotSize} shares
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmitApplication} className="space-y-4">
            <div className="space-y-1.5">
              <Label>Select PAN &amp; Demat *</Label>
              <select
                value={selectedPanId}
                onChange={(e) => setSelectedPanId(e.target.value)}
                className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm"
                required
              >
                <option value="">Choose PAN profile</option>
                {panCards.map((pan) => (
                  <option key={pan.id} value={pan.id}>
                    {pan.panNumber} — {pan.holderName}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Lots *</Label>
                <Input
                  type="number"
                  min={1}
                  max={15}
                  value={lots}
                  onChange={(e) => setLots(Math.max(1, Number(e.target.value) || 1))}
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label>UPI ID *</Label>
                <Input
                  value={upi}
                  onChange={(e) => setUpi(e.target.value)}
                  placeholder="name@okicici"
                  required
                />
              </div>
            </div>

            <div className="rounded-xl border border-border bg-muted/50 p-3.5 text-xs space-y-1.5 tabular-nums">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Total Shares</span>
                <span className="font-semibold">{totalShares.toLocaleString("en-IN")}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">UPI Mandate Block</span>
                <span className="font-bold text-foreground">
                  ₹{totalBidAmount.toLocaleString("en-IN")}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Est. GMP Gain</span>
                <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                  +₹{estListingGain.toLocaleString("en-IN")}
                </span>
              </div>
            </div>

            {error && <p className="text-xs font-medium text-destructive">{error}</p>}

            <div className="flex justify-end gap-2 pt-1">
              <Button type="button" variant="outline" onClick={() => setShowApplyIPO(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={submitting} className="bg-primary text-primary-foreground">
                {submitting ? "Submitting..." : "Approve UPI Mandate"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}