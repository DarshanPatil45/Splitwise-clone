import { Group } from '@/types/expense';
import { GroupCard } from './grp.card';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';

interface GroupListProps {
  groups: Group[];
  onGroupClick: (groupId: string) => void;
  onAddGroup: () => void;
}

export function GroupList({ groups, onGroupClick, onAddGroup }: GroupListProps) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-foreground">Your Groups</h3>
        <Button
          variant="outline"
          size="sm"
          onClick={onAddGroup}
          className="text-primary border-primary/30 hover:bg-primary/5"
        >
          <Plus className="h-4 w-4 mr-2" />
          New Group
        </Button>
      </div>
      <div className="grid gap-3">
        {groups.map((group, index) => (
          <div
            key={group.id}
            className="animate-slide-up"
            style={{ animationDelay: `${index * 50}ms` }}
          >
            <GroupCard
              group={group}
              onClick={() => onGroupClick(group.id)}
            />
          </div>
        ))}
      </div>
    </div>
  );
}