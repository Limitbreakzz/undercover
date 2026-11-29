import { motion } from 'framer-motion';
import { CheckCircle2, Eye, EyeOff, Ghost, KeyRound } from 'lucide-react';
import { useState } from 'react';
import { TimerBar } from '../components/TimerBar';
import { GameTopBar } from '../components/UtilityBar';
import { sound } from '../lib/sound';
import { useGameStore } from '../store/useGameStore';

export function WordRevealPage() {
  const { gameState, setReady } = useGameStore();
  const [revealed, setRevealed] = useState(false);

  if (!gameState) return null;
  const { me, players, timer } = gameState;
  const myPlayer = players.find((p) => p.id === me.id);
  const readyCount = players.filter((p) => p.isReady).length;
  const isMrWhite = me.knownRole === 'MR_WHITE';

  const handleToggleReveal = () => {
    sound.cardFlip();
    setRevealed((v) => !v);
  };

  return (
    <div className="mx-auto flex max-w-[780px] flex-col gap-5 px-4 py-5" data-testid="phase-word-reveal">
      <GameTopBar roomCode={gameState.roomCode} phaseLabel="เปิดดูคำลับ" />
      <TimerBar timer={timer} label="เวลาเปิดดูคำลับของตัวเอง (ห้ามให้คนอื่นเห็นหน้าจอ!)" />

      <section className="tabletop-card animate-card-pop flex flex-col items-center rounded-2xl p-6 text-center sm:p-8">
        <p className="text-xs font-semibold text-[var(--ink-secondary)]">
          แตะที่การ์ดด้านล่างเพื่อเปิดดูคำลับของคุณ
        </p>

        {/* 3D Card Flip */}
        <div className="my-6 w-full max-w-sm" style={{ perspective: '1000px' }}>
          <motion.button
            type="button"
            data-testid="btn-reveal-word-card"
            onClick={handleToggleReveal}
            animate={{ rotateY: revealed ? 180 : 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            style={{ transformStyle: 'preserve-3d' }}
            className="relative h-56 w-full cursor-pointer rounded-2xl text-center"
          >
            {/* Front (Hidden) */}
            <div
              style={{ backfaceVisibility: 'hidden' }}
              className="absolute inset-0 flex flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-[var(--border-card)] bg-[var(--bg-table)] p-6"
            >
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--accent-primary)]/12 text-[var(--accent-primary)]">
                <Eye className="h-7 w-7" />
              </div>
              <div className="font-display text-lg font-bold">แตะเพื่อเปิดดูคำลับ</div>
              <p className="text-xs text-[var(--ink-secondary)]">
                ระวังอย่าให้เพื่อนข้างๆ แอบดูหน้าจอ
              </p>
            </div>

            {/* Back (Revealed) */}
            <div
              style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
              className={`absolute inset-0 flex flex-col items-center justify-center gap-2.5 rounded-2xl border-2 p-6 ${
                isMrWhite
                  ? 'border-[var(--accent-mrwhite)] bg-[var(--accent-mrwhite)]/10'
                  : 'border-[var(--accent-primary)] bg-[var(--accent-primary)]/10'
              }`}
            >
              {isMrWhite ? (
                <>
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--accent-mrwhite)] text-white">
                    <Ghost className="h-6 w-6" />
                  </div>
                  <div className="font-display text-2xl font-bold text-[var(--accent-mrwhite)]">
                    คุณคือ Mr. White!
                  </div>
                  <p className="max-w-xs text-xs leading-relaxed text-[var(--ink-secondary)]">
                    คุณไม่ได้คำลับใดๆ เลย — ฟังคำใบ้ของเพื่อนแล้วตีเนียนให้เนียนที่สุด หรือทายคำของคนธรรมดาให้ถูก!
                  </p>
                </>
              ) : (
                <>
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--ink-secondary)]">
                    <KeyRound className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                    คำลับของคุณในรอบนี้คือ
                  </div>
                  <div
                    data-testid="my-secret-word"
                    className="font-display text-3xl font-bold tracking-tight text-[var(--ink-primary)] sm:text-4xl"
                  >
                    {me.secretWord}
                  </div>
                  <p className="max-w-xs text-xs leading-relaxed text-[var(--ink-secondary)]">
                    คุณอาจเป็น <strong>คนธรรมดา</strong> หรือ <strong>Undercover</strong> ก็ได้! ฟังคำใบ้ทุกคนให้ดี
                  </p>
                </>
              )}
              <span className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--ink-secondary)]">
                <EyeOff className="h-3 w-3" />
                แตะอีกครั้งเพื่อซ่อนการ์ด
              </span>
            </div>
          </motion.button>
        </div>

        <button
          type="button"
          data-testid="btn-word-ready"
          disabled={myPlayer?.isReady}
          onClick={() => void setReady(true)}
          className={`inline-flex h-11 w-full max-w-sm items-center justify-center gap-2 rounded-xl px-5 text-sm font-bold transition-colors ${
            myPlayer?.isReady
              ? 'border border-emerald-500/40 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
              : 'bg-[var(--accent-primary)] text-white hover:opacity-95'
          }`}
        >
          <CheckCircle2 className="h-4 w-4" />
          {myPlayer?.isReady
            ? `พร้อมแล้ว! รอเพื่อน (${readyCount}/${players.length})`
            : 'จำคำได้แล้ว — พร้อมเริ่มพูดใบ้!'}
        </button>
      </section>
    </div>
  );
}
