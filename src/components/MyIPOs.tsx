import { useState } from "react";
import { Card } from "./ui/card";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { FileText, Calendar, TrendingUp } from "lucide-react";
import { supabase, SUPABASE_AVAILABLE } from "../lib/supabase";
import { IPOApplication } from "../lib/types";

interface MyIPOsProps {
  applications: IPOApplication[];
}

export function MyIPOs({ applications }: MyIPOsProps) {
  const [loadingId, setLoadingId] = useState<string | null>(null);

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Pending":
        return "bg-blue-600";
      case "Allotted":
        return "bg-green-600";
      case "Not Allotted":
        return "bg-red-600";
      default:
        return "bg-gray-600";
    }
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  async function checkAllotment(app: IPOApplication) {
    setLoadingId(app.id);

    if (!SUPABASE_AVAILABLE) {
      setLoadingId(null);
      return;
    }

    const registrar = app.registrar?.toLowerCase() ?? "";
    let result = null;

    try {
      // KFinTech
      if (registrar.includes("kfin")) {
        const res = await fetch(`https://ris.kfintech.com/ipostatus/api/check-result?pan=${app.panNumber}`);
        result = await res.json();
      }
      // LinkIntime
      else if (registrar.includes("link")) {
        const res = await fetch(`https://iporesult.linkintime.co.in/ipo/iporesult?pan=${app.panNumber}`);
        result = await res.json();
      }
      // Bigshare (Common in SME IPOs)
      else if (registrar.includes("bigshare") || registrar.includes("big share")) {
        const res = await fetch(`https://ipo.bigshareonline.com/IPOStatus?pan=${app.panNumber}`);
        result = await res.json();
      } else {
        setLoadingId(null);
        return;
      }

      const status =
        result?.allotted ||
        result?.Status?.toLowerCase() === "allotted"
          ? "Allotted"
          : "Not Allotted";

      await supabase
        .from("ipo_applications")
        .update({ status })
        .eq("id", app.id);

    } catch {}

    setLoadingId(null);
    window.location.reload();
  }

  if (applications.length === 0) {
    return (
      <div className="max-w-4xl mx-auto pt-24">
        <Card className="p-12 text-center">
          <div className="w-20 h-20 rounded-full bg-muted mx-auto mb-6 flex items-center justify-center">
            <FileText className="w-10 h-10 text-muted-foreground" />
          </div>
          <h2 className="text-xl mb-3">No IPO Applications Yet</h2>
          <p className="text-muted-foreground max-w-md mx-auto">
            You haven't applied for any IPOs yet. Browse the available IPOs in the dashboard and start investing!
          </p>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto pt-24">
      <div className="mb-8">
        <h2 className="text-2xl mb-2">My IPO Applications</h2>
        <p className="text-muted-foreground">Track all your IPO applications in one place</p>
      </div>

      <div className="space-y-4">
        {applications.map((app) => (
          <Card key={app.id} className="p-6 hover:shadow-lg transition-all">
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h3>{app.ipoName}</h3>

                  {/* ✅ Status Badge */}
                  <Badge className={getStatusColor(app.status)}>
                    {app.status}
                  </Badge>

                  {/* ✅ SME Badge */}
                  {app.sme && (
                    <Badge className="bg-purple-600">SME</Badge>
                  )}
                </div>

                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Calendar className="w-4 h-4" />
                  <span>Applied on {formatDate(app.createdAt)}</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-muted/30 p-4 rounded-lg">
              <div>
                <p className="text-xs text-muted-foreground mb-1">PAN</p>
                <p className="text-sm">{app.panNumber}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-1">DMAT</p>
                <p className="text-sm">{app.dmatAccount}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-1">Lots</p>
                <p className="text-sm">{app.lotSize}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-1">UPI</p>
                <p className="text-sm">{app.upiId}</p>
              </div>
            </div>

            {/* ✅ Check Allotment Button */}
            <Button
              className="w-full mt-4"
              onClick={() => checkAllotment(app)}
              disabled={loadingId === app.id}
            >
              {loadingId === app.id ? "Checking..." : "Check Allotment Status"}
            </Button>
          </Card>
        ))}
      </div>
    </div>
  );
}
