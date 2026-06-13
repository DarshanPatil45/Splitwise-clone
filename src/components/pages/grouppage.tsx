import { Users, Plus, Calendar, DollarSign } from 'lucide-react';
import { Group } from '@/types/expense';
import { Button } from '@/components/ui/button';
import { format } from 'date-fns';
import { formatCurrency } from '@/lib/format';

interface GroupsPageProps {
  groups: Group[];
  onAddGroup: () => void;
  onGroupClick?: (groupId: string) => void;
}

export function GroupsPage({ groups, onAddGroup, onGroupClick }: GroupsPageProps) {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-foreground">Groups</h1>
          <p className="text-muted-foreground mt-1">Manage your expense groups</p>
        </div>
        <Button onClick={onAddGroup}>
          <Plus className="h-4 w-4 mr-2" />
          Create Group
        </Button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="expense-card hover-lift">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
              <Users className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">{groups.length}</p>
              <p className="text-sm text-muted-foreground">Total Groups</p>
            </div>
          </div>
        </div>
        <div className="expense-card hover-lift">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-success/10 flex items-center justify-center">
              <DollarSign className="h-5 w-5 text-success" />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">
                {groups.reduce((sum, g) => sum + g.members.length, 0)}
              </p>
              <p className="text-sm text-muted-foreground">Total Members</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {groups.map((group, index) => (
          <div
            key={group.id}
            onClick={() => onGroupClick?.(group.id)}
            className="expense-card cursor-pointer hover-lift group animate-slide-up"
            style={{ animationDelay: `${index * 50}ms` }}
          >
            <div className="flex items-start gap-4">
              <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center text-primary-foreground text-2xl font-bold">
                {group.name.charAt(0)}
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-lg text-foreground truncate group-hover:text-primary smooth-transition">
                  {group.name}
                </h3>
                <div className="flex items-center gap-2 mt-1 text-sm text-muted-foreground">
                  <Users className="h-4 w-4" />
                  <span>{group.members.length} members</span>
                </div>
                <div className="flex items-center gap-2 mt-1 text-sm text-muted-foreground">
                  <Calendar className="h-4 w-4" />
                  <span>Created {format(group.createdAt, 'MMM d, yyyy')}</span>
                </div>
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-border flex items-center justify-between">
              <div className="flex -space-x-2">
                {group.members.slice(0, 4).map((member) => (
                  <div
                    key={member.id}
                    className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center border-2 border-card text-xs font-medium text-foreground"
                    title={member.name}
                  >
                    {member.name.split(' ').map((n) => n[0]).join('')}
                  </div>
                ))}
                {group.members.length > 4 && (
                  <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center border-2 border-card text-xs font-medium text-muted-foreground">
                    +{group.members.length - 4}
                  </div>
                )}
              </div>
              <Button variant="ghost" size="sm" className="text-primary">
                View Details
              </Button>
            </div>
          </div>
        ))}
      </div>

      {groups.length === 0 && (
        <div className="text-center py-16 expense-card">
          <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
            <Users className="h-8 w-8 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-semibold text-foreground mb-2">No groups yet</h3>
          <p className="text-muted-foreground mb-4">Create your first group to start splitting expenses</p>
          <Button onClick={onAddGroup}>
            <Plus className="h-4 w-4 mr-2" />
            Create Group
          </Button>
        </div>
      )}
    </div>
  );
}
