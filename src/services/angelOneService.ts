/**
 * Angel One IPO Service
 * Handles all interactions with Angel One API for IPO applications
 * Uses secure backend calls to manage sensitive API keys
 */

import { supabase, SUPABASE_AVAILABLE } from "../lib/supabase";

export interface AngelOneUser {
  clientCode: string;
  dematAccount: string;
  dematProvider: string;
  panNumber: string;
  phone: string;
}

export interface AngelOneIPOApplication {
  clientCode: string;
  ipoName: string;
  ipoSymbol: string;
  dematAccount: string;
  panNumber: string;
  lotSize: number;
  price: number;
  category: "HNI" | "Retail" | "Employee" | "Others";
}

export interface AngelOneIPOResponse {
  success: boolean;
  message: string;
  applicationId?: string;
  redirectUrl?: string;
  error?: string;
}

/**
 * Validate Angel One DMAT account format
 * Angel One DMAT accounts have DP ID starting with 12081600
 */
export function isValidAngelOneDmat(dematAccount: string): boolean {
  if (!dematAccount || dematAccount.length !== 16) {
    return false;
  }
  // Angel One DP ID format: 12081600XXXXXX
  return dematAccount.startsWith("12081600");
}

/**
 * Validate PAN card format
 */
export function isValidPAN(panNumber: string): boolean {
  if (!panNumber || panNumber.length !== 10) {
    return false;
  }
  // PAN format: AAAAA9999A (5 letters, 4 digits, 1 letter)
  const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
  return panRegex.test(panNumber);
}

/**
 * Validate phone number (Indian format)
 */
export function isValidPhone(phone: string): boolean {
  if (!phone || phone.length !== 10) {
    return false;
  }
  return /^[6-9][0-9]{9}$/.test(phone);
}

/**
 * Link Angel One account with user's PAN card
 * This stores the Angel One credentials in Supabase
 */
export async function linkAngelOneAccount(
  userId: string,
  panNumber: string,
  dematAccount: string,
  phone: string
): Promise<{ success: boolean; error?: string; panCardId?: string }> {
  try {
    // Validate inputs
    if (!isValidPAN(panNumber)) {
      return { success: false, error: "Invalid PAN format" };
    }
    if (!isValidAngelOneDmat(dematAccount)) {
      return { success: false, error: "Invalid Angel One DMAT account format" };
    }
    if (!isValidPhone(phone)) {
      return { success: false, error: "Invalid phone number format" };
    }

    // Check if this DMAT account is already registered
    const { data: existing } = await supabase
      .from("pan_cards")
      .select("id")
      .eq("dmat_account", dematAccount)
      .eq("user_id", userId)
      .single();

    if (existing) {
      return { success: false, error: "This DMAT account is already linked" };
    }

    // Store in Supabase
    const { data, error } = await supabase.from("pan_cards").insert({
      user_id: userId,
      pan_number: panNumber.toUpperCase(),
      dmat_account: dematAccount,
      phone: phone,
      broker: "Angel One",
      verified: true, // Mark as verified since we validated Angel One format
      created_at: new Date().toISOString(),
    });

    if (error) {
      return { success: false, error: error.message };
    }

    return {
      success: true,
      panCardId: (data as any)?.[0]?.id,
    };
  } catch (err) {
    const errorMessage = err instanceof Error ? err.message : "Unknown error";
    return { success: false, error: errorMessage };
  }
}

/**
 * Submit IPO application through Angel One API
 * This calls a secure Supabase edge function that manages the Angel One API key
 */
export async function submitIPOApplication(
  userId: string,
  application: AngelOneIPOApplication
): Promise<AngelOneIPOResponse> {
  try {
    if (!SUPABASE_AVAILABLE) {
      return {
        success: false,
        message: "Supabase is not configured",
        error: "Missing VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY",
      };
    }
    // Call Supabase edge function for secure API handling
    const response = await supabase.functions.invoke("angel-one-ipo-apply", {
      body: {
        userId,
        application,
      },
    });

    if (response.error) {
      return {
        success: false,
        message: "Failed to submit application",
        error: response.error.message,
      };
    }

    return response.data;
  } catch (err) {
    const errorMessage = err instanceof Error ? err.message : "Unknown error";
    return {
      success: false,
      message: "Failed to submit IPO application",
      error: errorMessage,
    };
  }
}

/**
 * Get Angel One client info
 * Retrieves stored Angel One account information
 */
export async function getAngelOneAccount(
  userId: string,
  dematAccount: string
): Promise<AngelOneUser | null> {
  try {
    const { data, error } = await supabase
      .from("pan_cards")
      .select("*")
      .eq("user_id", userId)
      .eq("dmat_account", dematAccount)
      .eq("broker", "Angel One")
      .single();

    if (error || !data) {
      return null;
    }

    return {
      clientCode: data.dmat_account,
      dematAccount: data.dmat_account,
      dematProvider: "Angel One",
      panNumber: data.pan_number,
      phone: data.phone,
    };
  } catch (err) {
    console.error("Error fetching Angel One account:", err);
    return null;
  }
}

/**
 * Get all Angel One accounts for a user
 */
export async function getUserAngelOneAccounts(
  userId: string
): Promise<AngelOneUser[]> {
  try {
    const { data, error } = await supabase
      .from("pan_cards")
      .select("*")
      .eq("user_id", userId)
      .eq("broker", "Angel One");

    if (error || !data) {
      return [];
    }

    return data.map((record: any) => ({
      clientCode: record.dmat_account,
      dematAccount: record.dmat_account,
      dematProvider: "Angel One",
      panNumber: record.pan_number,
      phone: record.phone,
    }));
  } catch (err) {
    console.error("Error fetching Angel One accounts:", err);
    return [];
  }
}

/**
 * Verify Angel One API connectivity
 * This is useful for debugging and testing
 */
export async function verifyAngelOneConnection(): Promise<{
  isConnected: boolean;
  message: string;
}> {
  try {
    const response = await supabase.functions.invoke("angel-one-verify", {
      body: {},
    });

    if (response.error) {
      return {
        isConnected: false,
        message: `Connection failed: ${response.error.message}`,
      };
    }

    return {
      isConnected: response.data.success || false,
      message: response.data.message || "Connected",
    };
  } catch (err) {
    const errorMessage = err instanceof Error ? err.message : "Unknown error";
    return {
      isConnected: false,
      message: `Error: ${errorMessage}`,
    };
  }
}

/**
 * Generate redirect URL for Angel One IPO application
 * Users can apply directly through Angel One platform
 */
export function getAngelOneIPORedirectURL(
  symbol: string,
  dematAccount?: string
): string {
  const baseUrl = "https://trade.angelone.in/ipo";
  const params = new URLSearchParams();

  params.append("symbol", symbol);
  if (dematAccount) {
    params.append("demat", dematAccount);
  }

  return `${baseUrl}?${params.toString()}`;
}
