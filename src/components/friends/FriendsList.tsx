import { useEffect, useState } from 'react';
import { friendService } from '@/services/api/friends';
import { balanceService, Balance } from '@/services/api/balances';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avtar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { UserPlus, Trash2, DollarSign } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { SettleUpDialog } from '@/components/settlements/SettleUpDialog';

interface FriendWithBalance {
  id: string;
  full_name: string;
  avatar_url: string;
  balance?: number;
}

export function FriendsList() {
  const [friends, setFriends] = useState<FriendWithBalance[]>([]);
  const [peopleWithExpenses, setPeopleWithExpenses] = useState<FriendWithBalance[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [selectedFriend, setSelectedFriend] = useState<FriendWithBalance | null>(null);
  const [settleUpOpen, setSettleUpOpen] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [friendsData, peopleData, balances] = await Promise.all([
        friendService.getMyFriends(),
        friendService.getPeopleWithExpenses(),
        balanceService.getFriendBalances(),
      ]);

      const balanceMap = new Map(balances.map(b => [b.userId, b.amount]));

      const friendsWithBalance = friendsData.map((f: any) => ({
        id: f.friend_profile.id,
        full_name: f.friend_profile.full_name,
        avatar_url: f.friend_profile.avatar_url,
        balance: balanceMap.get(f.friend_profile.id) || 0,
      }));

      const peopleWithBalance = peopleData.map((p: any) => ({
        id: p.id,
        full_name: p.full_name,
        avatar_url: p.avatar_url,
        balance: balanceMap.get(p.id) || 0,
      }));

      setFriends(friendsWithBalance);
      setPeopleWithExpenses(peopleWithBalance);
    } catch (error) {
      console.error('Error loading friends:', error);
      toast({
        title: 'Error',
        description: 'Failed to load friends',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (query: string) => {
    setSearchQuery(query);
    if (query.length < 2) {
      setSearchResults([]);
      return;
    }

    try {
      const results = await friendService.searchProfiles(query);
      setSearchResults(results);
    } catch (error) {
      console.error('Error searching:', error);
    }
  };

  const handleAddFriend = async (friendId: string) => {
    try {
      await friendService.sendFriendRequest(friendId);
      toast({
        title: 'Success',
        description: 'Friend request sent',
      });
      setSearchQuery('');
      setSearchResults([]);
    } catch (error) {
      console.error('Error adding friend:', error);
      toast({
        title: 'Error',
        description: 'Failed to send friend request',
        variant: 'destructive',
      });
    }
  };

  const handleRemoveFriend = async (friendId: string) => {
    try {
      await friendService.removeFriend(friendId);
      toast({
        title: 'Success',
        description: 'Friend removed',
      });
      loadData();
    } catch (error) {
      console.error('Error removing friend:', error);
      toast({
        title: 'Error',
        description: 'Failed to remove friend',
        variant: 'destructive',
      });
    }
  };

  const formatBalance = (amount: number) => {
    const abs = Math.abs(amount);
    if (amount > 0) {
      return <span className="text-green-600">owes you ₹{abs.toFixed(2)}</span>;
    } else if (amount < 0) {
      return <span className="text-red-600">you owe ₹{abs.toFixed(2)}</span>;
    }
    return <span className="text-gray-500">settled up</span>;
  };

  if (loading) {
    return <div className="flex justify-center p-8">Loading...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Add Friend Section */}
      <Card>
        <CardHeader>
          <CardTitle>Add Friend</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <Input
              placeholder="Search by name..."
              value={searchQuery}
              onChange={(e) => handleSearch(e.target.value)}
            />
            {searchResults.length > 0 && (
              <div className="space-y-2">
                {searchResults.map((result) => (
                  <div
                    key={result.id}
                    className="flex items-center justify-between p-2 border rounded"
                  >
                    <div className="flex items-center gap-2">
                      <Avatar>
                        <AvatarImage src={result.avatar_url} />
                        <AvatarFallback>
                          {result.full_name?.[0] || 'U'}
                        </AvatarFallback>
                      </Avatar>
                      <span>{result.full_name || 'Unknown'}</span>
                    </div>
                    <Button
                      size="sm"
                      onClick={() => handleAddFriend(result.id)}
                    >
                      <UserPlus className="h-4 w-4 mr-1" />
                      Add
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Friends List */}
      {friends.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Your Friends</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {friends.map((friend) => (
                <div
                  key={friend.id}
                  className="flex items-center justify-between p-3 border rounded hover:bg-gray-50"
                >
                  <div className="flex items-center gap-3">
                    <Avatar>
                      <AvatarImage src={friend.avatar_url} />
                      <AvatarFallback>
                        {friend.full_name?.[0] || 'U'}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-medium">{friend.full_name || 'Unknown'}</p>
                      <p className="text-sm">{formatBalance(friend.balance || 0)}</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    {friend.balance && Math.abs(friend.balance) > 0.01 && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setSelectedFriend(friend);
                          setSettleUpOpen(true);
                        }}
                      >
                        <DollarSign className="h-4 w-4 mr-1" />
                        Settle
                      </Button>
                    )}
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button size="sm" variant="destructive">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Remove Friend</DialogTitle>
                          <DialogDescription>
                            Are you sure you want to remove {friend.full_name} from your friends?
                          </DialogDescription>
                        </DialogHeader>
                        <DialogFooter>
                          <Button
                            variant="destructive"
                            onClick={() => handleRemoveFriend(friend.id)}
                          >
                            Remove
                          </Button>
                        </DialogFooter>
                      </DialogContent>
                    </Dialog>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* People with Expenses (not friends) */}
      {peopleWithExpenses.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>People You Share Expenses With</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {peopleWithExpenses.map((person) => (
                <div
                  key={person.id}
                  className="flex items-center justify-between p-3 border rounded hover:bg-gray-50"
                >
                  <div className="flex items-center gap-3">
                    <Avatar>
                      <AvatarImage src={person.avatar_url} />
                      <AvatarFallback>
                        {person.full_name?.[0] || 'U'}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-medium">{person.full_name || 'Unknown'}</p>
                      <p className="text-sm">{formatBalance(person.balance || 0)}</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    {person.balance && Math.abs(person.balance) > 0.01 && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setSelectedFriend(person);
                          setSettleUpOpen(true);
                        }}
                      >
                        <DollarSign className="h-4 w-4 mr-1" />
                        Settle
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleAddFriend(person.id)}
                    >
                      <UserPlus className="h-4 w-4 mr-1" />
                      Add Friend
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Settle Up Dialog */}
      {selectedFriend && (
        <SettleUpDialog
          open={settleUpOpen}
          onOpenChange={setSettleUpOpen}
          person={selectedFriend}
          balance={selectedFriend.balance || 0}
          onSuccess={() => {
            loadData();
            setSettleUpOpen(false);
          }}
        />
      )}
    </div>
  );
}