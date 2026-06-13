import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from '@/components/ui/commond';
import { useGroups } from '@/hooks/useAppData';
import { mapApiGroup } from '@/lib/expenseMapper';
import { Home, Users, UserCircle, Receipt, Activity, Plus, Settings } from 'lucide-react';

interface CommandPaletteProps {
  onAddExpense: () => void;
}

export function CommandPalette({ onAddExpense }: CommandPaletteProps) {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const { data: groups = [] } = useGroups();

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    document.addEventListener('keydown', down);
    return () => document.removeEventListener('keydown', down);
  }, []);

  const run = (fn: () => void) => {
    setOpen(false);
    fn();
  };

  return (
    <CommandDialog open={open} onOpenChange={setOpen}>
      <CommandInput placeholder="Search groups, pages, actions..." />
      <CommandList>
        <CommandEmpty>No results found.</CommandEmpty>
        <CommandGroup heading="Quick Actions">
          <CommandItem onSelect={() => run(onAddExpense)}>
            <Plus className="mr-2 h-4 w-4" />
            Add Expense
          </CommandItem>
        </CommandGroup>
        <CommandSeparator />
        <CommandGroup heading="Navigation">
          <CommandItem onSelect={() => run(() => navigate('/'))}>
            <Home className="mr-2 h-4 w-4" />
            Dashboard
          </CommandItem>
          <CommandItem onSelect={() => run(() => navigate('/groups'))}>
            <Users className="mr-2 h-4 w-4" />
            Groups
          </CommandItem>
          <CommandItem onSelect={() => run(() => navigate('/friends'))}>
            <UserCircle className="mr-2 h-4 w-4" />
            Friends
          </CommandItem>
          <CommandItem onSelect={() => run(() => navigate('/activity'))}>
            <Activity className="mr-2 h-4 w-4" />
            Activity
          </CommandItem>
          <CommandItem onSelect={() => run(() => navigate('/settings'))}>
            <Settings className="mr-2 h-4 w-4" />
            Settings
          </CommandItem>
        </CommandGroup>
        {groups.length > 0 && (
          <>
            <CommandSeparator />
            <CommandGroup heading="Groups">
              {groups.map((g: any) => {
                const group = mapApiGroup(g);
                return (
                  <CommandItem
                    key={group.id}
                    onSelect={() => run(() => navigate(`/groups/${group.id}`))}
                  >
                    <Users className="mr-2 h-4 w-4" />
                    {group.name}
                  </CommandItem>
                );
              })}
            </CommandGroup>
          </>
        )}
      </CommandList>
    </CommandDialog>
  );
}
