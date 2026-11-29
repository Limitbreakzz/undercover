import { Check, Clock, Copy, Eye, EyeOff, Ghost, Link2, Minus, Play, Plus, Settings2, ShieldCheck, Sparkles, Trash2, Users, UserX } from 'lucide-react';
import { useState } from 'react';
import { GameSelect } from '../components/GameSelect';
import { PlayerList } from '../components/PlayerList';
import { QrCodeBox } from '../components/QrCodeBox';
import { UtilityBar } from '../components/UtilityBar';
import { useGameStore } from '../store/useGameStore';

const CATEGORIES = [
  { value: 'ALL', label: 'ทุกหมวดหมู่ (สุ่มทั้งหมด)', hint: 'รวมคู่คำลับทั้งหมดกว่า 45 คู่' },
  { value: 'FOOD', label: 'อาหารและเครื่องดื่ม', hint: 'โค้ก/เป๊ปซี่, ชาไทย/ชานมไข่มุก, หมูกระทะ/ชาบู…' },
  { value: 'EVERYDAY', label: 'ของใช้และชีวิตประจำวัน', hint: 'ไอโฟน/ซัมซุง, แอร์/พัดลม, BTS/MRT…' },
  { value: 'ANIMALS', label: 'สัตว์และธรรมชาติ', hint: 'หมา/แมว, เสือ/สิงโต, ทะเล/น้ำตก…' },
  { value: 'PLACES', label: 'สถานที่และท่องเที่ยว', hint: 'ห้าง/ตลาดนัด, คาเฟ่/ห้องสมุด, ญี่ปุ่น/เกาหลี…' },
  { value: 'ENTERTAINMENT', label: 'กีฬาและบันเทิง', hint: 'ฟุตบอล/บาส, Netflix/YouTube, ROV/PUBG…' },
];

export function LobbyPage() {
  const {
    gameState,
    setReady,
    startGame,
    updateConfig,
    setCustomWords,
    addBot,
    kickPlayer,
    error,
  } = useGameStore();

  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [civDraft, setCivDraft] = useState('');
  const [undDraft, setUndDraft] = useState('');
  const [showCustom, setShowCustom] = useState(false);

  if (!gameState) return null;
  const { roomCode, players, me, config, hasCustomWords } = gameState;

  const myPlayer = players.find((p) => p.id === me.id);
  const bots = players.filter((p) => p.isBot);
  const unreadyGuestsCount = players.filter((p) => !p.isHost && !p.isReady).length;
  const canStart = me.isHost && players.length >= config.minPlayers && unreadyGuestsCount === 0;

  // Preview effective role split
  const effectivePlayers = Math.max(config.minPlayers, players.length);
  const maxSpecials = Math.max(1, Math.floor(effectivePlayers / 2));
  const effectiveUndercover =
    effectivePlayers <= 3 ? 1 : Math.max(1, Math.min(config.undercoverCount, maxSpecials));
  const effectiveMrWhite =
    effectivePlayers <= 3
      ? 0
      : Math.max(0, Math.min(config.mrWhiteCount, maxSpecials - effectiveUndercover));
  const effectiveCivilians = Math.max(1, effectivePlayers - effectiveUndercover - effectiveMrWhite);

  const removeLastBot = () => {
    const lastBot = bots[bots.length - 1];
    if (lastBot) void kickPlayer(lastBot.id);
  };

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(roomCode);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 1800);
    } catch {
      // ignore
    }
  };

  const copyInviteLink = async () => {
    try {
      const url = `${window.location.origin}/?room=${encodeURIComponent(roomCode)}`;
      await navigator.clipboard.writeText(url);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 1800);
    } catch {
      // ignore
    }
  };

  const handleSaveCustomWords = async (e) => {
    e.preventDefault();
    if (!me.isHost || !civDraft.trim() || !undDraft.trim()) return;
    const ok = await setCustomWords(civDraft.trim(), undDraft.trim());
    if (ok) {
      setCivDraft('');
      setUndDraft('');
    }
  };

  return (
    <div className="mx-auto flex max-w-[1120px] flex-col gap-5 px-4 py-5 sm:px-5 sm:py-6" data-testid="phase-lobby">
      {/* แถบบน: QR + รหัสห้องอยู่ข้างกันเสมอ */}
      <div className="tabletop-card animate-card-pop flex flex-col gap-4 rounded-2xl p-4 sm:p-5 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-4">
          <div className="shrink-0">
            <QrCodeBox roomCode={roomCode} size={88} />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-xs font-medium text-[var(--ink-secondary)]">
              สแกน QR หรือกรอกรหัสห้อง
            </div>
            <button
              type="button"
              onClick={() => void copyCode()}
              title="คลิกเพื่อคัดลอกรหัสห้อง"
              className="group mt-0.5 inline-flex items-center gap-2 text-left"
            >
              <span
                translate="no"
                data-testid="lobby-room-code"
                className="font-mono-code text-2xl font-bold tracking-[0.2em] text-[var(--accent-primary)] sm:text-3xl"
              >
                {roomCode}
              </span>
              {copiedCode ? (
                <Check className="h-4 w-4 text-emerald-600" />
              ) : (
                <Copy className="h-3.5 w-3.5 text-[var(--ink-secondary)] opacity-60 transition-opacity group-hover:opacity-100" />
              )}
            </button>
            <div className="mt-2">
              <button
                type="button"
                data-testid="btn-copy-invite"
                onClick={() => void copyInviteLink()}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-card)] bg-[var(--bg-table)] px-3 py-1.5 text-xs font-semibold transition-colors hover:bg-[var(--bg-subtle)]"
              >
                {copiedLink ? (
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                ) : (
                  <Link2 className="h-3.5 w-3.5" />
                )}
                {copiedLink ? 'คัดลอกลิงก์แล้ว' : 'คัดลอกลิงก์ชวนเพื่อน'}
              </button>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-start gap-2 md:justify-end">
          <UtilityBar showLeave />
        </div>
      </div>

      {error && (
        <div
          role="alert"
          aria-live="polite"
          data-testid="error-banner"
          className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm font-semibold text-red-700 dark:text-red-300"
        >
          {error}
        </div>
      )}

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        {/* ซ้าย: รายชื่อผู้เล่น */}
        <section className="tabletop-card rounded-2xl p-5">
          <div className="mb-3.5 flex items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold">
              <Users className="h-5 w-5 text-[var(--accent-primary)]" />
              <span>ผู้เล่นในโต๊ะ</span>
              <span className="font-mono-code text-sm font-semibold text-[var(--ink-secondary)] tabular-nums">
                ({players.length}/{config.maxPlayers})
              </span>
            </h2>
            {players.length < config.minPlayers && (
              <span className="rounded-full bg-amber-500/15 px-2.5 py-1 text-xs font-semibold text-amber-700 dark:text-amber-300">
                รออีก {config.minPlayers - players.length} คน
              </span>
            )}
          </div>

          {me.isHost && (
            <div className="mb-4 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                data-testid="btn-add-bot"
                disabled={players.length >= config.maxPlayers}
                onClick={() => void addBot()}
                className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[var(--border-card)] bg-[var(--bg-table)] px-3.5 text-xs font-bold transition-colors hover:bg-[var(--bg-subtle)] disabled:cursor-not-allowed disabled:opacity-45"
              >
                <Plus className="h-3.5 w-3.5" />
                เพิ่มบอท AI
              </button>
              <button
                type="button"
                data-testid="btn-remove-bot"
                disabled={bots.length === 0}
                onClick={removeLastBot}
                className="inline-flex h-9 items-center gap-1.5 rounded-xl px-2.5 text-xs font-semibold text-[var(--ink-secondary)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Minus className="h-3.5 w-3.5" />
                ลบบอท
              </button>
            </div>
          )}

          <PlayerList
            players={players}
            myId={me.id}
            showReady
            canKick={me.isHost}
            onKick={(id) => void kickPlayer(id)}
          />

          <div className="mt-4 border-t border-[var(--border-card)] pt-4">
            {!me.isHost ? (
              <button
                type="button"
                data-testid="btn-toggle-ready"
                onClick={() => void setReady(!myPlayer?.isReady)}
                className={`flex h-11 w-full items-center justify-center gap-2 rounded-xl px-4 text-sm font-bold transition-colors ${
                  myPlayer?.isReady
                    ? 'border border-emerald-500/40 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                    : 'bg-[var(--accent-undercover)] text-white hover:opacity-95'
                }`}
              >
                {myPlayer?.isReady ? 'พร้อมเล่นแล้ว ✓' : 'กดพร้อมเล่น'}
              </button>
            ) : (
              <button
                type="button"
                data-testid="btn-start-game"
                disabled={!canStart}
                onClick={() => void startGame()}
                className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent-undercover)] px-5 text-sm font-bold text-white transition-opacity hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-45"
              >
                <Play className="h-4 w-4" />
                {players.length < config.minPlayers
                  ? `เริ่มเกมเลย (รอผู้เล่นครบ ${config.minPlayers} คน)`
                  : unreadyGuestsCount > 0
                    ? `รอเพื่อนกดพร้อมอีก ${unreadyGuestsCount} คน`
                    : 'เริ่มเกมเลย'}
              </button>
            )}
          </div>
        </section>

        {/* ขวา: จัดชุดบทบาท + ตั้งค่ากติกาและเวลา */}
        <div className="flex flex-col gap-5">
          {/* การ์ด 1: สัดส่วนบทบาท */}
          <section className="tabletop-card rounded-2xl p-5">
            <div className="mb-3.5 flex items-center justify-between gap-2">
              <h2 className="font-display text-lg font-bold">จัดชุดบทบาทในโต๊ะ</h2>
              {!me.isHost && (
                <span className="rounded-full bg-[var(--bg-subtle)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--ink-secondary)]">
                  หัวหน้าห้องปรับได้
                </span>
              )}
            </div>

            <div className="space-y-3">
              {/* คนธรรมดา (คำนวณอัตโนมัติ) */}
              <div className="flex items-center justify-between rounded-xl border border-[var(--accent-civilian)]/35 bg-[var(--accent-civilian)]/8 px-3.5 py-3">
                <div className="flex items-center gap-2.5">
                  <ShieldCheck className="h-4.5 w-4.5 text-[var(--accent-civilian)]" />
                  <div>
                    <div className="text-xs font-bold text-[var(--ink-primary)]">คนธรรมดา (Civilian)</div>
                    <div className="text-[11px] text-[var(--ink-secondary)]">คำนวณอัตโนมัติจากจำนวนผู้เล่นที่เหลือ</div>
                  </div>
                </div>
                <span className="font-mono-code rounded-lg bg-[var(--bg-card)] px-2.5 py-1 text-sm font-bold text-[var(--accent-civilian)]">
                  {effectiveCivilians} คน
                </span>
              </div>

              {/* Undercover */}
              <div className="flex items-center justify-between rounded-xl border border-[var(--border-card)] bg-[var(--bg-table)] px-3.5 py-2.5">
                <div className="flex items-center gap-2.5">
                  <UserX className="h-4.5 w-4.5 text-[var(--accent-undercover)]" />
                  <div>
                    <div className="text-xs font-bold text-[var(--ink-primary)]">Undercover (สายลับ)</div>
                    <div className="text-[11px] text-[var(--ink-secondary)]">ได้คำใกล้เคียง อยู่รอดถึง 1-1 ชนะ</div>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={!me.isHost || config.undercoverCount <= 1}
                    onClick={() => void updateConfig({ undercoverCount: config.undercoverCount - 1 })}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-card)] bg-[var(--bg-card)] hover:bg-[var(--bg-subtle)] disabled:opacity-40"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="font-mono-code w-6 text-center text-sm font-bold">
                    {effectiveUndercover}
                  </span>
                  <button
                    type="button"
                    disabled={!me.isHost || config.undercoverCount >= 3}
                    onClick={() => void updateConfig({ undercoverCount: config.undercoverCount + 1 })}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-card)] bg-[var(--bg-card)] hover:bg-[var(--bg-subtle)] disabled:opacity-40"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* Mr. White */}
              <div className="flex items-center justify-between rounded-xl border border-[var(--border-card)] bg-[var(--bg-table)] px-3.5 py-2.5">
                <div className="flex items-center gap-2.5">
                  <Ghost className="h-4.5 w-4.5 text-[var(--accent-mrwhite)]" />
                  <div>
                    <div className="text-xs font-bold text-[var(--ink-primary)]">Mr. White</div>
                    <div className="text-[11px] text-[var(--ink-secondary)]">
                      {effectivePlayers <= 3 ? 'ต้องมีผู้เล่น 4 คนขึ้นไป' : 'ไม่มีคำลับ ต้องตีเนียนและทายคำให้ถูก'}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={!me.isHost || config.mrWhiteCount <= 0}
                    onClick={() => void updateConfig({ mrWhiteCount: config.mrWhiteCount - 1 })}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-card)] bg-[var(--bg-card)] hover:bg-[var(--bg-subtle)] disabled:opacity-40"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="font-mono-code w-6 text-center text-sm font-bold">
                    {effectiveMrWhite}
                  </span>
                  <button
                    type="button"
                    disabled={!me.isHost || config.mrWhiteCount >= 2 || effectivePlayers <= 3}
                    onClick={() => void updateConfig({ mrWhiteCount: config.mrWhiteCount + 1 })}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-card)] bg-[var(--bg-card)] hover:bg-[var(--bg-subtle)] disabled:opacity-40"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* การ์ด 2: ตั้งค่าคำลับและเวลา */}
          <section className="tabletop-card rounded-2xl p-5">
            <div className="mb-4 flex items-center justify-between border-b border-[var(--border-card)] pb-3">
              <h2 className="flex items-center gap-2 font-display text-lg font-bold">
                <Settings2 className="h-5 w-5 text-[var(--accent-primary)]" />
                ตั้งค่าคำลับและเวลา
              </h2>
            </div>

            <div className="space-y-4 text-sm">
              {/* เวลาพูดใบ้ต่อคน */}
              <div>
                <div className="mb-1.5 flex items-center justify-between text-xs font-bold text-[var(--ink-secondary)]">
                  <span className="flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5" />
                    เวลาพูดใบ้ต่อคน
                  </span>
                  <span className="font-mono-code text-[var(--ink-primary)]">
                    {config.clueTurnDurationSec} วินาที
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {[30, 45, 60].map((sec) => {
                    const active = config.clueTurnDurationSec === sec;
                    return (
                      <button
                        key={sec}
                        type="button"
                        disabled={!me.isHost}
                        onClick={() => void updateConfig({ clueTurnDurationSec: sec })}
                        className={`rounded-lg border px-2 py-1.5 text-xs font-semibold transition-colors disabled:opacity-60 ${
                          active
                            ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)]/12 text-[var(--accent-primary)]'
                            : 'border-[var(--border-card)] bg-[var(--bg-table)] text-[var(--ink-secondary)]'
                        }`}
                      >
                        {sec} วิ
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* หมวดหมู่คำลับ */}
              <GameSelect
                label="หมวดหมู่คู่คำลับ"
                value={config.wordCategory}
                options={CATEGORIES}
                disabled={!me.isHost}
                testId="config-word-category"
                onChange={(wordCategory) => void updateConfig({ wordCategory })}
              />

              {/* กำหนดคู่คำลับเองสำหรับรอบนี้ */}
              <div className="space-y-2.5 rounded-xl border border-[var(--border-card)] bg-[var(--bg-table)] p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 text-xs font-bold text-[var(--ink-primary)]">
                    <Sparkles className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                    กำหนดคู่คำลับสำหรับรอบนี้เอง
                  </span>
                  {me.isHost && hasCustomWords && (
                    <button
                      type="button"
                      onClick={() => void setCustomWords('', '')}
                      className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-semibold text-red-600 hover:bg-red-500/10 dark:text-red-400"
                    >
                      <Trash2 className="h-3 w-3" />
                      ล้าง
                    </button>
                  )}
                </div>

                {me.isHost ? (
                  <>
                    <form onSubmit={handleSaveCustomWords} className="space-y-2">
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type={showCustom ? 'text' : 'password'}
                          maxLength={40}
                          autoComplete="off"
                          placeholder="คำคนธรรมดา (เช่น โค้ก)"
                          value={civDraft}
                          onChange={(e) => setCivDraft(e.target.value)}
                          className="min-w-0 rounded-lg border border-[var(--border-card)] bg-[var(--bg-card)] px-3 py-1.5 text-xs font-medium"
                        />
                        <input
                          type={showCustom ? 'text' : 'password'}
                          maxLength={40}
                          autoComplete="off"
                          placeholder="คำสายลับ (เช่น เป๊ปซี่)"
                          value={undDraft}
                          onChange={(e) => setUndDraft(e.target.value)}
                          className="min-w-0 rounded-lg border border-[var(--border-card)] bg-[var(--bg-card)] px-3 py-1.5 text-xs font-medium"
                        />
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => setShowCustom((v) => !v)}
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                        >
                          {showCustom ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                          {showCustom ? 'ซ่อนคำ' : 'แสดงคำ'}
                        </button>
                        <button
                          type="submit"
                          disabled={!civDraft.trim() || !undDraft.trim()}
                          className="inline-flex items-center gap-1 rounded-lg bg-[var(--accent-primary)] px-3 py-1.5 text-xs font-bold text-white disabled:opacity-45"
                        >
                          <Check className="h-3.5 w-3.5" />
                          ใช้คู่นี้ในรอบนี้
                        </button>
                      </div>
                    </form>

                    {hasCustomWords ? (
                      <div className="rounded-lg border border-[var(--accent-primary)]/35 bg-[var(--accent-primary)]/10 px-3 py-2 text-xs font-semibold text-[var(--accent-primary)]">
                        ล็อกคู่คำลับรอบนี้ไว้แล้ว:{' '}
                        {showCustom
                          ? `${gameState.customCivilianWord} / ${gameState.customUndercoverWord}`
                          : '••••• / •••••'}
                      </div>
                    ) : (
                      <p className="text-[11px] text-[var(--ink-secondary)]">
                        หากเว้นว่าง ระบบจะสุ่มคู่คำจากหมวดด้านบนให้อัตโนมัติ
                      </p>
                    )}
                  </>
                ) : (
                  <p className="text-[11px] text-[var(--ink-secondary)]">
                    {hasCustomWords
                      ? 'หัวหน้าห้องกำหนดคู่คำลับพิเศษสำหรับรอบนี้ไว้แล้ว'
                      : 'ใช้การสุ่มคู่คำลับจากหมวดหมู่ที่เลือก'}
                  </p>
                )}
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
