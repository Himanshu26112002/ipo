import { LayoutDashboard, FileText, LogOut } from 'lucide-react';
import { Button } from './ui/button';

interface NavbarProps {
  onLogout: () => void;
  currentView: 'dashboard' | 'my-ipos';
  onViewChange: (view: 'dashboard' | 'my-ipos') => void;
}

export function Navbar({ onLogout, currentView, onViewChange }: NavbarProps) {
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white border-b border-border">
      <div className="max-w-[1800px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-600 to-cyan-600 flex items-center justify-center">
              <span className="text-white">📈</span>
            </div>
            <div>
              <h1 className="text-primary">IPO Platform</h1>
              <p className="text-muted-foreground text-xs">Unified Tracking & Application</p>
            </div>
          </div>

          {/* Navigation */}
          <div className="hidden md:flex items-center gap-2">
            <Button
              variant={currentView === 'dashboard' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => onViewChange('dashboard')}
              className="gap-2"
            >
              <LayoutDashboard className="w-4 h-4" />
              Dashboard
            </Button>
            <Button
              variant={currentView === 'my-ipos' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => onViewChange('my-ipos')}
              className="gap-2"
            >
              <FileText className="w-4 h-4" />
              My IPOs
            </Button>
          </div>

          {/* Logout */}
          <Button
            variant="ghost"
            size="sm"
            onClick={onLogout}
            className="gap-2 text-destructive hover:text-destructive"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">Logout</span>
          </Button>
        </div>
      </div>

      {/* Mobile Navigation */}
      <div className="md:hidden border-t border-border">
        <div className="flex">
          <button
            onClick={() => onViewChange('dashboard')}
            className={`flex-1 py-3 flex items-center justify-center gap-2 ${
              currentView === 'dashboard'
                ? 'bg-primary text-primary-foreground'
                : 'text-muted-foreground'
            }`}
          >
            <LayoutDashboard className="w-4 h-4" />
            <span>Dashboard</span>
          </button>
          <button
            onClick={() => onViewChange('my-ipos')}
            className={`flex-1 py-3 flex items-center justify-center gap-2 ${
              currentView === 'my-ipos'
                ? 'bg-primary text-primary-foreground'
                : 'text-muted-foreground'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>My IPOs</span>
          </button>
        </div>
      </div>
    </nav>
  );
}
