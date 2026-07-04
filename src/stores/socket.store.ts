
import { create } from 'zustand';
import { io, Socket } from 'socket.io-client';

interface SocketState {
  socket: Socket | null;
  onlineUsers: Set<string>;
  totalUnread: number;
  friendsCount: number;
  pendingRequestsCount: number;
  connect: (token: string) => void;
  disconnect: () => void;
  setTotalUnread: (n: number) => void;
  incrementUnread: () => void;
  setFriendsCount: (n: number) => void;
  setPendingRequestsCount: (n: number) => void;
}

export const useSocketStore = create<SocketState>((set, get) => ({
  socket: null,
  onlineUsers: new Set(),
  totalUnread: 0,
  friendsCount: 0,
  pendingRequestsCount: 0,

  connect: (token: string) => {
    const existing = get().socket;
    if (existing?.connected) return;

    const s = io(import.meta.env.VITE_SOCKET_URL || 'http://localhost:3000', {
      auth: { token },
      transports: ['websocket'],
    });

    s.on('connect', () => console.log('Global socket connected'));

    s.on('online_users', (userIds: string[]) => {
      set({ onlineUsers: new Set(userIds) });
    });

    s.on('user_online', ({ userId }: { userId: string }) => {
      set((state) => ({ onlineUsers: new Set([...state.onlineUsers, userId]) }));
    });

    s.on('friend_request_received', (data: { requesterId: string; requesterName: string; requesterAvatar: string | null }) => {
      set((state) => ({ pendingRequestsCount: state.pendingRequestsCount + 1 }));

      if ('Notification' in window && Notification.permission === 'granted') {
        new Notification('👋 New friend request', {
          body: data.requesterName + ' wants to be your friend',
          icon: data.requesterAvatar
            ? (data.requesterAvatar.startsWith('/uploads') ? (import.meta.env.VITE_SOCKET_URL || 'http://localhost:3000') + data.requesterAvatar : data.requesterAvatar)
            : undefined,
        });
      }
    });

    set({ socket: s });
  },

  disconnect: () => {
    get().socket?.disconnect();
    set({ socket: null, onlineUsers: new Set(), totalUnread: 0 });
  },

  setTotalUnread: (n: number) => set({ totalUnread: n }),
  incrementUnread: () => set((state) => ({ totalUnread: state.totalUnread + 1 })),
  setFriendsCount: (n: number) => set({ friendsCount: n }),
  setPendingRequestsCount: (n: number) => set({ pendingRequestsCount: n }),
}));