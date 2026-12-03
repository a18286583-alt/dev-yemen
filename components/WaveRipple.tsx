'use client';

import type { ReactNode } from 'react';
import { useCallback, useRef } from 'react';
import {
  triggerWaveFromEvent,
  triggerWaveOnElement,
  type WaveRippleOptions,
} from '@/lib/wave-ripple-fx';

export { triggerWaveFromEvent, triggerWaveOnElement };
export type { WaveRippleOptions, WaveRipplePreset, WaveRippleVariant } from '@/lib/wave-ripple-fx';

interface WaveRippleBoxProps {
  children: ReactNode;
  className?: string;
  triggerOnPointerDown?: boolean;
  waveOptions?: Omit<WaveRippleOptions, 'variant'>;
}

/**
 * Reusable wrapper container that enables WebGL liquid wave ripples on any element.
 * Children buttons (like Favorite stars) can trigger the parent container's wave via
 * `triggerWaveFromEvent(e)` thanks to `data-wave-container`, or set `triggerOnPointerDown`.
 */
export function WaveRippleBox({
  children,
  className = '',
  triggerOnPointerDown = false,
  waveOptions,
}: WaveRippleBoxProps) {
  const boxRef = useRef<HTMLDivElement | null>(null);

  return (
    <div
      ref={boxRef}
      data-wave-container="true"
      onPointerDown={
        triggerOnPointerDown
          ? (e) => {
              triggerWaveOnElement(
                boxRef.current,
                { clientX: e.clientX, clientY: e.clientY },
                waveOptions
              );
            }
          : undefined
      }
      className={`relative ${className}`}
    >
      {children}
    </div>
  );
}

/**
 * Reusable React hook to attach and programmatically trigger the WebGL wave ripple
 * on any container element ref.
 */
export function useWaveRipple<T extends HTMLElement = HTMLDivElement>(
  defaultOptions?: Omit<WaveRippleOptions, 'variant'>
) {
  const ref = useRef<T | null>(null);

  const triggerAtEvent = useCallback(
    (
      e?: { clientX: number; clientY: number } | null,
      overrideOptions?: Omit<WaveRippleOptions, 'variant'>
    ) => {
      triggerWaveOnElement(ref.current, e ?? null, {
        ...defaultOptions,
        ...overrideOptions,
      });
    },
    [defaultOptions]
  );

  const triggerCenter = useCallback(
    (overrideOptions?: Omit<WaveRippleOptions, 'variant'>) => {
      triggerWaveOnElement(ref.current, null, {
        ...defaultOptions,
        ...overrideOptions,
      });
    },
    [defaultOptions]
  );

  return {
    ref,
    triggerAtEvent,
    triggerCenter,
  };
}
