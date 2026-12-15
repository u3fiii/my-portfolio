import { useEffect, useRef } from "react";
import { useLenis } from "../../hooks/useLenis.jsx";

const nativeGestures = [
  "input", "textarea", "select", "[contenteditable]",
  ".pindo-address-map", ".pindo-journey-demo[data-playing]",
].join(", ");

function findScrollTargets(target, phone) {
  let horizontal;
  let vertical;

  for (let node = target; node && node !== phone; node = node.parentElement) {
    const { overflowX, overflowY } = getComputedStyle(node);
    if (!horizontal && /^(auto|scroll)$/.test(overflowX) && node.scrollWidth > node.clientWidth + 1) {
      horizontal = node;
    }
    const dragOnly = node.hasAttribute("data-drag-scroll-only") && overflowY === "hidden";
    if (!vertical && (/^(auto|scroll)$/.test(overflowY) || dragOnly) && node.scrollHeight > node.clientHeight + 1) {
      vertical = node;
    }
    if (horizontal && vertical) break;
  }

  return { horizontal, vertical };
}

export default function usePhoneDragScroll(enabled, expanded) {
  const ref = useRef(null);
  const drag = useRef(null);
  const suppressClick = useRef(false);
  const lenis = useLenis();

  useEffect(() => {
    const phone = ref.current;
    if (!enabled || !phone) return;

    function forwardWheel(event) {
      if (event.ctrlKey || event.metaKey) return;
      if (event.cancelable) event.preventDefault();
      event.stopPropagation();
      if (expanded) return;

      const { deltaMode } = event;
      const unit = deltaMode === 1 ? 16 : deltaMode === 2 ? window.innerHeight : 1;
      const delta = event.deltaY * unit;
      if (!delta) return;

      if (lenis) {
        const { duration, easing, lerp } = lenis.options;
        // Accumulate wheel input against the pending destination while Lenis catches up.
        lenis.scrollTo(lenis.targetScroll + delta, { programmatic: false, duration, easing, lerp });
      } else {
        window.scrollBy({ top: delta, behavior: "instant" });
      }
    }

    phone.addEventListener("wheel", forwardWheel, { capture: true, passive: false });
    return () => phone.removeEventListener("wheel", forwardWheel, true);
  }, [enabled, expanded, lenis]);

  function endDrag(event) {
    const current = drag.current;
    if (!current || current.pointer !== event.pointerId) return;
    current.node?.removeAttribute("data-phone-dragging");
    drag.current = null;
  }

  useEffect(() => {
    if (!enabled) return;

    function onPointerMove(event) {
      const current = drag.current;
      if (!current || current.pointer !== event.pointerId) return;
      if (!(event.buttons & 1)) {
        endDrag(event);
        return;
      }

      const dx = event.clientX - current.x;
      const dy = event.clientY - current.y;
      if (!current.node) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) < 5) return;
        const horizontal = Math.abs(dx) > Math.abs(dy);
        const node = horizontal ? current.horizontal : current.vertical;
        if (!node) {
          endDrag(event);
          return;
        }

        current.node = node;
        current.axis = horizontal ? "scrollLeft" : "scrollTop";
        const rect = node.getBoundingClientRect();
        current.scale = (horizontal ? rect.width / node.offsetWidth : rect.height / node.offsetHeight) || 1;
        current.position = node[current.axis];
        node.setAttribute("data-phone-dragging", "");
        suppressClick.current = true;
      }

      const { node, axis, scale } = current;
      const delta = axis === "scrollLeft" ? dx : dy;
      const position = current.position - delta / scale;
      if (delta) {
        node.scrollTo({
          [axis === "scrollLeft" ? "left" : "top"]: position,
          behavior: "instant",
        });
        // Keep fractional movement, but rebase at the edges so reversing never has a dead zone.
        const offset = node[axis];
        current.position = Math.abs(offset - position) < 1 ? position : offset;
        current.x = event.clientX;
        current.y = event.clientY;
      }
      event.preventDefault();
    }

    function stopDrag() {
      drag.current?.node?.removeAttribute("data-phone-dragging");
      drag.current = null;
    }

    window.addEventListener("pointermove", onPointerMove, { capture: true, passive: false });
    window.addEventListener("pointerup", endDrag, true);
    window.addEventListener("pointercancel", endDrag, true);
    window.addEventListener("blur", stopDrag);
    return () => {
      window.removeEventListener("pointermove", onPointerMove, true);
      window.removeEventListener("pointerup", endDrag, true);
      window.removeEventListener("pointercancel", endDrag, true);
      window.removeEventListener("blur", stopDrag);
      stopDrag();
    };
  }, [enabled]);

  function onPointerDown(event) {
    if (event.pointerType !== "mouse" || event.button !== 0) return;
    endDrag(event);
    suppressClick.current = false;
    if (event.target.closest(nativeGestures)) return;

    const { horizontal, vertical } = findScrollTargets(event.target, event.currentTarget);
    if (!horizontal && !vertical) return;
    drag.current = { horizontal, vertical, x: event.clientX, y: event.clientY, pointer: event.pointerId };
  }

  return {
    ref,
    handlers: enabled ? {
      onPointerDownCapture: onPointerDown,
      onDragStartCapture(event) {
        if (drag.current) event.preventDefault();
      },
      onClickCapture(event) {
        if (!suppressClick.current || event.detail === 0) return;
        suppressClick.current = false;
        event.preventDefault();
        event.stopPropagation();
      },
    } : {},
  };
}
