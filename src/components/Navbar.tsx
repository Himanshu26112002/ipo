import { LayoutDashboard, FileText, LogOut, Sun, Moon, TrendingUp } from 'lucide-react';
import { Button } from './ui/button';

interface NavbarProps {
  onLogout: () => void;
  currentView: 'dashboard' | 'my-ipos';
  onViewChange: (view: 'dashboard' | 'my-ipos') => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  userEmail?: string;
}

export function Navbar({
  onLogout,
  currentView,
  onViewChange,
  theme,
  onToggleTheme,
  userEmail,
}: NavbarProps) {
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 border-b border-border bg-card/95 backdrop-blur-md">
      <div className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-4">
          {/* Brand */}
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
              <TrendingUp className="h-5 w-5" />
            </div>
            <div className="truncate">
              <div className="flex items-center gap-2">
                <span className="font-semibold tracking-tight text-foreground">IPO Terminal</span>
                <span className="hidden sm:inline-flex items-center rounded-md bg-accent px-2 py-0.5 text-[11px] font-medium text-accent-foreground">
                  NSE / BSE
                </span>
              </div>
              <p className="truncate text-xs text-muted-foreground">
                {userEmail || 'Primary Market & ASBA Desk'}
              </p>
            </div>
          </div>

          {/* Center Navigation */}
          <div className="hidden md:flex items-center gap-1.5 rounded-xl border border-border bg-muted/60 p-1">
            <Button
              variant={currentView === 'dashboard' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => onViewChange('dashboard')}
              className="gap-2 rounded-lg"
            >
              <LayoutDashboard className="h-4 w-4" />
              Market & Apply
            </Button>
            <Button
              variant={currentView === 'my-ipos' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => onViewChange('my-ipos')}
              className="gap-2 rounded-lg"
            >
              <FileText className="h-4 w-4" />
              My Applications
            </Button>
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-2 shrink-0">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onToggleTheme}
              aria-label="Toggle theme"
              className="gap-2 rounded-lg"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              <span className="hidden sm:inline">{theme === 'dark' ? 'Light' : 'Dark'}</span>
            </Button>

            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={onLogout}
              className="gap-2 rounded-lg text-destructive hover:bg-destructive/10 hover:text-destructive"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">Logout</span>
            </Button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation */}
      <div className="flex md:hidden border-t border-border bg-card">
        <button
          type="button"
          onClick={() => onViewChange('dashboard')}
          className={`flex-1 py-2.5 text-sm font-medium flex items-center justify-center gap-2 transition ${
            currentView === 'dashboard'
              ? 'bg-primary text-primary-foreground'
              : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          <LayoutDashboard className="h-4 w-4" />
          <span>Market & Apply</span>
        </button>
        <button
          type="button"
          onClick={() => onViewChange('my-ipos')}
          className={`flex-1 py-2.5 text-sm font-medium flex items-center justify-center gap-2 transition ${
            currentView === 'my-ipos'
              ? 'bg-primary text-primary-foreground'
              : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          <FileText className="h-4 w-4" />
          <span>My Applications</span>
        </button>
      </div>
    </nav>
  );
}