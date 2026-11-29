import { motion } from 'framer-motion';
import { Ghost, RotateCcw, ShieldCheck, Trophy, UserX } from 'lucide-react';
import { useEffect } from 'react';
import { GameTopBar } from '../components/UtilityBar';
import { sound } from '../lib/sound';
import { useGameStore } from '../store/useGameStore';

const OUTCOME_STYLE = {
  CIVILIANS_WIN: {
    title: 'ฝ่ายคนธรรมดาชนะ!',
    accent: 'var(--accent-civilian)',
    Icon: ShieldCheck,
  },
  UNDERCOVER_WIN: {
    title: 'ฝ่าย Undercover ชนะ!',
    accent: 'var(--accent-undercover)',
    Icon: UserX,
  },
  MR_WHITE_WIN: {
    title: 'Mr. White ชนะ!',
    accent: 'var(--accent-mrwhite)',
    Icon: Ghost,
  },
};

const ROLE_META = {
  CIVILIAN: { label: 'คนธรรมดา', cls: 'bg-[var(--accent-civilian)]/15 text-[var(--accent-civilian)]' },
  UNDERCOVER: { label: 'Undercover', cls: 'bg-[var(--accent-undercover)]/15 text-[var(--accent-undercover)]' },
  MR_WHITE: { label: 'Mr. White', cls: 'bg-[var(--accent-mrwhite)]/15 text-[var(--accent-mrwhite)]' },
};

export function ResultPage() {
  const { gameState, playAgain } = useGameStore();

  useEffect(() => {
    sound.victory();
  }, []);

  if (!gameState || !gameState.result) return null;
  const { me, result, clues } = gameState;
  const meta = OUTCOME_STYLE[result.outcome] || OUTCOME_STYLE.CIVILIANS_WIN;
  const WinnerIcon = meta.Icon;

  return (
    <div className="mx-auto flex max-w-[920px] flex-col gap-5 px-4 py-5" data-testid="phase-result">
      <GameTopBar roomCode={gameState.roomCode} phaseLabel="สรุปผลเกม" />

      {/* การ์ดประกาศชัยชนะ */}
      <motion.section
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="tabletop-card flex flex-col items-center rounded-2xl p-6 text-center sm:p-8"
      >
        <div
          style={{ backgroundColor: meta.accent }}
          className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl text-white shadow-sm"
        >
          <WinnerIcon className="h-8 w-8" />
        </div>
        <div className="inline-flex items-center gap-1.5 rounded-full bg-[var(--bg-subtle)] px-3 py-1 text-xs font-bold text-[var(--ink-secondary)]">
          <Trophy className="h-3.5 w-3.5 text-amber-500" />
          จบเกมใน {result.totalRounds} รอบ
        </div>
        <h1 style={{ color: meta.accent }} className="mt-2 font-display text-3xl font-bold sm:text-4xl">
          {meta.title}
        </h1>
        <p className="mt-2 max-w-lg text-sm text-[var(--ink-secondary)]">{result.reason}</p>

        {/* เฉลยคู่คำลับ */}
        <div className="mt-6 grid w-full max-w-lg grid-cols-2 gap-3">
          <div className="rounded-xl border border-[var(--accent-civilian)]/40 bg-[var(--accent-civilian)]/8 p-4">
            <div className="text-xs font-bold text-[var(--accent-civilian)]">คำของคนธรรมดา</div>
            <div className="mt-1 font-display text-2xl font-bold">{result.civilianWord}</div>
          </div>
          <div className="rounded-xl border border-[var(--accent-undercover)]/40 bg-[var(--accent-undercover)]/8 p-4">
            <div className="text-xs font-bold text-[var(--accent-undercover)]">คำของ Undercover</div>
            <div className="mt-1 font-display text-2xl font-bold">{result.undercoverWord}</div>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          {me.isHost ? (
            <button
              type="button"
              data-testid="btn-play-again"
              onClick={() => void playAgain()}
              className="inline-flex h-11 items-center gap-2 rounded-xl bg-[var(--accent-primary)] px-6 text-sm font-bold text-white hover:opacity-95"
            >
              <RotateCcw className="h-4 w-4" />
              กลับห้องรอเล่น (เล่นรอบใหม่)
            </button>
          ) : (
            <span className="rounded-xl bg-[var(--bg-table)] px-4 py-2.5 text-xs font-semibold text-[var(--ink-secondary)]">
              รอหัวหน้าห้องกดเริ่มรอบใหม่…
            </span>
          )}
        </div>
      </motion.section>

      {/* เฉลยบทบาททุกคน */}
      <section className="tabletop-card rounded-2xl p-5">
        <h2 className="mb-3.5 font-display text-base font-bold">เฉลยบทบาทและคำลับของผู้เล่นทุกคน</h2>
        <div className="grid gap-2.5 sm:grid-cols-2">
          {result.roles.map((r) => {
            const rm = ROLE_META[r.role] || ROLE_META.CIVILIAN;
            return (
              <div
                key={r.playerId}
                className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border-card)] bg-[var(--bg-table)] px-4 py-3"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold">{r.playerName}</span>
                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${rm.cls}`}>
                      {rm.label}
                    </span>
                  </div>
                  <div className="mt-0.5 text-xs text-[var(--ink-secondary)]">
                    {r.word ? `คำที่ได้: ${r.word}` : 'ไม่มีคำลับ (Mr. White)'}
                  </div>
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                    r.isAlive
                      ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                      : 'bg-[var(--bg-subtle)] text-[var(--ink-secondary)]'
                  }`}
                >
                  {r.isAlive ? 'รอดจนจบ' : 'ถูกโหวตออก'}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* ประวัติคำใบ้ทั้งหมด */}
      {clues.length > 0 && (
        <section className="tabletop-card rounded-2xl p-5">
          <h2 className="mb-3 font-display text-base font-bold">ประวัติคำใบ้ทั้งหมด</h2>
          <div className="flex flex-wrap gap-2">
            {clues.map((c) => (
              <span
                key={c.id}
                className="rounded-xl border border-[var(--border-card)] bg-[var(--bg-table)] px-3 py-1.5 text-xs"
              >
                <span className="font-mono-code mr-1 text-[10px] text-[var(--ink-secondary)]">
                  R{c.round}
                </span>
                <strong className="text-[var(--ink-primary)]">{c.playerName}:</strong> “{c.text}”
              </span>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
