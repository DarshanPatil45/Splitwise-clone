import { FriendsList } from '@/components/friends/FriendsList';

const Friends = () => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl lg:text-3xl font-bold text-foreground">Friends</h1>
        <p className="text-muted-foreground mt-1">Manage friends and settle up balances</p>
      </div>
      <FriendsList />
    </div>
  );
};

export default Friends;
