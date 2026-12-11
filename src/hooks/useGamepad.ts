import { useEffect } from 'react';
import { MAX_STORY, MIN_STORY, type ActiveTool, type StoryLevel } from '../game/constructionRules';
import { useGameStore } from '../state/gameStore';

export const GAMEPAD_DEADZONE = 0.15;

export function applyDeadzone(raw: number, deadzone = GAMEPAD_DEADZONE): number {
  if (!Number.isFinite(raw)) return 0;
  const abs = Math.abs(raw);
  if (abs <= deadzone) return 0;
  const scaled = (abs - deadzone) / (1 - deadzone);
  return Math.max(-1, Math.min(1, raw < 0 ? -scaled : scaled));
}

export function useGamepad(params: {
  moveStickRef: React.MutableRefObject<{ x: number; y: number }>;
  lookStickRef: React.MutableRefObject<{ x: number; y: number }>;
  onPrimaryAction: () => void;
  onRotateTool: () => void;
  onSelectTool: (tool: ActiveTool) => void;
  onToggleCutaway: () => void;
  onSelectStory: (story: StoryLevel) => void;
}) {
  const {
    moveStickRef,
    lookStickRef,
    onPrimaryAction,
    onRotateTool,
    onSelectTool,
    onToggleCutaway,
    onSelectStory,
  } = params;

  useEffect(() => {
    if (typeof navigator === 'undefined' || typeof navigator.getGamepads !== 'function') {
      return;
    }

    let rafId = 0;
    const prevPressed: boolean[] = [];

    const poll = () => {
      const pads = navigator.getGamepads();
      const pad = pads?.[0] ?? null;

      if (pad && pad.connected) {
        const lx = applyDeadzone(pad.axes[0] ?? 0);
        const ly = applyDeadzone(-(pad.axes[1] ?? 0));
        const rx = applyDeadzone(pad.axes[2] ?? 0);
        const ry = applyDeadzone(pad.axes[3] ?? 0);

        moveStickRef.current.x = lx;
        moveStickRef.current.y = ly;
        lookStickRef.current.x = rx;
        lookStickRef.current.y = ry;

        const justPressed = (idx: number) => {
          const down = Boolean(pad.buttons[idx]?.pressed);
          const was = Boolean(prevPressed[idx]);
          prevPressed[idx] = down;
          return down && !was;
        };

        const store = useGameStore.getState();

        if (justPressed(9)) {
          if (store.screenState === 'playing') {
            store.setScreenState('paused');
          } else if (store.screenState === 'paused') {
            store.setScreenState('playing');
          }
        }

        if (store.screenState === 'playing') {
          if (justPressed(0)) onPrimaryAction();
          if (justPressed(1)) onRotateTool();
          if (justPressed(2)) onSelectTool('demolish');
          if (justPressed(3)) onToggleCutaway();
          if (justPressed(4)) {
            onSelectStory(Math.max(MIN_STORY, store.gameState.activeStory - 1));
          }
          if (justPressed(5)) {
            onSelectStory(Math.min(MAX_STORY, store.gameState.activeStory + 1));
          }
        } else {
          // Keep button edges synced while paused
          for (let i = 0; i < 6; i++) {
            prevPressed[i] = Boolean(pad.buttons[i]?.pressed);
          }
        }
      }

      rafId = requestAnimationFrame(poll);
    };

    rafId = requestAnimationFrame(poll);
    return () => cancelAnimationFrame(rafId);
  }, [
    moveStickRef,
    lookStickRef,
    onPrimaryAction,
    onRotateTool,
    onSelectTool,
    onToggleCutaway,
    onSelectStory,
  ]);
}
