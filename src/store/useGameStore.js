import { create } from 'zustand';
import { socket } from '../lib/socket';

const SESSION_KEY = 'undercover_session_v1';
const THEME_KEY = 'undercover_theme_v1';

function loadSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed?.roomCode && parsed?.token) return parsed;
  } catch {
    // ignore
  }
  return null;
}

function saveSession(session) {
  try {
    if (session) localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    else localStorage.removeItem(SESSION_KEY);
  } catch {
    // ignore
  }
}

function getInitialTheme() {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {
    // ignore
  }
  return 'light';
}

function applyTheme(theme) {
  document.documentElement.classList.toggle('dark', theme === 'dark');
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // ignore
  }
}

function emitWithAck(event, payload) {
  return new Promise((resolve, reject) => {
    socket.emit(event, payload, (res) => {
      if (res?.ok) resolve(res.data);
      else reject(new Error(res?.error || 'การเชื่อมต่อขัดข้อง'));
    });
  });
}

const initialTheme = getInitialTheme();
applyTheme(initialTheme);

export const useGameStore = create((set, get) => ({
  connected: socket.connected,
  gameState: null,
  savedSession: loadSession(),
  theme: initialTheme,
  rulesOpen: false,
  error: null,

  clearError: () => set({ error: null }),
  setRulesOpen: (open) => set({ rulesOpen: Boolean(open) }),
  toggleTheme: () => {
    const next = get().theme === 'light' ? 'dark' : 'light';
    applyTheme(next);
    set({ theme: next });
  },

  initSocketListeners: () => {
    socket.off('connect');
    socket.off('disconnect');
    socket.off('room:state');
    socket.off('timer:tick');
    socket.off('room:kicked');

    set({ connected: socket.connected });

    socket.on('connect', () => {
      set({ connected: true });
      const active = get().savedSession;
      if (get().gameState && active) {
        emitWithAck('room:rejoin', { roomCode: active.roomCode, token: active.token }).catch(() => {});
      }
    });

    socket.on('disconnect', () => set({ connected: false }));
    socket.on('room:state', (state) => set({ gameState: state, error: null }));
    socket.on('timer:tick', (timer) => {
      const current = get().gameState;
      if (current) set({ gameState: { ...current, timer } });
    });
    socket.on('room:kicked', (payload) => {
      saveSession(null);
      set({
        gameState: null,
        savedSession: null,
        error: payload?.reason || 'คุณถูกเชิญออกจากห้อง',
      });
    });
  },

  createRoom: async (playerName, avatar) => {
    set({ error: null });
    try {
      const data = await emitWithAck('room:create', { playerName, avatar });
      const session = { roomCode: data.roomCode, token: data.token, playerName };
      saveSession(session);
      set({ savedSession: session });
      return true;
    } catch (err) {
      set({ error: err.message });
      return false;
    }
  },

  joinRoom: async (roomCode, playerName, avatar) => {
    set({ error: null });
    try {
      const data = await emitWithAck('room:join', { roomCode, playerName, avatar });
      const session = { roomCode: data.roomCode, token: data.token, playerName };
      saveSession(session);
      set({ savedSession: session });
      return true;
    } catch (err) {
      set({ error: err.message });
      return false;
    }
  },

  rejoinSavedSession: async () => {
    const saved = get().savedSession;
    if (!saved) return;
    set({ error: null });
    try {
      await emitWithAck('room:rejoin', { roomCode: saved.roomCode, token: saved.token });
    } catch (err) {
      saveSession(null);
      set({ savedSession: null, error: err.message });
    }
  },

  dismissSavedSession: () => {
    saveSession(null);
    set({ savedSession: null });
  },

  leaveRoom: async () => {
    try {
      await emitWithAck('room:leave', {});
    } catch {
      // ignore
    }
    saveSession(null);
    set({ gameState: null, savedSession: null, error: null });
  },

  addBot: async () => {
    try {
      await emitWithAck('bot:add', {});
    } catch (err) {
      set({ error: err.message });
    }
  },

  kickPlayer: async (targetPlayerId) => {
    try {
      await emitWithAck('room:kick', { targetPlayerId });
    } catch (err) {
      set({ error: err.message });
    }
  },

  updateConfig: async (patch) => {
    try {
      await emitWithAck('room:updateConfig', patch);
    } catch (err) {
      set({ error: err.message });
    }
  },

  setCustomWords: async (civilianWord, undercoverWord) => {
    try {
      await emitWithAck('room:setCustomWords', { civilianWord, undercoverWord });
      return true;
    } catch (err) {
      set({ error: err.message });
      return false;
    }
  },

  setReady: async (ready) => {
    try {
      await emitWithAck('player:ready', { ready });
    } catch (err) {
      set({ error: err.message });
    }
  },

  startGame: async () => {
    try {
      await emitWithAck('game:start', {});
    } catch (err) {
      set({ error: err.message });
    }
  },

  submitClue: async (text) => {
    try {
      await emitWithAck('clue:submit', { text });
      return true;
    } catch (err) {
      set({ error: err.message });
      return false;
    }
  },

  castVote: async (target) => {
    try {
      await emitWithAck('vote:cast', { target });
      return true;
    } catch (err) {
      set({ error: err.message });
      return false;
    }
  },

  submitMrWhiteGuess: async (guess) => {
    try {
      await emitWithAck('mrwhite:guess', { guess });
      return true;
    } catch (err) {
      set({ error: err.message });
      return false;
    }
  },

  sendChatMessage: async (text) => {
    try {
      await emitWithAck('chat:send', { text });
      return true;
    } catch (err) {
      set({ error: err.message });
      return false;
    }
  },

  playAgain: async () => {
    try {
      await emitWithAck('game:playAgain', {});
    } catch (err) {
      set({ error: err.message });
    }
  },
}));
