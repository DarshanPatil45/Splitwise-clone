import { Home, Users, Receipt, Settings, PlusCircle, Activity, UserCircle } from 'lucide-react';
import { NavLink, useNavigate } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Group } from '@/types/expense';

interface SidebarProps {
  groups: Group[];
  onAddGroup: () => void;
}

const navItems = [
  { to: '/', label: 'Dashboard', icon: Home, end: true },
  { to: '/groups', label: 'Groups', icon: Users },
  { to: '/friends', label: 'Friends', icon: UserCircle },
  { to: '/activity', label: 'Activity', icon: Activity },
  { to: '/profile', label: 'Profile', icon: UserCircle },
];

export function Sidebar({ groups, onAddGroup }: SidebarProps) {
  const navigate = useNavigate();

  return (
    <aside className="w-64 bg-card border-r border-border h-[calc(100vh-4rem)] sticky top-16 overflow-y-auto hidden lg:block">
      <nav className="p-4 space-y-6">
        <div className="space-y-1">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                cn(
                  'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium smooth-transition',
                  isActive
                    ? 'bg-primary/10 text-primary shadow-sm'
                    : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
                )
              }
            >
              <item.icon className="h-5 w-5" />
              {item.label}
            </NavLink>
          ))}
        </div>

        <div>
          <div className="flex items-center justify-between mb-2 px-3">
            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Your Groups
            </span>
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6 hover:bg-primary/10 hover:text-primary"
              onClick={onAddGroup}
            >
              <PlusCircle className="h-4 w-4" />
            </Button>
          </div>
          <div className="space-y-1">
            {groups.slice(0, 6).map((group) => (
              <button
                key={group.id}
                onClick={() => navigate(`/groups/${group.id}`)}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-muted-foreground hover:bg-secondary hover:text-foreground smooth-transition"
              >
                <div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center text-xs font-bold text-primary">
                  {group.name.charAt(0)}
                </div>
                <span className="truncate flex-1 text-left">{group.name}</span>
                <span className="text-xs bg-secondary px-1.5 py-0.5 rounded text-muted-foreground">
                  {group.members.length}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="pt-4 border-t border-border">
          <NavLink
            to="/settings"
            className={({ isActive }) =>
              cn(
                'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium smooth-transition',
                isActive
                  ? 'bg-primary/10 text-primary'
                  : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
              )
            }
          >
            <Settings className="h-5 w-5" />
            Settings
          </NavLink>
        </div>
      </nav>
    </aside>
  );
}
