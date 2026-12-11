import React, { useRef, useState } from 'react';

interface TouchWalkJoystickProps {
  visible: boolean;
  stickRef: React.MutableRefObject<{ x: number; y: number }>;
}

export const TouchWalkJoystick: React.FC<TouchWalkJoystickProps> = ({ visible, stickRef }) => {
  const baseRef = useRef<HTMLDivElement | null>(null);
  const [knobOffset, setKnobOffset] = useState({ x: 0, y: 0 });
  const activePointerRef = useRef<number | null>(null);

  if (!visible) return null;

  const MAX_RADIUS = 34;

  const updateStick = (clientX: number, clientY: number) => {
    const el = baseRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > MAX_RADIUS) {
      dx = (dx / dist) * MAX_RADIUS;
      dy = (dy / dist) * MAX_RADIUS;
    }
    setKnobOffset({ x: dx, y: dy });
    // +x = strafe right, +y (upward drag) = move forward (-dy)
    stickRef.current.x = dx / MAX_RADIUS;
    stickRef.current.y = -dy / MAX_RADIUS;
  };

  const resetStick = () => {
    activePointerRef.current = null;
    setKnobOffset({ x: 0, y: 0 });
    stickRef.current.x = 0;
    stickRef.current.y = 0;
  };

  return (
    <div
      ref={baseRef}
      role="application"
      aria-label="Virtual walk joystick"
      onPointerDown={(e) => {
        e.stopPropagation();
        activePointerRef.current = e.pointerId;
        e.currentTarget.setPointerCapture(e.pointerId);
        updateStick(e.clientX, e.clientY);
      }}
      onPointerMove={(e) => {
        if (activePointerRef.current !== e.pointerId) return;
        e.stopPropagation();
        updateStick(e.clientX, e.clientY);
      }}
      onPointerUp={(e) => {
        if (activePointerRef.current !== e.pointerId) return;
        e.stopPropagation();
        resetStick();
      }}
      onPointerCancel={resetStick}
      className="fixed bottom-20 left-6 z-20 pointer-events-auto w-24 h-24 rounded-full bg-[#161c24]/80 border-2 border-[#d4a36a]/55 flex items-center justify-center touch-none shadow-xl"
    >
      <div
        className="w-11 h-11 rounded-full bg-[#d4a36a] border border-white/40 shadow-md pointer-events-none"
        style={{
          transform: `translate3d(${knobOffset.x.toFixed(1)}px, ${knobOffset.y.toFixed(1)}px, 0)`,
        }}
      />
    </div>
  );
};
