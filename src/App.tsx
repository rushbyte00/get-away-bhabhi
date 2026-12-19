import { useCallback, useEffect } from "react";
import { GameOverScreen } from "./components/GameOverScreen";
import { GameScreen } from "./components/GameScreen";
import { MenuScreen } from "./components/MenuScreen";
import { RulesModal } from "./components/RulesModal";
import { useGame } from "./hooks/useGame";

export default function App() {
  const game = useGame();
  const { state } = game;

  const onPlay = useCallback(
    (id: string) => {
      game.playCard(id);
    },
    [game.playCard],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (game.showQuit) {
        game.setShowQuit(false);
        return;
      }
      if (game.showRules) game.setShowRules(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [game.showRules, game.showQuit, game.setShowRules, game.setShowQuit]);

  return (
    <div className="app-root">
      {state.screen === "menu" && (
        <MenuScreen
          playerName={state.humanName}
          playerCount={state.playerCount}
          difficulty={state.difficulty}
          onStart={game.startGame}
          onRules={() => game.setShowRules(true)}
          onSetDifficulty={game.setDifficulty}
          onSetAiSpeed={game.setAiSpeed}
          aiSpeed={state.aiSpeed}
          soundEnabled={state.soundEnabled}
          onToggleSound={game.toggleSound}
        />
      )}

      {state.screen === "playing" && (
        <GameScreen
          state={state}
          playableIds={game.playableIds}
          isHumanTurn={game.isHumanTurn}
          shakeId={game.shakeId}
          hintId={game.hintId}
          onPlay={onPlay}
          onHint={game.hint}
          onRules={() => game.setShowRules(true)}
          onSound={game.toggleSound}
          onQuit={() => game.setShowQuit(true)}
        />
      )}

      {state.screen === "gameover" && (
        <GameOverScreen
          players={state.players}
          bhabhiId={state.bhabhiId}
          onAgain={game.playAgain}
          onMenu={game.quitToMenu}
        />
      )}

      {game.showRules && <RulesModal onClose={() => game.setShowRules(false)} />}

      {game.showQuit && (
        <div className="modal-scrim" onClick={() => game.setShowQuit(false)}>
          <div className="modal-panel max-w-sm" onClick={(e) => e.stopPropagation()}>
            <h2 className="font-display text-2xl text-ivory">Leave the table?</h2>
            <p className="mt-2 text-sm text-ivory/60">
              This round will be abandoned. No score is recorded.
            </p>
            <div className="mt-6 flex gap-3">
              <button type="button" className="btn-gold flex-1" onClick={game.quitToMenu}>
                Quit
              </button>
              <button
                type="button"
                className="btn-ghost flex-1"
                onClick={() => game.setShowQuit(false)}
              >
                Keep playing
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
