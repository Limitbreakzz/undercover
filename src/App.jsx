import { AnimatePresence, motion } from 'framer-motion';
import { useEffect } from 'react';
import { RulesModal } from './components/RulesModal';
import { sound } from './lib/sound';
import { ClueTurnPage } from './pages/ClueTurnPage';
import { HomePage } from './pages/HomePage';
import { LobbyPage } from './pages/LobbyPage';
import { MrWhiteGuessPage } from './pages/MrWhiteGuessPage';
import { ResultPage } from './pages/ResultPage';
import { VotingPage } from './pages/VotingPage';
import { WordRevealPage } from './pages/WordRevealPage';
import { useGameStore } from './store/useGameStore';

export default function App() {
  const { gameState, initSocketListeners } = useGameStore();

  useEffect(() => {
    initSocketListeners();
  }, [initSocketListeners]);

  useEffect(() => {
    const onGlobalClick = (e) => {
      const btn = e.target?.closest?.('button');
      if (btn && !btn.disabled) sound.click();
    };
    document.addEventListener('click', onGlobalClick, true);
    return () => document.removeEventListener('click', onGlobalClick, true);
  }, []);

  const phaseKey = gameState?.phase ?? 'HOME';

  const renderPage = () => {
    if (!gameState) return <HomePage />;
    switch (gameState.phase) {
      case 'LOBBY':
        return <LobbyPage />;
      case 'WORD_REVEAL':
        return <WordRevealPage />;
      case 'CLUE_TURN':
        return <ClueTurnPage />;
      case 'VOTING':
        return <VotingPage />;
      case 'MR_WHITE_GUESS':
        return <MrWhiteGuessPage />;
      case 'RESULT':
        return <ResultPage />;
      default:
        return <HomePage />;
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg-table)] text-[var(--ink-primary)]">
      <AnimatePresence mode="wait">
        <motion.main
          key={phaseKey}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.2 }}
        >
          {renderPage()}
        </motion.main>
      </AnimatePresence>
      <RulesModal />
    </div>
  );
}
