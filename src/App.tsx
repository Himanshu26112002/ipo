import { useState, useEffect } from "react";
import { supabase, SUPABASE_AVAILABLE } from "./lib/supabase";

import { Toaster } from "./components/ui/sonner";
import { Login } from "./components/Login";
import { Signup } from "./components/Signup";
import { Dashboard } from "./components/Dashboard";
import { Navbar } from "./components/Navbar";
import { MyIPOs } from "./components/MyIPOs";

type AuthView = "login" | "signup";
type AppView = "dashboard" | "my-ipos";

export default function App() {
  const [authView, setAuthView] = useState<AuthView>("login");
  const [currentUser, setCurrentUser] = useState<any | null>(null);
  const [appView, setAppView] = useState<AppView>("dashboard");
  const [panCards, setPanCards] = useState<any[]>([]);
  const [applications, setApplications] = useState<any[]>([]);
  const [ipos, setIpos] = useState<any[]>([]);

  // Restore Supabase session when page loads
  useEffect(() => {
    // Always load IPOs on mount
    loadIPOs();

    if (!SUPABASE_AVAILABLE) {
      return;
    }

    supabase.auth.getSession().then(({ data }) => {
      if (data?.session?.user) {
        setCurrentUser(data.session.user);
        loadData(data.session.user.id);
        loadIPOs();
      }
    });

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        if (session?.user) {
          setCurrentUser(session.user);
          loadData(session.user.id);
          loadIPOs();
        } else {
          setCurrentUser(null);
          setPanCards([]);
          setApplications([]);
          setIpos([]);
        }
      }
    );

    return () => listener?.subscription?.unsubscribe?.();
  }, []);

  // Load PAN + IPO Applications
  async function loadData(userId: string) {
    if (!SUPABASE_AVAILABLE) return;

    const { data: pans } = await supabase
      .from("pan_cards")
      .select("*")
      .eq("user_id", userId);
    setPanCards(pans || []);

    const { data: apps } = await supabase
      .from("ipo_applications")
      .select("*, ipos(name, symbol)")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    const mapped = (apps || []).map((rec: any) => ({
      id: rec.id,
      userId: rec.user_id,
      panNumber: rec.pan_number,
      dmatAccount: rec.dmat_account,
      ipoName: rec.ipo_name ?? rec.ipos?.name ?? "",
      lot_size: rec.applied_lots ?? rec.lot_size,
      price: rec.price,
      upiId: rec.upi_id,
      createdAt: rec.created_at,
      status: rec.status,
      sme: rec.sme ?? false,
      registrar: rec.registrar ?? null,
    }));

    setApplications(mapped);
  }

  // Load IPO list (with mock data for testing)
  async function loadIPOs() {
    try {
      // Mock IPO data for testing
      const mockIPOs = [
        {
          id: "1",
          name: "Anvi Organics Limited",
          symbol: "ANVI",
          price: 285,
          open_price: 285,
          high_price: 290,
          low_price: 280,
          gmp: 45,
          sme: false,
          sector: "Chemicals",
          open_date: "2025-12-02",
          close_date: "2025-12-06",
          allotment_date: "2025-12-10",
          listing_date: "2025-12-13",
          subscription_retail: 8.5,
          subscription_hni: 12.3,
          subscription_institutional: 15.2,
          issue_size: "₹50 Cr",
          lot_size: 52,
          ipo_status: "Open"
        },
        {
          id: "2",
          name: "Exicom Tele Systems Limited",
          symbol: "EXICOM",
          price: 187,
          open_price: 187,
          high_price: 195,
          low_price: 180,
          gmp: 28,
          sme: false,
          sector: "Telecom",
          open_date: "2025-12-03",
          close_date: "2025-12-07",
          allotment_date: "2025-12-11",
          listing_date: "2025-12-14",
          subscription_retail: 6.8,
          subscription_hni: 9.1,
          subscription_institutional: 12.5,
          issue_size: "₹35 Cr",
          lot_size: 80,
          ipo_status: "Open"
        },
        {
          id: "3",
          name: "Medtech Innovation IPO",
          symbol: "MEDTECH",
          price: 420,
          open_price: 420,
          high_price: 435,
          low_price: 410,
          gmp: 65,
          sme: false,
          sector: "Healthcare",
          open_date: "2025-12-01",
          close_date: "2025-12-05",
          allotment_date: "2025-12-09",
          listing_date: "2025-12-12",
          subscription_retail: 18.5,
          subscription_hni: 25.3,
          subscription_institutional: 32.1,
          issue_size: "₹100 Cr",
          lot_size: 35,
          ipo_status: "Open"
        },
        {
          id: "4",
          name: "SME Startup India",
          symbol: "SMEINDIA",
          price: 125,
          open_price: 125,
          high_price: 130,
          low_price: 120,
          gmp: 15,
          sme: true,
          sector: "IT Services",
          open_date: "2025-12-04",
          close_date: "2025-12-08",
          allotment_date: "2025-12-12",
          listing_date: "2025-12-15",
          subscription_retail: 5.2,
          subscription_hni: 7.8,
          subscription_institutional: 10.5,
          issue_size: "₹10 Cr",
          lot_size: 120,
          ipo_status: "Open"
        },
        {
          id: "5",
          name: "Upcoming Logistic IPO",
          symbol: "LOGISTICS",
          price: 350,
          open_price: 350,
          high_price: null,
          low_price: null,
          gmp: null,
          sme: false,
          sector: "Logistics",
          open_date: "2025-12-10",
          close_date: "2025-12-14",
          allotment_date: "2025-12-18",
          listing_date: "2025-12-21",
          subscription_retail: 0,
          subscription_hni: 0,
          subscription_institutional: 0,
          issue_size: "₹75 Cr",
          lot_size: 42,
          ipo_status: "Upcoming"
        }
      ];

      setIpos(mockIPOs);
    } catch (error) {
      console.error('Error loading IPOs:', error);
      // Still show mock data even on error
      const mockIPOs = [
        {
          id: "1",
          name: "Anvi Organics Limited",
          symbol: "ANVI",
          price: 285,
          open_price: 285,
          gmp: 45,
          sme: false,
          sector: "Chemicals",
          open_date: "2025-12-02",
          close_date: "2025-12-06",
          allotment_date: "2025-12-10",
          listing_date: "2025-12-13",
          subscription_retail: 8.5,
          subscription_hni: 12.3,
          issue_size: "₹50 Cr",
          lot_size: 52
        }
      ];
      setIpos(mockIPOs);
    }
  }

  async function handleLogout() {
    if (SUPABASE_AVAILABLE) {
      await supabase.auth.signOut();
    }
    setCurrentUser(null);
    setPanCards([]);
    setApplications([]);
  }

  // Show login/signup screen if not authenticated
  if (!currentUser) {
    return (
      <>
        {authView === "login" ? (
          <Login
            onLogin={(user) => setCurrentUser(user)}
            onSwitchToSignup={() => setAuthView("signup")}
          />
        ) : (
          <Signup 
            onSignup={(user) => setCurrentUser(user)}
            onSwitchToLogin={() => setAuthView("login")} 
          />
        )}
        <Toaster />
      </>
    );
  }

  // Main App Screen
  return (
    <div className="min-h-screen bg-background">
      <Navbar
        onLogout={handleLogout}
        currentView={appView}
        onViewChange={setAppView}
      />

      {appView === "dashboard" ? (
        <Dashboard
          ipos={ipos}
          panCards={panCards}
          applications={applications}
          userId={currentUser.id}
          refreshIPOs={loadIPOs}
        />
      ) : (
        <MyIPOs applications={applications} />
      )}

      <Toaster />
    </div>
  );
}
