"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type ReorderItem = { id: string; name: string };

type UseVerticalReorderOptions<T extends ReorderItem> = {
  items: T[];
  disabled?: boolean;
  onCommit: (nextItems: T[]) => void;
};

/**
 * Reordenamiento vertical accesible por arrastre con Pointer Events (modern-web-guidance):
 * - Usa un mango dedicado (no toda la tarjeta) con pointer capture.
 * - Levanta el nodo real con translate + shadow y muestra una línea indicadora en el hueco.
 * - Soporta cancelación con Escape y auto-scroll en bordes del viewport.
 * - Anuncia cambios una sola vez en una región `role="status"`.
 */
export function useVerticalReorder<T extends ReorderItem>({
  items,
  disabled = false,
  onCommit,
}: UseVerticalReorderOptions<T>) {
  const listRef = useRef<HTMLDivElement | null>(null);
  const itemRefs = useRef<Map<string, HTMLElement>>(new Map());
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState("");

  const itemsRef = useRef(items);
  useEffect(() => {
    itemsRef.current = items;
  }, [items]);

  const onCommitRef = useRef(onCommit);
  useEffect(() => {
    onCommitRef.current = onCommit;
  }, [onCommit]);

  const dragStateRef = useRef<{
    id: string;
    fromIndex: number;
    pointerId: number;
    startClientY: number;
    startScrollY: number;
    lastClientY: number;
    targetIndex: number;
    handleEl: HTMLElement;
    itemEl: HTMLElement;
    rafId: number | null;
    lastFrameTime: number;
  } | null>(null);

  const registerItemRef = useCallback(
    (id: string) => (el: HTMLElement | null) => {
      if (el) {
        itemRefs.current.set(id, el);
      } else {
        itemRefs.current.delete(id);
      }
    },
    []
  );

  const clearDropMarker = useCallback(() => {
    const list = listRef.current;
    if (!list) return;
    list.removeAttribute("data-drop");
    list.style.removeProperty("--drop-x");
    list.style.removeProperty("--drop-y");
    list.style.removeProperty("--drop-w");
  }, []);

  const updateDropTarget = useCallback(
    (clientY: number) => {
      const state = dragStateRef.current;
      const list = listRef.current;
      if (!state || !list) return;

      const currentItems = itemsRef.current;
      const listRect = list.getBoundingClientRect();
      const clampedY = Math.max(listRect.top, Math.min(listRect.bottom, clientY));
      const yInList = clampedY - listRect.top;

      let insertIndex = currentItems.length;
      for (let i = 0; i < currentItems.length; i++) {
        const el = itemRefs.current.get(currentItems[i].id);
        if (!el) continue;
        const midpoint = el.offsetTop + el.offsetHeight / 2;
        if (yInList < midpoint) {
          insertIndex = i;
          break;
        }
      }

      state.targetIndex = insertIndex;

      // Omitir marcador cuando el destino coincide con el espacio actual del elemento.
      if (insertIndex === state.fromIndex || insertIndex === state.fromIndex + 1) {
        clearDropMarker();
        return;
      }

      let markerY = listRect.top;
      if (insertIndex === 0) {
        const firstEl = itemRefs.current.get(currentItems[0].id);
        markerY = firstEl ? firstEl.getBoundingClientRect().top - 5 : listRect.top;
      } else if (insertIndex >= currentItems.length) {
        const lastEl = itemRefs.current.get(currentItems[currentItems.length - 1].id);
        markerY = lastEl ? lastEl.getBoundingClientRect().bottom + 5 : listRect.bottom;
      } else {
        const prevEl = itemRefs.current.get(currentItems[insertIndex - 1].id);
        const nextEl = itemRefs.current.get(currentItems[insertIndex].id);
        if (prevEl && nextEl) {
          markerY = (prevEl.getBoundingClientRect().bottom + nextEl.getBoundingClientRect().top) / 2;
        }
      }

      list.setAttribute("data-drop", "true");
      list.style.setProperty("--drop-x", `${listRect.left}px`);
      list.style.setProperty("--drop-y", `${markerY}px`);
      list.style.setProperty("--drop-w", `${listRect.width}px`);
    },
    [clearDropMarker]
  );

  const finishDrag = useCallback(
    (commit: boolean) => {
      const state = dragStateRef.current;
      if (!state) return;
      dragStateRef.current = null;

      if (state.rafId !== null) {
        cancelAnimationFrame(state.rafId);
      }

      document.documentElement.classList.remove("is-dragging-reorder");
      state.itemEl.style.removeProperty("transform");
      state.itemEl.style.removeProperty("z-index");
      state.itemEl.style.removeProperty("pointer-events");
      clearDropMarker();

      if (state.handleEl.hasPointerCapture(state.pointerId)) {
        try {
          state.handleEl.releasePointerCapture(state.pointerId);
        } catch {
          // El navegador ya liberó la captura.
        }
      }

      setDraggingId(null);

      if (!commit) {
        setStatusMessage("Reordenamiento cancelado.");
        return;
      }

      const currentItems = itemsRef.current;
      const { fromIndex, targetIndex } = state;
      const destinationIndex = targetIndex > fromIndex ? targetIndex - 1 : targetIndex;

      if (destinationIndex === fromIndex || destinationIndex < 0 || destinationIndex >= currentItems.length) {
        return;
      }

      const next = [...currentItems];
      const [moved] = next.splice(fromIndex, 1);
      next.splice(destinationIndex, 0, moved);

      setStatusMessage(`${moved.name} movido a la posición ${destinationIndex + 1} de ${next.length}.`);
      onCommitRef.current(next);
    },
    [clearDropMarker]
  );

  useEffect(() => {
    function handlePointerMove(event: PointerEvent) {
      const state = dragStateRef.current;
      if (!state || event.pointerId !== state.pointerId) return;

      state.lastClientY = event.clientY;
      const scrollDelta = window.scrollY - state.startScrollY;
      const deltaY = event.clientY - state.startClientY + scrollDelta;
      state.itemEl.style.transform = `translate3d(0, ${deltaY}px, 0) scale(1.015)`;
      updateDropTarget(event.clientY);
    }

    function handlePointerUp(event: PointerEvent) {
      const state = dragStateRef.current;
      if (!state || event.pointerId !== state.pointerId) return;
      finishDrag(true);
    }

    function handlePointerCancel(event: PointerEvent) {
      const state = dragStateRef.current;
      if (!state || event.pointerId !== state.pointerId) return;
      finishDrag(false);
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && dragStateRef.current) {
        event.preventDefault();
        finishDrag(false);
      }
    }

    document.addEventListener("pointermove", handlePointerMove);
    document.addEventListener("pointerup", handlePointerUp);
    document.addEventListener("pointercancel", handlePointerCancel);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("pointermove", handlePointerMove);
      document.removeEventListener("pointerup", handlePointerUp);
      document.removeEventListener("pointercancel", handlePointerCancel);
      document.removeEventListener("keydown", handleKeyDown);
      if (dragStateRef.current) {
        finishDrag(false);
      }
    };
  }, [finishDrag, updateDropTarget]);

  const startAutoScroll = useCallback(() => {
    const step = (now: number) => {
      const state = dragStateRef.current;
      if (!state) return;

      const dt = Math.min(32, now - state.lastFrameTime) / 16;
      state.lastFrameTime = now;

      const edgeZone = Math.min(96, window.innerHeight * 0.18);
      let velocity = 0;

      if (state.lastClientY < edgeZone) {
        velocity = -Math.ceil(((edgeZone - state.lastClientY) / edgeZone) * 14);
      } else if (state.lastClientY > window.innerHeight - edgeZone) {
        velocity = Math.ceil(((state.lastClientY - (window.innerHeight - edgeZone)) / edgeZone) * 14);
      }

      if (velocity !== 0) {
        const before = window.scrollY;
        window.scrollBy(0, velocity * dt);
        if (window.scrollY !== before) {
          const scrollDelta = window.scrollY - state.startScrollY;
          const deltaY = state.lastClientY - state.startClientY + scrollDelta;
          state.itemEl.style.transform = `translate3d(0, ${deltaY}px, 0) scale(1.015)`;
          updateDropTarget(state.lastClientY);
        }
      }

      state.rafId = requestAnimationFrame(step);
    };

    if (dragStateRef.current) {
      dragStateRef.current.lastFrameTime = performance.now();
      dragStateRef.current.rafId = requestAnimationFrame(step);
    }
  }, [updateDropTarget]);

  const onHandlePointerDown = useCallback(
    (id: string, index: number) => (event: React.PointerEvent<HTMLButtonElement>) => {
      if (disabled || event.button !== 0 || dragStateRef.current) return;
      const itemEl = itemRefs.current.get(id);
      if (!itemEl) return;

      event.preventDefault();
      const handleEl = event.currentTarget;
      handleEl.setPointerCapture(event.pointerId);

      dragStateRef.current = {
        id,
        fromIndex: index,
        pointerId: event.pointerId,
        startClientY: event.clientY,
        startScrollY: window.scrollY,
        lastClientY: event.clientY,
        targetIndex: index,
        handleEl,
        itemEl,
        rafId: null,
        lastFrameTime: performance.now(),
      };

      document.documentElement.classList.add("is-dragging-reorder");
      itemEl.style.zIndex = "40";
      itemEl.style.pointerEvents = "none";
      itemEl.style.transform = "translate3d(0, 0, 0) scale(1.015)";

      setDraggingId(id);
      startAutoScroll();
    },
    [disabled, startAutoScroll]
  );

  const moveByStep = useCallback(
    (index: number, direction: "up" | "down") => {
      if (disabled) return;
      const currentItems = itemsRef.current;
      const targetIndex = direction === "up" ? index - 1 : index + 1;
      if (targetIndex < 0 || targetIndex >= currentItems.length) return;

      const next = [...currentItems];
      [next[index], next[targetIndex]] = [next[targetIndex], next[index]];
      setStatusMessage(
        `${currentItems[index].name} movido a la posición ${targetIndex + 1} de ${next.length}.`
      );
      onCommitRef.current(next);
    },
    [disabled]
  );

  return {
    listRef,
    registerItemRef,
    draggingId,
    statusMessage,
    onHandlePointerDown,
    moveByStep,
  };
}
