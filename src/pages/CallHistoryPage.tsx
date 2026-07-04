import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import { avatarSrc } from '../utils/avatar';
import { useAuthStore } from '../stores/auth.store';

interface CallRecord {
  id: string;
  content: string;
  createdAt: string;
  senderId: string;
  friendId: string;
  username: string;
  displayName: string;
  avatarUrl: string | null;
}

function Avatar({ url, name }: { url: string | null; name: string }) {
  const src = avatarSrc(url);
  return (
    <div style={{ width: 46, height: 46, borderRadius: '50%', background: 'linear-gradient(135deg, #6366f1, #a855f7)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, flexShrink: 0, overflow: 'hidden' }}>
      {src ? <img src={src} alt={name} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }} /> : '🧑'}
    </div>
  );
}

function isMissed(content: string) {
  return content.startsWith('__CALL_MISSED_');
}
function isVideo(content: string) {
  return content.includes('VIDEO_');
}
function getDuration(content: string) {
  const secs = parseInt(content.replace(/__CALL_COMPLETED_(VIDEO_)?__/, ''), 10) || 0;
  const m = Math.floor(secs / 60);
  const s = secs % 60;
  return m + ':' + s.toString().padStart(2, '0');
}
function formatDateTime(date: string) {
  const d = new Date(date);
  const today = new Date();
  const isToday = d.toDateString() === today.toDateString();
  const time = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  if (isToday) return 'Today, ' + time;
  return d.toLocaleDateString([], { month: 'short', day: 'numeric' }) + ', ' + time;
}

export function CallHistoryPage() {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [calls, setCalls] = useState<CallRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'missed'>('all');

  useEffect(() => { fetchHistory(); }, []);

  async function fetchHistory() {
    setLoading(true);
    try {
      const { data } = await api.get('/chat/calls/history');
      setCalls(data);
    } catch {
      console.error('Failed to load call history');
    } finally {
      setLoading(false);
    }
  }

  const filtered = filter === 'missed' ? calls.filter((c) => isMissed(c.content)) : calls;

  return (
    <div style={{ minHeight: '100vh', background: '#0f0f10', fontFamily: 'Inter, sans-serif' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 24px', borderBottom: '1px solid #27272a', background: '#18181b' }}>
        <div style={{ fontSize: 18, fontWeight: 600, color: '#fafafa' }}>📞 Call History</div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button onClick={() => navigate('/chat')} style={{ padding: '7px 14px', borderRadius: 8, fontSize: 13, fontWeight: 500, fontFamily: 'inherit', cursor: 'pointer', border: '1px solid #27272a', background: 'transparent', color: '#a1a1aa' }}>💬 Chat</button>
          <button onClick={() => navigate('/friends')} style={{ padding: '7px 14px', borderRadius: 8, fontSize: 13, fontWeight: 500, fontFamily: 'inherit', cursor: 'pointer', border: '1px solid #27272a', background: 'transparent', color: '#a1a1aa' }}>👥 Friends</button>
        </div>
      </div>

      <div style={{ maxWidth: 600, margin: '0 auto', padding: '24px 16px' }}>
        <div style={{ display: 'flex', gap: 4, marginBottom: 20, background: '#18181b', borderRadius: 10, padding: 4, border: '1px solid #27272a' }}>
          {(['all', 'missed'] as const).map((f) => (
            <button key={f} onClick={() => setFilter(f)}
              style={{ flex: 1, padding: '8px 0', borderRadius: 8, border: 'none', fontFamily: 'inherit', fontSize: 14, fontWeight: 500, cursor: 'pointer', background: filter === f ? '#6366f1' : 'transparent', color: filter === f ? 'white' : '#71717a', transition: 'all 0.15s' }}>
              {f === 'all' ? 'All calls' : 'Missed'}
            </button>
          ))}
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', color: '#71717a', fontSize: 14, padding: 40 }}>Loading...</div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 60 }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>📞</div>
            <div style={{ fontSize: 16, color: '#71717a' }}>No call history yet</div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {filtered.map((call) => {
              const missed = isMissed(call.content);
              const video = isVideo(call.content);
              const wasOutgoing = call.senderId === user?.id;
              const icon = video ? '📹' : '📞';
              let statusLabel = '';
              let statusColor = '#71717a';

              if (missed) {
                statusLabel = wasOutgoing ? 'Not answered' : 'Missed';
                statusColor = '#ef4444';
              } else {
                statusLabel = (wasOutgoing ? 'Outgoing' : 'Incoming') + ' · ' + getDuration(call.content);
                statusColor = '#71717a';
              }

              return (
                <div key={call.id} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: 14, background: '#18181b', borderRadius: 12, border: '1px solid #27272a' }}>
                  <Avatar url={call.avatarUrl} name={call.displayName || call.username} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 15, fontWeight: 500, color: '#fafafa' }}>{call.displayName || call.username}</div>
                    <div style={{ fontSize: 12, color: statusColor, marginTop: 2, display: 'flex', alignItems: 'center', gap: 5 }}>
                      <span>{wasOutgoing ? '↗' : '↙'}</span>
                      <span>{statusLabel}</span>
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: 18 }}>{icon}</div>
                    <div style={{ fontSize: 11, color: '#52525b', marginTop: 2 }}>{formatDateTime(call.createdAt)}</div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}