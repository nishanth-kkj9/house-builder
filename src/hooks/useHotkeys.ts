import { useEffect } from 'react';
import {
  MAX_STORY,
  MIN_STORY,
  getPhaseParts,
  type ActiveTool,
  type StoryLevel,
} from '../game/constructionRules';
import { useGameStore } from '../state/gameStore';
import { DEFAULT_KEYMAP } from '../state/settings';

export function useHotkeys(params: {
  cloudModalOpen: boolean;
  onCloseCloudModal: () => void;
  onStartGame: () => void;
  onCancelMove: () => void;
  onToggleDock: () => void;
  onToggleMute: () => void;
  onCycleLighting: () => void;
  onToggleCutaway: () => void;
  onToggleWalkMode: () => void;
  onFocusLot: () => void;
  onSelectTool: (tool: ActiveTool) => void;
  onRotateTool: () => void;
  onUndoSandbox: () => void;
  onRedoSandbox: () => void;
  onSelectStory: (story: StoryLevel) => void;
}) {
  const {
    cloudModalOpen,
    onCloseCloudModal,
    onStartGame,
    onCancelMove,
    onToggleDock,
    onToggleMute,
    onCycleLighting,
    onToggleCutaway,
    onToggleWalkMode,
    onFocusLot,
    onSelectTool,
    onRotateTool,
    onUndoSandbox,
    onRedoSandbox,
    onSelectStory,
  } = params;

  const keymap = useGameStore((s) => s.settings.keymap);

  useEffect(() => {
    const k = { ...DEFAULT_KEYMAP, ...keymap };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;

      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)
      ) {
        if (e.code === 'Escape') {
          target.blur();
        }
        return;
      }

      if (cloudModalOpen) {
        if (e.code === 'Escape') {
          e.preventDefault();
          onCloseCloudModal();
        }
        return;
      }

      const state = useGameStore.getState();
      const { screenState, movingPlacementId, gameState } = state;

      if (screenState === 'title') {
        if (e.code === 'Enter' || e.code === 'Space') {
          e.preventDefault();
          onStartGame();
        }
        return;
      }

      if (e.code === 'Escape' && movingPlacementId && screenState === 'playing') {
        e.preventDefault();
        onCancelMove();
        return;
      }

      if (e.code === 'Escape' && state.activeBlueprint && screenState === 'playing') {
        e.preventDefault();
        state.setActiveBlueprint(null);
        return;
      }

      if (e.code === 'Escape' && state.blueprintModalOpen) {
        e.preventDefault();
        state.setBlueprintModalOpen(false);
        return;
      }

      if (e.code === 'Escape' && state.settingsModalOpen) {
        e.preventDefault();
        state.setSettingsModalOpen(false);
        return;
      }

      if (e.code === 'Escape' || e.code === k.pause) {
        e.preventDefault();
        if (screenState === 'playing') {
          state.setMovingPlacementId(null);
          document.exitPointerLock?.();
          state.setScreenState('paused');
        } else if (screenState === 'paused') {
          state.setScreenState('playing');
        }
        return;
      }

      if (screenState !== 'playing') return;

      if (e.code === k.dock) {
        onToggleDock();
      } else if (e.code === k.mute) {
        onToggleMute();
      } else if (e.code === k.lighting) {
        onCycleLighting();
      } else if (e.code === k.cutaway) {
        onToggleCutaway();
      } else if (e.code === k.walk) {
        onToggleWalkMode();
      } else if (e.code === k.focus) {
        onFocusLot();
      } else if (e.code === k.move) {
        onSelectTool('move');
      } else if (e.code === k.demolish) {
        onSelectTool('demolish');
      } else if (e.code === k.rotate) {
        onRotateTool();
      } else if (e.code === 'KeyB') {
        state.setStressOverlay((prev) => !prev);
      } else if (e.code === k.undo) {
        e.preventDefault();
        if ((e.ctrlKey || e.metaKey) && e.shiftKey) {
          onRedoSandbox();
        } else {
          onUndoSandbox();
        }
      } else if (e.code === 'KeyY' && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        onRedoSandbox();
      } else if (e.code === 'BracketLeft') {
        onSelectStory(Math.max(MIN_STORY, gameState.activeStory - 1));
      } else if (e.code === 'BracketRight') {
        onSelectStory(Math.min(MAX_STORY, gameState.activeStory + 1));
      } else if (/^Digit[0-9]$/.test(e.code)) {
        const num = e.code.replace('Digit', '');
        const parts = getPhaseParts(gameState.currentPhase);
        const match = parts.find((p) => p.hotkey === num);
        if (match) onSelectTool(match.type);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    cloudModalOpen,
    keymap,
    onCloseCloudModal,
    onStartGame,
    onCancelMove,
    onToggleDock,
    onToggleMute,
    onCycleLighting,
    onToggleCutaway,
    onToggleWalkMode,
    onFocusLot,
    onSelectTool,
    onRotateTool,
    onUndoSandbox,
    onRedoSandbox,
    onSelectStory,
  ]);
}
