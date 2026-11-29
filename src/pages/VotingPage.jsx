import { motion } from 'framer-motion';
import { CheckCircle2, MessageCircle, Send, SkipForward, Skull, Vote } from 'lucide-react';
import { useState } from 'react';
import { PlayerAvatar } from '../components/PlayerAvatar';
import { PlayerList } from '../components/PlayerList';
import { TimerBar } from '../components/TimerBar';
import { GameTopBar } from '../components/UtilityBar';
import { sound } from '../lib/sound';
import { useGameStore } from '../store/useGameStore';

export function VotingPage() {
  const { gameState, castVote, sendChatMessage, error } = useGameStore();
  const [selectedTarget, setSelectedTarget] = useState(null);
  const [chatDraft, setChatDraft] = useState('');

  if (!gameState || !gameState.voting) return null;
  const { me, players, voting, clues, clueRound, messages, timer } = gameState;

  const isEligible = voting.eligibleVoterIds.includes(me.id);
  const candidates = players.filter((p) => p.isAlive && p.id !== me.id);
  const latestClues = clues.filter((c) => c.round === clueRound);

  const handleConfirmVote = async () => {
    if (!selectedTarget) return;
    sound.voteCast();
    await castVote(selectedTarget);
  };

  const handleChatSubmit = async (e) => {
    e.preventDefault();
    if (!chatDraft.trim()) return;
    const ok = await sendChatMessage(chatDraft.trim());
    if (ok) setChatDraft('');
  };

  return (
    <div className="mx-auto flex max-w-[1240px] flex-col gap-4 px-4 py-4 sm:px-5" data-testid="phase-voting">
      <GameTopBar roomCode={gameState.roomCode} phaseLabel={`โหวตรอบที่ ${clueRound}`} />
      <TimerBar
        timer={timer}
        label="ถึงเวลาโหวต! เลือกโหวตคนที่น่าสงสัยออก หรือกดข้ามการโหวต"
      />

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
        {/* ซ้าย: กล่องโหวต + สรุปคำใบ้รอบนี้ */}
        <div className="flex flex-col gap-4">
          <section className="tabletop-card animate-card-pop rounded-2xl p-5 sm:p-6">
            <div className="mb-4 flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--accent-undercover)]">
                <Vote className="h-4 w-4" />
                โหวตคัดคนออก (รอบที่ {clueRound})
              </span>
              <span
                aria-live="polite"
                data-testid="voting-progress"
                className="rounded-full bg-[var(--bg-subtle)] px-2.5 py-1 text-xs font-bold tabular-nums"
              >
                โหวตแล้ว {voting.votedPlayerIds.length} / {voting.eligibleVoterIds.length} คน
              </span>
            </div>

            {!isEligible ? (
              <div className="rounded-xl bg-[var(--bg-table)] p-6 text-center text-sm text-[var(--ink-secondary)]">
                <Skull className="mx-auto mb-2 h-6 w-6 text-[var(--ink-secondary)]" />
                คุณตกรอบไปแล้ว กำลังรอผู้เล่นที่เหลือลงคะแนนโหวต…
              </div>
            ) : voting.hasVoted ? (
              <div
                data-testid="vote-submitted-notice"
                className="rounded-xl border border-emerald-500/35 bg-emerald-500/10 p-6 text-center"
              >
                <CheckCircle2 className="mx-auto mb-2 h-8 w-8 text-emerald-600 dark:text-emerald-400" />
                <div className="font-display text-lg font-bold">บันทึกผลโหวตเรียบร้อย</div>
                <p className="mt-1 text-xs text-[var(--ink-secondary)]">
                  รอผู้เล่นคนอื่นลงคะแนนให้ครบ ระบบจะสรุปผลทันที
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <h2 className="font-display text-xl font-bold">
                    ใครคือ Undercover หรือ Mr. White?
                  </h2>
                  <p className="mt-1 text-xs text-[var(--ink-secondary)]">
                    เลือก 1 คนที่คำใบ้ดูแปลกที่สุด หรือเลือก <strong>สคริปข้ามการโหวต</strong> หากยังไม่มั่นใจ
                  </p>
                </div>

                <div className="space-y-2">
                  {candidates.map((c) => {
                    const active = selectedTarget === c.id;
                    const clue = latestClues.find((x) => x.playerId === c.id);
                    return (
                      <motion.button
                        key={c.id}
                        whileTap={{ scale: 0.99 }}
                        type="button"
                        data-testid={`vote-option-${c.name}`}
                        onClick={() => setSelectedTarget(c.id)}
                        className={`flex w-full items-center justify-between gap-3 rounded-xl border-2 px-4 py-3 text-left transition-colors ${
                          active
                            ? 'border-[var(--accent-undercover)] bg-[var(--accent-undercover)]/10'
                            : 'border-[var(--border-card)] bg-[var(--bg-table)] hover:border-[var(--ink-secondary)]/60'
                        }`}
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <PlayerAvatar name={c.name} avatar={c.avatar} isBot={c.isBot} size="sm" />
                          <div className="min-w-0">
                            <div className="truncate text-sm font-bold">{c.name}</div>
                            {clue && (
                              <div className="truncate text-xs text-[var(--ink-secondary)]">
                                ใบ้ว่า: “{clue.text}”
                              </div>
                            )}
                          </div>
                        </div>
                        {active && (
                          <span className="shrink-0 text-xs font-bold text-[var(--accent-undercover)]">
                            เลือกแล้ว
                          </span>
                        )}
                      </motion.button>
                    );
                  })}

                  {/* ตัวเลือกสคริปข้ามการโหวต */}
                  <motion.button
                    whileTap={{ scale: 0.99 }}
                    type="button"
                    data-testid="vote-option-SKIP"
                    onClick={() => setSelectedTarget('SKIP')}
                    className={`flex w-full items-center justify-between gap-3 rounded-xl border-2 border-dashed px-4 py-3 text-left transition-colors ${
                      selectedTarget === 'SKIP'
                        ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)]/10'
                        : 'border-[var(--border-card)] bg-[var(--bg-table)] hover:border-[var(--ink-secondary)]/60'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--bg-subtle)] text-[var(--accent-primary)]">
                        <SkipForward className="h-4 w-4" />
                      </div>
                      <div>
                        <div className="text-sm font-bold">สคริปข้ามการโหวต (ไม่เอาใครออก)</div>
                        <div className="text-xs text-[var(--ink-secondary)]">
                          หากเสียงข้ามมากที่สุด จะไปพูดใบ้รอบถัดไปทันที
                        </div>
                      </div>
                    </div>
                    {selectedTarget === 'SKIP' && (
                      <span className="shrink-0 text-xs font-bold text-[var(--accent-primary)]">
                        เลือกแล้ว
                      </span>
                    )}
                  </motion.button>
                </div>

                <button
                  type="button"
                  data-testid="btn-confirm-vote"
                  disabled={!selectedTarget}
                  onClick={() => void handleConfirmVote()}
                  className="h-11 w-full rounded-xl bg-[var(--accent-undercover)] text-sm font-bold text-white transition-opacity hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-45"
                >
                  {selectedTarget === 'SKIP' ? 'ยืนยันสคริปข้ามการโหวต' : 'ยืนยันโหวตคนนี้ออก'}
                </button>
              </div>
            )}
          </section>
        </div>

        {/* ขวา: สถานะโหวต + แชต */}
        <div className="flex flex-col gap-4">
          <section className="tabletop-card rounded-2xl p-4">
            <h3 className="mb-3 font-display text-sm font-bold text-[var(--ink-secondary)]">
              สถานะการโหวต
            </h3>
            <PlayerList
              players={players}
              myId={me.id}
              votedPlayerIds={voting.votedPlayerIds}
            />
          </section>

          <section className="tabletop-card flex flex-col rounded-2xl p-4">
            <h3 className="mb-2.5 flex items-center gap-1.5 font-display text-sm font-bold text-[var(--ink-secondary)]">
              <MessageCircle className="h-4 w-4" />
              แชตถกเถียงก่อนโหวต
            </h3>
            <div className="mb-2.5 max-h-44 space-y-2 overflow-y-auto pr-1">
              {messages.length === 0 ? (
                <p className="py-4 text-center text-xs text-[var(--ink-secondary)]">
                  ยังไม่มีข้อความถกเถียง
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
                placeholder="พิมพ์แสดงความเห็น…"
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
