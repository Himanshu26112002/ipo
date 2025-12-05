// supabase/functions/fetch-ipos/index.ts

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

serve(async () => {
  try {
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
    const SERVICE_ROLE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const IPO_ALERTS_KEY = Deno.env.get("IPO_ALERTS_KEY")!;
    const supabase = createClient(SUPABASE_URL, SERVICE_ROLE);

    // Fetch IPO data from IPOAlerts API
    const res = await fetch("https://api.ipoalerts.in/v1/ipos/live", {
      headers: {
        "x-api-key": IPO_ALERTS_KEY,
        "Content-Type": "application/json"
      },
    }).catch(() => null);

    const json = res ? await res.json().catch(() => null) : null;
    if (!json?.data) {
      return new Response(JSON.stringify({ error: "No IPO data found" }), {
        status: 500
      });
    }

    const ipos = json.data.map((i: any) => ({
      name: i.company_name,
      symbol: i.symbol,
      exchange: i.exchange || "NSE",
      price_band: `${i.price_low}-${i.price_high}`,
      lot_size: i.lot_size,
      open_date: i.open_date,
      close_date: i.close_date,
      status: i.status,
      registrar: i.registrar,
      is_sme: i.category?.toLowerCase().includes('sme') ?? false,
      updated_at: new Date().toISOString()
    }));

    // Cache in Supabase
    await supabase.from("ipos").upsert(ipos, { onConflict: "symbol" });

    return new Response(JSON.stringify({ count: ipos.length, updated: true }), {
      headers: { "Content-Type": "application/json" },
      status: 200,
    });

  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), { status: 500 });
  }
});
