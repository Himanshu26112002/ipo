import { useState, useEffect } from "react";
import { Sun, Moon } from "lucide-react";
import { supabase, SUPABASE_AVAILABLE } from "./lib/supabase";
import { mockIPOs, demoPanCards, demoApplications } from "./lib/mockData";
import { IPO, PANCard, IPOApplication } from "./lib/types";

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
  const [theme, setTheme] = useState<"light" | "dark">(
    () => (localStorage.getItem("ipo-theme") as "light" | "dark") || "light"
  );

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    localStorage.setItem("ipo-theme", theme);
  }, [theme]);

  const [currentUser, setCurrentUser] = useState<any | null>(null);
  const [appView, setAppView] = useState<AppView>("dashboard");
  const [panCards, setPanCards] = useState<PANCard[]>([]);
  const [applications, setApplications] = useState<IPOApplication[]>([]);
  const [ipos, setIpos] = useState<IPO[]>(mockIPOs);
  const [iposLoading, setIposLoading] = useState(false);

  useEffect(() => {
    loadIPOs();

    if (!SUPABASE_AVAILABLE) {
      return;
    }

    supabase.auth.getSession().then(({ data }) => {
      if (data?.session?.user) {
        setCurrentUser(data.session.user);
        loadData(data.session.user.id);
      }
    });

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        if (session?.user) {
          setCurrentUser(session.user);
          loadData(session.user.id);
        } else {
          setCurrentUser(null);
          setPanCards([]);
          setApplications([]);
        }
      }
    );

    return () => listener?.subscription?.unsubscribe?.();
  }, []);

  async function loadData(userId: string) {
    if (!SUPABASE_AVAILABLE || userId === "demo-investor") {
      setPanCards(demoPanCards);
      setApplications(demoApplications);
      return;
    }

    const { data: pans } = await supabase
      .from("pan_cards")
      .select("*")
      .eq("user_id", userId);
    setPanCards(pans || []);

    const { data: apps } = await supabase
      .from("ipo_applications")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    const mapped: IPOApplication[] = (apps || []).map((rec: any) => ({
      id: rec.id,
      userId: rec.user_id,
      panNumber: rec.pan_number,
      dmatAccount: rec.dmat_account,
      ipoName: rec.ipo_name ?? "",
      lotSize: rec.applied_lots ?? rec.lotSize ?? 1,
      price: rec.price ?? 0,
      upiId: rec.upi_id ?? "",
      createdAt: rec.created_at,
      status: rec.status ?? "Pending",
      sme: rec.sme ?? false,
      registrar: rec.registrar ?? "Link Intime India Pvt Ltd",
    }));

    setApplications(mapped);
  }

  function loadIPOs() {
    setIposLoading(true);
    setIpos(mockIPOs);
    setTimeout(() => setIposLoading(false), 200);
  }

  function handleDemoLogin() {
    const demoUser = {
      id: "demo-investor",
      email: "raghav.kulkarni@finmail.in",
      user_metadata: { full_name: "Raghavendra Kulkarni" },
    };
    setCurrentUser(demoUser);
    setPanCards(demoPanCards);
    setApplications(demoApplications);
    setAppView("dashboard");
  }

  async function handleLogout() {
    if (SUPABASE_AVAILABLE && currentUser?.id !== "demo-investor") {
      await supabase.auth.signOut();
    }
    setCurrentUser(null);
    setPanCards([]);
    setApplications([]);
    setAppView("dashboard");
  }

  if (!currentUser) {
    return (
      <>
        {authView === "login" ? (
          <Login
            onLogin={(user) => {
              setCurrentUser(user);
              loadData(user.id);
            }}
            onSwitchToSignup={() => setAuthView("signup")}
            onDemoLogin={handleDemoLogin}
          />
        ) : (
          <Signup
            onSignup={(user) => {
              setCurrentUser(user);
              loadData(user.id);
            }}
            onSwitchToLogin={() => setAuthView("login")}
          />
        )}

        <button
          type="button"
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          aria-label="Toggle theme"
          title="Switch theme"
          className="fixed right-5 top-5 z-50 flex h-10 items-center gap-2 rounded-xl border border-border bg-card px-3.5 text-sm font-medium text-foreground shadow-sm transition hover:bg-accent"
        >
          {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          <span>{theme === "dark" ? "Light" : "Dark"}</span>
        </button>
        <Toaster />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar
        onLogout={handleLogout}
        currentView={appView}
        onViewChange={setAppView}
        theme={theme}
        onToggleTheme={() => setTheme(theme === "dark" ? "light" : "dark")}
        userEmail={currentUser.email}
      />

      {appView === "dashboard" ? (
        <Dashboard
          ipos={ipos}
          panCards={panCards}
          applications={applications}
          userId={currentUser.id}
          refreshIPOs={loadIPOs}
          iposLoading={iposLoading}
          onAddApplication={(newApp) =>
            setApplications((prev) => [newApp, ...prev])
          }
          onAddPan={(newPan) =>
            setPanCards((prev) => [newPan, ...prev])
          }
          onDeletePan={(panId) =>
            setPanCards((prev) => prev.filter((p) => p.id !== panId))
          }
        />
      ) : (
        <MyIPOs applications={applications} />
      )}

      <Toaster />
    </div>
  );
}