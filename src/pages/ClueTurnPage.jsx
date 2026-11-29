import { AnimatePresence, motion } from 'framer-motion';
import { Eye, EyeOff, Ghost, KeyRound, MessageCircle, Mic, Send, SkipForward, Skull } from 'lucide-react';
import { useState } from 'react';
import { PlayerAvatar } from '../components/PlayerAvatar';
import { PlayerList } from '../components/PlayerList';
import { TimerBar } from '../components/TimerBar';
import { GameTopBar } from '../components/UtilityBar';
import { sound } from '../lib/sound';
import { useGameStore } from '../store/useGameStore';

const ROLE_LABELS = {
  CIVILIAN: 'คนธรรมดา',
  UNDERCOVER: 'Undercover (สายลับ)',
  MR_WHITE: 'Mr. White',
};

export function ClueTurnPage() {
  const { gameState, submitClue, sendChatMessage, error } = useGameStore();
  const [clueDraft, setClueDraft] = useState('');
  const [chatDraft, setChatDraft] = useState('');
  const [showWord, setShowWord] = useState(false);

  if (!gameState) return null;
  const { me, players, clueRound, currentTurnPlayerId, clues, messages, lastElimination, timer } = gameState;

  const activePlayer = players.find((p) => p.id === currentTurnPlayerId);
  const isMyTurn = me.isAlive && currentTurnPlayerId === me.id;
  const isMrWhite = me.knownRole === 'MR_WHITE';

  // Group clues by round (newest round first)
  const rounds = Array.from(new Set(clues.map((c) => c.round))).sort((a, b) => b - a);

  const handleClueSubmit = async (e) => {
    e.preventDefault();
    if (!clueDraft.trim()) return;
    const ok = await submitClue(clueDraft.trim());
    if (ok) {
      sound.clueSubmit();
      setClueDraft('');
    }
  };

  const handleChatSubmit = async (e) => {
    e.preventDefault();
    if (!chatDraft.trim()) return;
    const ok = await sendChatMessage(chatDraft.trim());
    if (ok) setChatDraft('');
  };

  return (
    <div className="mx-auto flex max-w-[1240px] flex-col gap-4 px-4 py-4 sm:px-5" data-testid="phase-clue-turn">
      <GameTopBar roomCode={gameState.roomCode} phaseLabel={`รอบพูดใบ้ที่ ${clueRound}`} />
      <TimerBar
        timer={timer}
        label={
          activePlayer
            ? isMyTurn
              ? 'ถึงตาคุณแล้ว! พิมพ์คำใบ้ 1 คำ/วลีสั้นๆ'
              : `กำลังรอ ${activePlayer.name} พูดใบ้คำ…`
            : 'กำลังเตรียมรอบพูดใบ้…'
        }
      />

      {/* แจ้งผลโหวตรอบก่อนหน้า (ถ้ามี) */}
      {lastElimination && lastElimination.round === clueRound - 1 && (
        <div
          className={`flex items-center gap-3 rounded-2xl border px-4 py-3 text-sm font-semibold ${
            lastElimination.eliminatedPlayerId
              ? 'border-[var(--accent-undercover)]/35 bg-[var(--accent-undercover)]/8 text-[var(--ink-primary)]'
              : 'border-[var(--border-card)] bg-[var(--bg-card)] text-[var(--ink-secondary)]'
          }`}
        >
          {lastElimination.eliminatedPlayerId ? (
            <>
              <Skull className="h-5 w-5 shrink-0 text-[var(--accent-undercover)]" />
              <span>
                รอบที่แล้ว <strong>{lastElimination.eliminatedPlayerName}</strong> ถูกโหวตออก — เผยบทบาท:{' '}
                <strong className="text-[var(--accent-undercover)]">
                  {ROLE_LABELS[lastElimination.eliminatedRole] || lastElimination.eliminatedRole}
                </strong>
              </span>
            </>
          ) : (
            <>
              <SkipForward className="h-5 w-5 shrink-0 text-[var(--accent-primary)]" />
              <span>
                {lastElimination.wasSkipped
                  ? `รอบที่แล้วเสียงส่วนใหญ่เลือก “ข้ามการโหวต” (${lastElimination.skipVotes} เสียง) — ไม่มีใครออก!`
                  : 'รอบที่แล้วคะแนนโหวตเสมอกัน — ไม่มีใครถูกโหวตออก!'}
              </span>
            </>
          )}
        </div>
      )}

      {error && (
        <div
          role="alert"
          aria-live="polite"
          data-testid="error-banner"
          className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-xs font-semibold text-red-700 dark:text-red-300"
        >
          {error}
        </div>
      )}

      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_350px]">
        {/* ซ้าย: คำลับของฉัน + กล่องพิมพ์คำใบ้ + กระดานคำใบ้ */}
        <div className="flex flex-col gap-4">
          {/* แถบคำลับส่วนตัว (ซ่อน/แสดงได้กันเพื่อนแอบมอง) */}
          <div className="tabletop-card flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3">
            <div className="flex items-center gap-2.5 text-sm">
              {isMrWhite ? (
                <Ghost className="h-4.5 w-4.5 text-[var(--accent-mrwhite)]" />
              ) : (
                <KeyRound className="h-4.5 w-4.5 text-[var(--accent-primary)]" />
              )}
              <span className="text-xs font-semibold text-[var(--ink-secondary)]">คำลับของคุณ:</span>
              <span className="font-display text-base font-bold">
                {showWord
                  ? isMrWhite
                    ? 'คุณคือ Mr. White (ไม่มีคำลับ)'
                    : me.secretWord
                  : '••••••••'}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setShowWord((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-card)] bg-[var(--bg-table)] px-3 py-1.5 text-xs font-semibold hover:bg-[var(--bg-subtle)]"
            >
              {showWord ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
              {showWord ? 'ซ่อนคำ' : 'แอบดูคำลับ'}
            </button>
          </div>

          {/* การ์ดตาพูดใบ้ปัจจุบัน */}
          <section className="tabletop-card animate-card-pop rounded-2xl p-5">
            {isMyTurn ? (
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold text-[var(--accent-primary)]">
                  <Mic className="h-4 w-4" />
                  ถึงตาคุณพูดใบ้แล้ว! (รอบที่ {clueRound})
                </div>
                <p className="text-xs text-[var(--ink-secondary)]">
                  {isMrWhite
                    ? 'คุณคือ Mr. White — ลองฟังคำใบ้เพื่อนด้านล่างแล้วพิมพ์คำใบ้เนียนๆ 1 คำ!'
                    : 'พิมพ์คำใบ้ 1 คำหรือวลีสั้นๆ ที่เกี่ยวกับคำลับของคุณ (ห้ามพิมพ์คำลับตรงๆ)'}
                </p>
                <form onSubmit={handleClueSubmit} className="flex gap-2">
                  <input
                    type="text"
                    data-testid="input-clue"
                    maxLength={40}
                    autoFocus
                    placeholder="พิมพ์คำใบ้ของคุณ เช่น ซ่าเย็น, สีดำ…"
                    value={clueDraft}
                    onChange={(e) => setClueDraft(e.target.value)}
                    className="h-11 min-w-0 flex-1 rounded-xl border border-[var(--accent-primary)]/50 bg-[var(--bg-table)] px-3.5 text-sm font-semibold focus:border-[var(--accent-primary)]"
                  />
                  <button
                    type="submit"
                    data-testid="btn-submit-clue"
                    disabled={!clueDraft.trim()}
                    className="inline-flex h-11 shrink-0 items-center gap-1.5 rounded-xl bg-[var(--accent-primary)] px-5 text-sm font-bold text-white transition-opacity hover:opacity-95 disabled:opacity-45"
                  >
                    <Send className="h-4 w-4" />
                    ส่งคำใบ้
                  </button>
                </form>
              </div>
            ) : (
              <div className="flex items-center gap-3.5">
                {activePlayer && (
                  <PlayerAvatar
                    name={activePlayer.name}
                    avatar={activePlayer.avatar}
                    isBot={activePlayer.isBot}
                    size="lg"
                  />
                )}
                <div>
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--accent-primary)]">
                    <Mic className="h-3.5 w-3.5" />
                    กำลังรอคำใบ้ (รอบที่ {clueRound})
                  </div>
                  <div className="mt-0.5 font-display text-lg font-bold">
                    ตาของ {activePlayer?.name ?? '…'}
                  </div>
                  {!me.isAlive && (
                    <div className="mt-0.5 text-xs text-[var(--ink-secondary)]">
                      คุณตกรอบแล้ว สามารถรับชมและลุ้นผลต่อได้
                    </div>
                  )}
                </div>
              </div>
            )}
          </section>

          {/* กระดานรวมคำใบ้ทุกรอบ */}
          <section className="tabletop-card rounded-2xl p-5">
            <h2 className="mb-3.5 font-display text-base font-bold">
              กระดานคำใบ้ ({clues.length} คำ)
            </h2>
            {clues.length === 0 ? (
              <p className="rounded-xl bg-[var(--bg-table)] py-8 text-center text-xs text-[var(--ink-secondary)]">
                ยังไม่มีคำใบ้ — รอคนแรกเริ่มพูดใบ้คำ
              </p>
            ) : (
              <div className="space-y-4">
                {rounds.map((r) => (
                  <div key={r}>
                    <div className="mb-2 text-xs font-bold text-[var(--ink-secondary)]">
                      รอบที่ {r}
                    </div>
                    <div className="grid gap-2 sm:grid-cols-2">
                      <AnimatePresence initial={false}>
                        {clues
                          .filter((c) => c.round === r)
                          .map((c) => (
                            <motion.div
                              key={c.id}
                              initial={{ opacity: 0, y: 6 }}
                              animate={{ opacity: 1, y: 0 }}
                              className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border-card)] bg-[var(--bg-table)] px-3.5 py-2.5"
                            >
                              <span className="truncate text-xs font-semibold text-[var(--ink-secondary)]">
                                {c.playerName}
                              </span>
                              <span
                                className={`rounded-lg px-2.5 py-1 text-xs font-bold ${
                                  c.skipped
                                    ? 'bg-[var(--bg-subtle)] text-[var(--ink-secondary)]'
                                    : 'bg-[var(--bg-card)] text-[var(--ink-primary)] shadow-2xs'
                                }`}
                              >
                                “{c.text}”
                              </span>
                            </motion.div>
                          ))}
                      </AnimatePresence>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* ขวา: ลำดับผู้เล่น + แชตพูดคุย */}
        <div className="flex flex-col gap-4">
          <section className="tabletop-card rounded-2xl p-4">
            <h3 className="mb-3 font-display text-sm font-bold text-[var(--ink-secondary)]">
              ผู้เล่นในโต๊ะ ({players.filter((p) => p.isAlive).length} คนที่ยังอยู่)
            </h3>
            <PlayerList
              players={players}
              myId={me.id}
              activeTurnPlayerId={currentTurnPlayerId}
            />
          </section>

          <section className="tabletop-card flex flex-col rounded-2xl p-4">
            <h3 className="mb-2.5 flex items-center gap-1.5 font-display text-sm font-bold text-[var(--ink-secondary)]">
              <MessageCircle className="h-4 w-4" />
              แชตจับผิด
            </h3>
            <div className="mb-2.5 max-h-48 space-y-2 overflow-y-auto pr-1">
              {messages.length === 0 ? (
                <p className="py-4 text-center text-xs text-[var(--ink-secondary)]">
                  พิมพ์คุยหรือแซวคำใบ้เพื่อนได้ที่นี่
                </p>
              ) : (
                messages.map((m) => (
                  <div key={m.id} className="rounded-xl bg-[var(--bg-table)] px-3 py-2 text-xs">
                    <span className="font-bold text-[var(--accent-primary)]">{m.playerName}: </span>
                    <span>{m.text}</span>
                  </div>
                ))
              )}
            </div>
            <form onSubmit={handleChatSubmit} className="flex gap-1.5">
              <input
                type="text"
                maxLength={240}
                placeholder="พิมพ์ข้อความ…"
                value={chatDraft}
                onChange={(e) => setChatDraft(e.target.value)}
                className="h-9 min-w-0 flex-1 rounded-xl border border-[var(--border-card)] bg-[var(--bg-table)] px-3 text-xs"
              />
              <button
                type="submit"
                disabled={!chatDraft.trim()}
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-primary)] text-white disabled:opacity-40"
              >
                <Send className="h-3.5 w-3.5" />
              </button>
            </form>
          </section>
        </div>
      </div>
    </div>
  );
}
