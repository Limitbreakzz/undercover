import { Ghost, Send } from 'lucide-react';
import { useState } from 'react';
import { TimerBar } from '../components/TimerBar';
import { GameTopBar } from '../components/UtilityBar';
import { useGameStore } from '../store/useGameStore';

export function MrWhiteGuessPage() {
  const { gameState, submitMrWhiteGuess, error } = useGameStore();
  const [guess, setGuess] = useState('');

  if (!gameState || !gameState.mrWhiteGuess) return null;
  const { me, mrWhiteGuess, clues, timer } = gameState;
  const isMeMrWhite = me.id === mrWhiteGuess.playerId;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!guess.trim()) return;
    await submitMrWhiteGuess(guess.trim());
  };

  return (
    <div className="mx-auto flex max-w-[780px] flex-col gap-5 px-4 py-5" data-testid="phase-mr-white-guess">
      <GameTopBar roomCode={gameState.roomCode} phaseLabel="โอกาสสุดท้ายของ Mr. White!" />
      <TimerBar
        timer={timer}
        label={`Mr. White (${mrWhiteGuess.playerName}) กำลังทายคำลับของคนธรรมดา…`}
      />

      {error && (
        <div
          role="alert"
          aria-live="polite"
          className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-xs font-semibold text-red-700 dark:text-red-300"
        >
          {error}
        </div>
      )}

      <section className="tabletop-card animate-card-pop flex flex-col items-center rounded-2xl border-[var(--accent-mrwhite)]/50 p-6 text-center sm:p-8">
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-[var(--accent-mrwhite)] text-white shadow-sm">
          <Ghost className="h-8 w-8" />
        </div>

        <h2 className="font-display text-2xl font-bold text-[var(--accent-mrwhite)]">
          {mrWhiteGuess.playerName} คือ Mr. White!
        </h2>
        <p className="mt-2 max-w-md text-sm text-[var(--ink-secondary)]">
          แม้จะถูกโหวตออก แต่ Mr. White ยังมีโอกาส <strong>1 ครั้ง</strong> ในการทายคำลับของคนธรรมดา —{' '}
          <strong>ถ้าทายถูก Mr. White ชนะเกมทันที!</strong>
        </p>

        {isMeMrWhite ? (
          <form onSubmit={handleSubmit} className="mt-6 flex w-full max-w-md gap-2">
            <input
              type="text"
              data-testid="input-mrwhite-guess"
              maxLength={50}
              autoFocus
              placeholder="พิมพ์คำลับของคนธรรมดาที่คุณเดา…"
              value={guess}
              onChange={(e) => setGuess(e.target.value)}
              className="h-11 min-w-0 flex-1 rounded-xl border border-[var(--accent-mrwhite)] bg-[var(--bg-table)] px-3.5 text-sm font-bold"
            />
            <button
              type="submit"
              data-testid="btn-submit-mrwhite-guess"
              disabled={!guess.trim()}
              className="inline-flex h-11 shrink-0 items-center gap-1.5 rounded-xl bg-[var(--accent-mrwhite)] px-5 text-sm font-bold text-white hover:opacity-95 disabled:opacity-45"
            >
              <Send className="h-4 w-4" />
              ทายคำนี้!
            </button>
          </form>
        ) : (
          <div className="mt-6 rounded-xl bg-[var(--bg-table)] px-5 py-3 text-xs font-semibold text-[var(--ink-secondary)]">
            กำลังลุ้นว่า {mrWhiteGuess.playerName} จะทายคำลับถูกหรือไม่…
          </div>
        )}

        {/* สรุปคำใบ้ที่ผ่านมาให้ Mr. White ดูประกอบ */}
        {clues.length > 0 && (
          <div className="mt-6 w-full border-t border-[var(--border-card)] pt-4 text-left">
            <div className="mb-2 text-xs font-bold text-[var(--ink-secondary)]">
              คำใบ้ที่ผ่านมาทั้งหมด
            </div>
            <div className="flex flex-wrap gap-1.5">
              {clues.map((c) => (
                <span
                  key={c.id}
                  className="rounded-lg border border-[var(--border-card)] bg-[var(--bg-table)] px-2.5 py-1 text-xs"
                >
                  <strong className="text-[var(--ink-secondary)]">{c.playerName}:</strong> {c.text}
                </span>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
