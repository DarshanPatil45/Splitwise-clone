import { Bell, Plus, Search, User, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useAuth } from '@/hooks/useAuth';
import { useNavigate } from 'react-router-dom';

interface HeaderProps {
  onAddExpense: () => void;
  onSearchOpen?: () => void;
}

export function Header({ onAddExpense, onSearchOpen }: HeaderProps) {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    navigate('/auth');
  };

  return (
    <header className="sticky top-0 z-50 bg-card/95 border-b border-border/50 backdrop-blur-md shadow-sm">
      <div className="container flex items-center justify-between h-16 px-4">
        <div
          className="flex items-center gap-3 group cursor-pointer"
          onClick={() => navigate('/')}
        >
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center smooth-transition group-hover:shadow-lg group-hover:scale-105">
            <span className="text-primary-foreground font-bold text-lg">S</span>
          </div>
          <span className="text-2xl font-bold bg-gradient-to-r from-primary to-success bg-clip-text text-transparent hidden sm:block">
            Splitwise
          </span>
        </div>

        <div className="hidden md:flex flex-1 max-w-md mx-8">
          <button
            onClick={onSearchOpen}
            className="relative w-full text-left"
          >
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              readOnly
              placeholder="Search... (⌘K)"
              className="pl-10 bg-secondary/80 border-0 cursor-pointer hover:bg-secondary smooth-transition"
              onClick={onSearchOpen}
            />
          </button>
        </div>

        <div className="flex items-center gap-2">
          <Button
            onClick={onAddExpense}
            className="bg-gradient-to-r from-primary to-primary/90 hover:shadow-md smooth-transition"
          >
            <Plus className="h-4 w-4 mr-2" />
            <span className="hidden sm:inline font-semibold">Add Expense</span>
            <span className="sm:hidden font-semibold">Add</span>
          </Button>

          <Button
            variant="ghost"
            size="icon"
            className="md:hidden smooth-transition hover:bg-primary/10"
            onClick={onSearchOpen}
          >
            <Search className="h-5 w-5" />
          </Button>

          <Button variant="ghost" size="icon" className="relative smooth-transition hover:bg-primary/10">
            <Bell className="h-5 w-5" />
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="rounded-full smooth-transition hover:bg-primary/10">
                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center">
                  <User className="h-5 w-5 text-primary" />
                </div>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <div className="px-2 py-2 text-sm font-semibold truncate border-b border-border/50">
                {user?.email}
              </div>
              <DropdownMenuItem onClick={() => navigate('/profile')}>Profile</DropdownMenuItem>
              <DropdownMenuItem onClick={() => navigate('/settings')}>Settings</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleSignOut} className="text-destructive">
                <LogOut className="h-4 w-4 mr-2" />
                Logout
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}
