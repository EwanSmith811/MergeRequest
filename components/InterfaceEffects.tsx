'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

export function InterfaceEffects() {
  const pathname = usePathname();

  useEffect(() => {
    const root = document.documentElement;
    const finePointer = window.matchMedia('(pointer: fine)');
    let frame = 0;

    const moveAmbientLight = (event: PointerEvent) => {
      if (!finePointer.matches) return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        root.style.setProperty('--cursor-x', `${event.clientX}px`);
        root.style.setProperty('--cursor-y', `${event.clientY}px`);
      });
    };

    const surfaces = Array.from(document.querySelectorAll<HTMLElement>('[data-motion-surface]'));
    const cleanups = surfaces.map((surface) => {
      const move = (event: PointerEvent) => {
        if (!finePointer.matches) return;
        const bounds = surface.getBoundingClientRect();
        const x = event.clientX - bounds.left;
        const y = event.clientY - bounds.top;
        const tiltX = ((y / bounds.height) - 0.5) * -2.2;
        const tiltY = ((x / bounds.width) - 0.5) * 2.2;
        surface.style.setProperty('--surface-x', `${x}px`);
        surface.style.setProperty('--surface-y', `${y}px`);
        surface.style.setProperty('--tilt-x', `${tiltX}deg`);
        surface.style.setProperty('--tilt-y', `${tiltY}deg`);
      };
      const leave = () => {
        surface.style.setProperty('--tilt-x', '0deg');
        surface.style.setProperty('--tilt-y', '0deg');
      };
      surface.addEventListener('pointermove', move);
      surface.addEventListener('pointerleave', leave);
      return () => {
        surface.removeEventListener('pointermove', move);
        surface.removeEventListener('pointerleave', leave);
      };
    });

    document.body.dataset.routeReady = 'false';
    const readyFrame = requestAnimationFrame(() => { document.body.dataset.routeReady = 'true'; });
    window.addEventListener('pointermove', moveAmbientLight, { passive: true });

    return () => {
      cancelAnimationFrame(frame);
      cancelAnimationFrame(readyFrame);
      cleanups.forEach((cleanup) => cleanup());
      window.removeEventListener('pointermove', moveAmbientLight);
    };
  }, [pathname]);

  return null;
}
