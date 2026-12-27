import type { EventManager } from '@react-three/fiber';

/**
 * Inert event manager for R3F <Canvas>.
 *
 * None of the studio's 3D scenes rely on R3F pointer picking — orbit, slider and hover
 * interactions are wired with native DOM listeners on the canvas / wrapper. Using this
 * factory avoids an R3F v8 race in <Provider>: it calls `events.connect(divRef.current)`
 * before the wrapper ref is attached during a nested-root flush, which throws
 * "Cannot read properties of null (reading 'addEventListener')" and takes the page down.
 */
export function inertEvents(): EventManager<HTMLElement> {
  return {
    enabled: false,
    priority: 0,
    connected: undefined,
    handlers: undefined,
    compute() {},
    connect(target: HTMLElement) {
      this.connected = target ?? undefined;
    },
    disconnect() {
      this.connected = undefined;
    },
    update() {},
  };
}
