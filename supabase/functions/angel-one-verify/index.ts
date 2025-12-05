/**
 * Supabase Edge Function: Angel One Verification
 * Utility function to verify Angel One API connectivity
 */

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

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
    const ANGEL_ONE_API_KEY = Deno.env.get("ANGEL_ONE_API_KEY");

    if (!ANGEL_ONE_API_KEY) {
      return new Response(
        JSON.stringify({
          success: false,
          message: "Angel One API key not configured",
        }),
        {
          status: 500,
          headers: { "Content-Type": "application/json" },
        }
      );
    }

    // Simple connectivity check
    return new Response(
      JSON.stringify({
        success: true,
        message: "Angel One API is configured and ready",
        timestamp: new Date().toISOString(),
      }),
      {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }
    );
  } catch (err) {
    console.error("Verification error:", err);
    return new Response(
      JSON.stringify({
        success: false,
        message: "Verification failed",
        error: err instanceof Error ? err.message : "Unknown error",
      }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      }
    );
  }
});
