import { AnimatePresence, motion } from 'framer-motion';
import { Ghost, ShieldCheck, UserX, X } from 'lucide-react';
import { useGameStore } from '../store/useGameStore';

export function RulesModal() {
  const { rulesOpen, setRulesOpen } = useGameStore();

  return (
    <AnimatePresence>
      {rulesOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
          onClick={() => setRulesOpen(false)}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.2 }}
            onClick={(e) => e.stopPropagation()}
            className="tabletop-card max-h-[86vh] w-full max-w-lg overflow-y-auto rounded-2xl p-6"
          >
            <div className="mb-4 flex items-center justify-between border-b border-[var(--border-card)] pb-3">
              <h2 className="font-display text-xl font-bold">กติกาเกม UNDERCOVER</h2>
              <button
                type="button"
                aria-label="ปิดหน้าต่างกติกา"
                onClick={() => setRulesOpen(false)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg hover:bg-[var(--bg-subtle)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-4 text-sm leading-relaxed">
              <div className="grid gap-2.5">
                <div className="rounded-xl border border-[var(--accent-civilian)]/35 bg-[var(--accent-civilian)]/8 p-3.5">
                  <div className="flex items-center gap-2 font-bold text-[var(--accent-civilian)]">
                    <ShieldCheck className="h-4 w-4" />
                    คนธรรมดา (Civilian)
                  </div>
                  <p className="mt-1 text-xs text-[var(--ink-secondary)]">
                    ได้คำลับหลักเหมือนกันทุกคน (เช่น <strong>โค้ก</strong>) ช่วยกันจับ Undercover และ Mr. White ออกให้หมด
                  </p>
                </div>

                <div className="rounded-xl border border-[var(--accent-undercover)]/35 bg-[var(--accent-undercover)]/8 p-3.5">
                  <div className="flex items-center gap-2 font-bold text-[var(--accent-undercover)]">
                    <UserX className="h-4 w-4" />
                    Undercover (สายลับ)
                  </div>
                  <p className="mt-1 text-xs text-[var(--ink-secondary)]">
                    ได้คำที่ใกล้เคียงกัน (เช่น <strong>เป๊ปซี่</strong>) โดยไม่รู้ตัวว่าเป็นสายลับ ต้องจับสังเกตและอยู่รอดจนเหลือ <strong>1 ต่อ 1</strong> ถึงจะชนะ!
                  </p>
                </div>

                <div className="rounded-xl border border-[var(--accent-mrwhite)]/35 bg-[var(--accent-mrwhite)]/8 p-3.5">
                  <div className="flex items-center gap-2 font-bold text-[var(--accent-mrwhite)]">
                    <Ghost className="h-4 w-4" />
                    Mr. White (มิสเตอร์ไวท์)
                  </div>
                  <p className="mt-1 text-xs text-[var(--ink-secondary)]">
                    <strong>ไม่ได้คำลับเลย!</strong> ต้องฟังคำใบ้คนอื่นแล้วตีเนียน หากถูกโหวตออกจะมีโอกาส 1 ครั้งในการทายคำของคนธรรมดา — <strong>ทายถูกชนะทันที!</strong>
                  </p>
                </div>
              </div>

              <div className="space-y-2 rounded-xl bg-[var(--bg-table)] p-4 text-xs text-[var(--ink-secondary)]">
                <div className="font-bold text-[var(--ink-primary)]">วิธีเล่นในแต่ละรอบ</div>
                <ol className="list-decimal space-y-1.5 pl-4">
                  <li>
                    <strong>เปิดดูคำลับ</strong> — ทุกคนดูคำของตัวเอง (ห้ามบอกใคร และคนธรรมดากับ Undercover จะไม่รู้ว่าตัวเองอยู่ฝ่ายไหน)
                  </li>
                  <li>
                    <strong>พูดใบ้ทีละคน</strong> — เมื่อถึงตาตัวเอง ให้พิมพ์คำใบ้ 1 คำ/วลีสั้นๆ ที่เกี่ยวกับคำของตัวเอง (ห้ามพิมพ์คำลับตรงๆ)
                  </li>
                  <li>
                    <strong>โหวตคนออก หรือ สคริปข้าม</strong> — จบรอบใบ้ ทุกคนโหวตเลือกคนที่น่าสงสัยที่สุด หรือกด <strong>ข้ามการโหวต</strong> หากยังไม่มั่นใจ
                  </li>
                  <li>
                    <strong>เงื่อนไขชัยชนะ</strong> — คนธรรมดาชนะเมื่อเอา Undercover และ Mr. White ออกหมด | Undercover ชนะเมื่อรอดจนเหลือ <strong>1 ต่อ 1</strong> | Mr. White ชนะเมื่อทายคำลับของคนธรรมดาถูก
                  </li>
                </ol>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
