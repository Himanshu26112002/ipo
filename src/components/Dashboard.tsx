import { useState, useEffect } from "react";
import { supabase, SUPABASE_AVAILABLE } from "../lib/supabase";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Card, CardContent } from "./ui/card";
import { Badge } from "./ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "./ui/dialog";
import { fetchIPOGMP } from "../services/ipoService";
import { Plus, Trash2, TrendingUp } from "lucide-react";

interface DashboardProps {
  userId: string;
  ipos: any[];
  panCards: any[];
  applications: any[];
  refreshIPOs: () => void;
  iposLoading?: boolean;
  iposError?: string | null;
}

export function Dashboard({ userId, ipos, panCards, refreshIPOs, iposLoading, iposError }: DashboardProps) {
  const [showAddPAN, setShowAddPAN] = useState(false);
  const [showApplyIPO, setShowApplyIPO] = useState(false);
  const [panNumber, setPanNumber] = useState("");
  const [panHolderName, setPanHolderName] = useState("");
  const [dmat, setDmat] = useState("");
  const [selectedIPO, setSelectedIPO] = useState<any | null>(null);
  const [selectedPANForApplication, setSelectedPANForApplication] = useState<any | null>(null);
  const [lots, setLots] = useState(1);
  const [cutOffPrice, setCutOffPrice] = useState("");
  const [upi, setUpi] = useState("");  
  const [error, setError] = useState("");
  const [ipoList, setIpoList] = useState(ipos);

  // ✅ Detect Angel One demat
  function isAngelOneDemat(dematNumber: string) {
    return dematNumber.startsWith("12081600");
  }

  // ✅ Redirect to Angel One IPO page
  function redirectToAngelIPO(symbol: string) {
    window.open(`https://trade.angelone.in/ipo?symbol=${symbol}`, "_blank");
  }

  // ✅ Fetch GMP for each IPO from real-time API
  useEffect(() => {
    async function loadGMP() {
      const updated = [...ipoList];
      for (let ipo of updated) {
        try {
          const gmp = await fetchIPOGMP(ipo.symbol);
          ipo.gmp = gmp ?? null;
        } catch {
          ipo.gmp = null;
        }
      }
      setIpoList([...updated]);
    }
    loadGMP();
  }, [ipos]);

  // ✅ Add PAN
  async function handleAddPAN(e: any) {
    e.preventDefault();
    setError("");

    if (!SUPABASE_AVAILABLE) {
      setError("Supabase is not configured. Please set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.");
      return;
    }

    if (!isAngelOneDemat(dmat)) {
      setError("Only Angel One demat accounts are supported (DP must start with 12081600).");
      return;
    }

    const { error: insertError } = await supabase.from("pan_cards").insert({
      user_id: userId,
      pan_number: panNumber.toUpperCase(),
      dmat_account: dmat,
    });

    if (insertError) {
      if (insertError.code === "23505") setError("This PAN is already linked.");
      else setError(insertError.message);
      return;
    }

    setPanHolderName("");
    setPanNumber("");
    setDmat("");
    setShowAddPAN(false);
    window.location.reload();
  }

  // ✅ Delete PAN
  async function handleDeletePAN(id: string) {
    if (!SUPABASE_AVAILABLE) {
      setError("Supabase is not configured.");
      return;
    }
    await supabase.from("pan_cards").delete().eq("id", id);
    window.location.reload();
  }

  // ✅ Apply IPO (Store + Redirect)
  async function handleSubmitApplication(e: any) {
    e.preventDefault();
    setError("");

    if (!SUPABASE_AVAILABLE) {
      setError("Supabase is not configured. IPO application cannot be recorded.");
      return;
    }

    if (!selectedIPO) return setError("Select an IPO first.");
    if (!selectedPANForApplication) return setError("Select a PAN card first.");
    if (!isAngelOneDemat(selectedPANForApplication.dmat_account)) return setError("Selected demat is not Angel One.");

    // Resolve IPO id in DB from symbol
    const { data: ipoRow } = await supabase
      .from("ipos")
      .select("id")
      .eq("symbol", selectedIPO.symbol)
      .limit(1)
      .maybeSingle();

    if (!ipoRow?.id) {
      setError("IPO not found in database. Please sync IPOs first.");
      return;
    }

    const { error: insertError } = await supabase.from("ipo_applications").insert({
      user_id: userId,
      ipo_id: ipoRow.id,
      pan_number: selectedPANForApplication.pan_number,
      dmat_account: selectedPANForApplication.dmat_account,
      applied_lots: lots,
      status: "PENDING",
    });

    if (insertError) {
      setError(insertError.message);
      return;
    }

    redirectToAngelIPO(selectedIPO.symbol);
    setShowApplyIPO(false);
  }

  return (
    <div className="pt-24 pb-8 px-6 flex gap-6 min-h-screen bg-white">
      {/* 70% - IPO Market Data */}
      <div className="flex-1 overflow-y-auto pr-4 space-y-4">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <TrendingUp className="w-6 h-6 text-blue-600" />
            Active IPOs in Market
          </h2>
          <Button onClick={refreshIPOs} disabled={iposLoading} size="sm">
            {iposLoading ? "Refreshing..." : "Refresh"}
          </Button>
        </div>

        {iposError && (
          <div className="p-3 bg-yellow-50 border border-yellow-200 rounded text-yellow-800 text-sm">
            ⚠️ {iposError}
          </div>
        )}

        {iposLoading && ipoList.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">Loading IPO data...</div>
        ) : (
          <div className="space-y-3">
            {ipoList.map((ipo) => (
              <Card 
                key={ipo.id} 
                className={`cursor-pointer hover:shadow-lg transition-all ${
                  selectedIPO?.id === ipo.id ? "ring-2 ring-blue-500 bg-blue-50" : ""
                }`}
                onClick={() => {
                  setSelectedIPO(ipo);
                  setShowApplyIPO(true);
                }}
              >
                <CardContent className="pt-4">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <h3 className="font-bold text-lg">{ipo.name}</h3>
                      <p className="text-sm text-muted-foreground">{ipo.symbol}</p>
                    </div>
                    {ipo.sme && <Badge className="bg-purple-600">SME IPO</Badge>}
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
                    <div>
                      <p className="text-muted-foreground">Price</p>
                      <p className="font-semibold">₹{ipo.price}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">GMP</p>
                      <p className="font-semibold text-green-600">
                        {ipo.gmp !== null ? `₹${ipo.gmp}` : "Loading..."}
                      </p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Opens</p>
                      <p className="font-semibold">{ipo.open_date?.substring(0, 10)}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Closes</p>
                      <p className="font-semibold">{ipo.close_date?.substring(0, 10)}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm mt-3 pt-3 border-t">
                    <div>
                      <p className="text-muted-foreground">Allotment</p>
                      <p className="font-semibold">{ipo.allotment_date?.substring(0, 10)}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Listing</p>
                      <p className="font-semibold">{ipo.listing_date?.substring(0, 10)}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Category</p>
                      <p className="font-semibold">{ipo.subscription_retail?.toFixed(2)}x (R)</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">HNI</p>
                      <p className="font-semibold">{ipo.subscription_hni?.toFixed(2)}x</p>
                    </div>
                  </div>

                  <Button 
                    className="w-full mt-3 bg-blue-600 hover:bg-blue-700"
                    onClick={(e: React.MouseEvent) => {
                      e.stopPropagation();
                      setSelectedIPO(ipo);
                      setShowApplyIPO(true);
                    }}
                  >
                    Apply Now
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* 30% - PAN Cards Sidebar */}
      <div className="w-[30%] min-w-[300px] bg-gradient-to-b from-blue-50 to-cyan-50 rounded-lg border border-blue-200 p-4 flex flex-col overflow-y-auto sticky top-24 h-[calc(100vh-6rem)]">
        <h3 className="font-bold text-lg mb-4">My PAN Cards</h3>

        <div className="space-y-2 flex-1 overflow-y-auto">
          {panCards.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4">No PAN cards added yet</p>
          ) : (
            panCards.map((pan) => (
              <Card key={pan.id} className="bg-white">
                <CardContent className="p-3 text-sm">
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex-1">
                      <p className="font-semibold">{pan.pan_number}</p>
                      <p className="text-xs text-muted-foreground">{pan.holder_name || "Account Holder"}</p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDeletePAN(pan.id)}
                      className="h-6 w-6 p-0"
                    >
                      <Trash2 className="w-4 h-4 text-red-500" />
                    </Button>
                  </div>
                  <p className="text-xs text-blue-600 font-mono">{pan.dmat_account}</p>
                </CardContent>
              </Card>
            ))
          )}
        </div>

        {/* Add PAN Button */}
        <Button 
          onClick={() => setShowAddPAN(true)}
          className="w-full mt-4 bg-blue-600 hover:bg-blue-700"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add PAN Card
        </Button>
      </div>

      {/* Add PAN Dialog */}
      <Dialog open={showAddPAN} onOpenChange={setShowAddPAN}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Add PAN Card</DialogTitle>
            <DialogDescription>Add a new PAN card linked to Angel One account</DialogDescription>
          </DialogHeader>

          <form onSubmit={handleAddPAN} className="space-y-4">
            <div>
              <Label>Account Holder Name *</Label>
              <Input 
                value={panHolderName} 
                onChange={(e) => setPanHolderName(e.target.value)}
                placeholder="Your Name"
                required 
              />
            </div>

            <div>
              <Label>PAN Number *</Label>
              <Input 
                value={panNumber} 
                onChange={(e) => setPanNumber(e.target.value.toUpperCase())}
                placeholder="AAAAA0000A"
                maxLength={10}
                required 
              />
            </div>

            <div>
              <Label>Angel One Demat Account Number *</Label>
              <Input 
                value={dmat} 
                onChange={(e) => setDmat(e.target.value)}
                placeholder="12081600XXXXXX"
                maxLength={16}
                required 
              />
              <p className="text-xs text-muted-foreground mt-1">Must start with 12081600</p>
            </div>

            {error && <p className="text-red-500 text-sm">{error}</p>}

            <div className="flex gap-2">
              <Button variant="outline" type="button" onClick={() => setShowAddPAN(false)} className="flex-1">
                Cancel
              </Button>
              <Button type="submit" className="flex-1 bg-blue-600 hover:bg-blue-700">
                Add PAN
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Apply IPO Dialog */}
      <Dialog open={showApplyIPO} onOpenChange={setShowApplyIPO}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Apply for {selectedIPO?.name}</DialogTitle>
            <DialogDescription>Complete your IPO application details</DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmitApplication} className="space-y-4">
            <div>
              <Label>Select PAN Card *</Label>
              <select 
                className="border rounded w-full p-2 text-sm"
                onChange={(e) => {
                  const pan = panCards.find(p => p.id === e.target.value);
                  setSelectedPANForApplication(pan);
                }}
                required
              >
                <option value="">Choose a PAN card</option>
                {panCards.map((pan) => (
                  <option key={pan.id} value={pan.id}>
                    {pan.pan_number} - {pan.holder_name}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Lot Size *</Label>
                <Input 
                  type="number" 
                  min={1} 
                  value={lots} 
                  onChange={(e) => setLots(Number(e.target.value))}
                  required 
                />
              </div>

              <div>
                <Label>Cut-off Price *</Label>
                <Input 
                  type="number" 
                  step="0.01"
                  value={cutOffPrice} 
                  onChange={(e) => setCutOffPrice(e.target.value)}
                  placeholder={selectedIPO?.price}
                  required 
                />
              </div>
            </div>

            <div>
              <Label>UPI ID for Amount Blocking *</Label>
              <Input 
                value={upi} 
                onChange={(e) => setUpi(e.target.value)}
                placeholder="yourname@upi"
                required 
              />
            </div>

            {error && <p className="text-red-500 text-sm">{error}</p>}

            <div className="flex gap-2">
              <Button variant="outline" type="button" onClick={() => setShowApplyIPO(false)} className="flex-1">
                Cancel
              </Button>
              <Button type="submit" className="flex-1 bg-green-600 hover:bg-green-700">
                Apply via Angel One
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
