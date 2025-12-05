/**
 * Supabase Edge Function: Angel One IPO Application Handler
 * Secure backend function that handles IPO applications through Angel One API
 * This keeps the Angel One API key secure on the backend
 */

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

interface IPOApplication {
  clientCode: string;
  ipoName: string;
  ipoSymbol: string;
  dematAccount: string;
  panNumber: string;
  lotSize: number;
  price: number;
  category: "HNI" | "Retail" | "Employee" | "Others";
}

interface RequestBody {
  userId: string;
  application: IPOApplication;
}

interface AngelOneResponse {
  success: boolean;
  message: string;
  applicationId?: string;
  redirectUrl?: string;
  error?: string;
}

serve(async (req: Request) => {
  // Handle CORS
  if (req.method === "OPTIONS") {
    return new Response("ok", {
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "POST",
        "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
      },
    });
  }

  try {
    // Get environment variables
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
    const SERVICE_ROLE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    const ANGEL_ONE_API_KEY = Deno.env.get("ANGEL_ONE_API_KEY");
    const ANGEL_ONE_CLIENT_CODE = Deno.env.get("ANGEL_ONE_CLIENT_CODE");

    if (!SUPABASE_URL || !SERVICE_ROLE || !ANGEL_ONE_API_KEY || !ANGEL_ONE_CLIENT_CODE) {
      return new Response(
        JSON.stringify({
          success: false,
          message: "Missing environment variables",
          error: "Server configuration incomplete",
        }),
        {
          status: 500,
          headers: { "Content-Type": "application/json" },
        }
      );
    }

    // Parse request body
    const body: RequestBody = await req.json();
    const { userId, application } = body;

    if (!userId || !application) {
      return new Response(
        JSON.stringify({
          success: false,
          message: "Invalid request",
          error: "Missing userId or application data",
        }),
        {
          status: 400,
          headers: { "Content-Type": "application/json" },
        }
      );
    }

    // Create Supabase client for backend operations
    const supabase = createClient(SUPABASE_URL, SERVICE_ROLE);

    // Verify user exists and has this PAN card
    const { data: panCard, error: panError } = await supabase
      .from("pan_cards")
      .select("*")
      .eq("user_id", userId)
      .eq("dmat_account", application.dematAccount)
      .single();

    if (panError || !panCard) {
      return new Response(
        JSON.stringify({
          success: false,
          message: "DMAT account not found",
          error: "This DMAT account is not linked to your profile",
        }),
        {
          status: 403,
          headers: { "Content-Type": "application/json" },
        }
      );
    }

    // Prepare Angel One API request
    const angelOnePayload = {
      clientCode: ANGEL_ONE_CLIENT_CODE,
      ipoName: application.ipoName,
      ipoSymbol: application.ipoSymbol,
      dematAccount: application.dematAccount,
      panNumber: application.panNumber,
      lotSize: application.lotSize,
      price: application.price,
      category: application.category,
      timestamp: new Date().toISOString(),
    };

    // Call Angel One API
    const angelOneResponse = await fetch(
      "https://api.angelone.in/v1/ipo/apply",
      {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${ANGEL_ONE_API_KEY}`,
          "Content-Type": "application/json",
          "X-Client-Code": ANGEL_ONE_CLIENT_CODE,
        },
        body: JSON.stringify(angelOnePayload),
      }
    ).catch((err) => {
      console.error("Angel One API error:", err);
      return null;
    });

    // Handle Angel One API response
    if (!angelOneResponse || !angelOneResponse.ok) {
      const errorText = angelOneResponse
        ? await angelOneResponse.text()
        : "No response from Angel One";
      console.error("Angel One API failed:", errorText);

      // Still record the application in our database even if Angel One call fails
      await supabase.from("ipo_applications").insert({
        user_id: userId,
        pan_number: application.panNumber,
        dmat_account: application.dematAccount,
        ipo_name: application.ipoName,
        ipo_symbol: application.ipoSymbol,
        lot_size: application.lotSize,
        price: application.price,
        category: application.category,
        status: "Pending",
        broker: "Angel One",
        external_status: "Pending Verification",
        created_at: new Date().toISOString(),
      });

      return new Response(
        JSON.stringify({
          success: false,
          message: "Angel One API temporarily unavailable",
          error:
            "Application saved locally. Please retry from Angel One platform.",
        }),
        {
          status: 502,
          headers: { "Content-Type": "application/json" },
        }
      );
    }

    const angelOneData: any = await angelOneResponse.json();

    // Record application in our database
    const { data: recordedApp, error: recordError } = await supabase
      .from("ipo_applications")
      .insert({
        user_id: userId,
        pan_number: application.panNumber,
        dmat_account: application.dematAccount,
        ipo_name: application.ipoName,
        ipo_symbol: application.ipoSymbol,
        lot_size: application.lotSize,
        price: application.price,
        category: application.category,
        status: "Pending",
        broker: "Angel One",
        angel_one_app_id: angelOneData.applicationId || null,
        external_status: angelOneData.status || "Applied",
        created_at: new Date().toISOString(),
      });

    if (recordError) {
      console.error("Error recording application:", recordError);
    }

    return new Response(
      JSON.stringify({
        success: true,
        message: "IPO application submitted successfully",
        applicationId: angelOneData.applicationId,
        redirectUrl: `https://trade.angelone.in/ipo?symbol=${application.ipoSymbol}&demat=${application.dematAccount}`,
      }),
      {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }
    );
  } catch (err) {
    console.error("Function error:", err);
    return new Response(
      JSON.stringify({
        success: false,
        message: "Internal server error",
        error: err instanceof Error ? err.message : "Unknown error",
      }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      }
    );
  }
});
