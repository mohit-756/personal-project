import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { GlassPanel } from '@/src/components/GlassPanel';
import { api, FriendData, FriendFeedEntry, FriendRequest } from '@/src/api/client';
import { format, parseISO } from 'date-fns';
import { Users, UserPlus, Droplets, Check, X, Bell, Trash2 } from 'lucide-react';

export function FriendsView() {
  const [friends, setFriends] = useState<FriendData[]>([]);
  const [feed, setFeed] = useState<FriendFeedEntry[]>([]);
  const [requests, setRequests] = useState<FriendRequest[]>([]);
  const [addUsername, setAddUsername] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [tab, setTab] = useState<'feed' | 'friends' | 'requests'>('feed');

  const load = async () => {
    try {
      const [f, fd, r] = await Promise.all([api.getFriends(), api.getFeed(), api.getRequests()]);
      setFriends(f);
      setFeed(fd);
      setRequests(r);
    } catch { /* ignore */ }
  };

  useEffect(() => { load(); }, []);

  const handleAdd = async () => {
    setError('');
    setSuccess('');
    if (!addUsername.trim()) return;
    try {
      await api.sendRequest(addUsername.trim());
      setSuccess(`Friend request sent to ${addUsername}!`);
      setAddUsername('');
      await load();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to send request');
    }
  };

  const handleAccept = async (id: string) => {
    await api.acceptRequest(id);
    await load();
  };

  const handleRemove = async (id: string) => {
    if (!confirm('Remove this friend?')) return;
    await api.removeFriend(id);
    await load();
  };

  return (
    <div className="flex-1 w-full max-w-7xl mx-auto space-y-8 pb-20">
      <header>
        <motion.h2 initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="font-display text-4xl text-on-surface mb-2">
          Friends
        </motion.h2>
        <p className="text-on-surface-variant text-lg">Connect with friends and see their cycle activity.</p>
      </header>

      <GlassPanel className="p-6">
        <div className="flex gap-4">
          <input
            className="flex-1 py-3 px-5 rounded-xl bg-surface-container-low border-none soft-inset focus:ring-2 focus:ring-primary/20 text-on-surface outline-hidden"
            placeholder="Enter friend's username..."
            value={addUsername}
            onChange={e => setAddUsername(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleAdd()}
          />
          <button onClick={handleAdd} className="px-8 py-3 bg-primary text-white rounded-full font-bold hover:brightness-110 transition-all cursor-pointer flex items-center gap-2">
            <UserPlus size={20} /> Add Friend
          </button>
        </div>
        {error && <p className="mt-3 text-error text-sm font-semibold">{error}</p>}
        {success && <p className="mt-3 text-tertiary text-sm font-semibold">{success}</p>}
      </GlassPanel>

      <div className="flex gap-4 mb-4">
        {(['feed', 'friends', 'requests'] as const).map(t => (
          <button key={t} onClick={() => setTab(t)} className={`px-6 py-2 rounded-full font-bold transition-all cursor-pointer capitalize ${tab === t ? 'bg-primary text-white' : 'text-on-surface-variant hover:bg-surface-container'}`}>
            {t}{t === 'requests' && requests.length > 0 ? ` (${requests.length})` : ''}
          </button>
        ))}
      </div>

      {tab === 'feed' && (
        <div className="space-y-4">
          {feed.length === 0 ? (
            <GlassPanel className="p-12 text-center">
              <Bell className="mx-auto text-primary/30 mb-4" size={48} />
              <p className="text-on-surface-variant text-lg">No friend activity yet.</p>
              <p className="text-on-surface-variant/60 mt-1">Add friends to see their cycle updates here.</p>
            </GlassPanel>
          ) : feed.map(entry => (
            <motion.div key={entry.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
              <GlassPanel className="flex items-center gap-4 p-6">
                <div className="w-10 h-10 rounded-full bg-secondary-container flex items-center justify-center text-secondary font-bold">
                  {entry.user?.username?.charAt(0).toUpperCase() || '?'}
                </div>
                <div className="flex-1">
                  <p className="font-bold text-on-surface">
                    <span className="text-secondary">{entry.user?.username}</span> logged a period
                  </p>
                  <p className="text-sm text-on-surface-variant">{format(parseISO(entry.startDate), 'MMM d, yyyy')} — {entry.flow} flow</p>
                </div>
                <span className="text-xs text-on-surface-variant/60">{format(parseISO(entry.createdAt), 'MMM d')}</span>
              </GlassPanel>
            </motion.div>
          ))}
        </div>
      )}

      {tab === 'friends' && (
        <div className="space-y-4">
          {friends.length === 0 ? (
            <GlassPanel className="p-12 text-center">
              <Users className="mx-auto text-primary/30 mb-4" size={48} />
              <p className="text-on-surface-variant text-lg">No friends yet.</p>
              <p className="text-on-surface-variant/60 mt-1">Use the search above to find and add friends.</p>
            </GlassPanel>
          ) : friends.map(f => (
            <GlassPanel key={f.id} className="flex items-center justify-between p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-primary-fixed flex items-center justify-center text-primary font-bold text-lg">
                  {f.username.charAt(0).toUpperCase()}
                </div>
                <div>
                  <p className="font-bold text-on-surface">{f.username}</p>
                  <p className="text-sm text-on-surface-variant">{f.email}</p>
                </div>
              </div>
              <button 
                onClick={() => handleRemove(f.id)} 
                className="p-2 hover:bg-error/10 rounded-full text-on-surface-variant hover:text-error transition-colors cursor-pointer"
                title="Remove friend"
              >
                <Trash2 size={18} />
              </button>
            </GlassPanel>
          ))}
        </div>
      )}

      {tab === 'requests' && (
        <div className="space-y-4">
          {requests.length === 0 ? (
            <GlassPanel className="p-12 text-center">
              <UserPlus className="mx-auto text-primary/30 mb-4" size={48} />
              <p className="text-on-surface-variant text-lg">No pending requests.</p>
            </GlassPanel>
          ) : requests.map(r => (
            <GlassPanel key={r.id} className="flex items-center justify-between p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-secondary-container flex items-center justify-center text-secondary font-bold text-lg">
                  {r.requester?.username?.charAt(0).toUpperCase() || '?'}
                </div>
                <div>
                  <p className="font-bold text-on-surface">{r.requester?.username || 'Unknown'}</p>
                  <p className="text-sm text-on-surface-variant">Wants to connect</p>
                </div>
              </div>
              <button onClick={() => handleAccept(r.id)} className="px-6 py-2 bg-primary text-white rounded-full font-bold text-sm hover:brightness-110 transition-all cursor-pointer flex items-center gap-2">
                <Check size={16} /> Accept
              </button>
            </GlassPanel>
          ))}
        </div>
      )}
    </div>
  );
}
