import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { GroupsPage } from '@/components/pages/grouppage';
import { groupService } from '@/services/api/groups';
import { useGroups, queryKeys } from '@/hooks/useAppData';
import { mapApiGroup } from '@/lib/expenseMapper';
import { useToast } from '@/hooks/use-toast';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { PageSkeleton } from '@/components/dashboard/DashboardSkeleton';

const Groups = () => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data: groups = [], isLoading } = useGroups();
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [formData, setFormData] = useState({ name: '', description: '' });
  const [creating, setCreating] = useState(false);

  const mappedGroups = groups.map(mapApiGroup);

  const handleAddGroup = async () => {
    if (!formData.name.trim()) {
      toast({ title: 'Error', description: 'Please enter a group name', variant: 'destructive' });
      return;
    }

    try {
      setCreating(true);
      const group = await groupService.createGroup({
        name: formData.name,
        description: formData.description,
      });

      toast({ title: 'Success', description: 'Group created successfully!' });
      setFormData({ name: '', description: '' });
      setShowAddDialog(false);
      queryClient.invalidateQueries({ queryKey: queryKeys.groups });
      navigate(`/groups/${group.id}`);
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to create group',
        variant: 'destructive',
      });
    } finally {
      setCreating(false);
    }
  };

  if (isLoading) return <PageSkeleton />;

  return (
    <>
      <GroupsPage
        groups={mappedGroups}
        onAddGroup={() => setShowAddDialog(true)}
        onGroupClick={(id) => navigate(`/groups/${id}`)}
      />

      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create New Group</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="name">Group Name *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g., Trip to Goa"
              />
            </div>
            <div>
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Optional description"
                rows={3}
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setShowAddDialog(false)}>
                Cancel
              </Button>
              <Button onClick={handleAddGroup} disabled={creating}>
                {creating ? 'Creating...' : 'Create Group'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default Groups;
