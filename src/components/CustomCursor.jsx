import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';

export function CustomCursor({ enabled = true }) {
  const [isVisible, setIsVisible] = useState(true);
  const [isHovering, setIsHovering] = useState(false);
  const [isClicking, setIsClicking] = useState(false);
  const cursorRef = useRef(null);
  const dotRef = useRef(null);
  const ringRef = useRef(null);
  const localMousePos = useRef({ x: 0, y: 0 });
  const currentPos = useRef({ x: 0, y: 0 });

  useEffect(() => {
    if (!enabled) return;

    const handleMouseMove = (e) => {
      localMousePos.current.x = e.clientX;
      localMousePos.current.y = e.clientY;
    };

    const handleMouseDown = () => setIsClicking(true);
    const handleMouseUp = () => setIsClicking(false);

    const handleMouseEnter = () => setIsVisible(true);
    const handleMouseLeave = () => setIsVisible(false);

    const handleHoverStart = () => setIsHovering(true);
    const handleHoverEnd = () => setIsHovering(false);

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mouseup', handleMouseUp);
    document.addEventListener('mouseenter', handleMouseEnter);
    document.addEventListener('mouseleave', handleMouseLeave);

    // Add hover listeners to interactive elements (only if elements exist)
    const interactiveElements = document.querySelectorAll(
      'a, button, [role="button"], input, textarea, select, .magnetic-btn, [data-cursor-hover]'
    );
    interactiveElements.forEach(el => {
      if (el) {
        el.addEventListener('mouseenter', handleHoverStart);
        el.addEventListener('mouseleave', handleHoverEnd);
      }
    });

    // Smooth cursor following using requestAnimationFrame
    let rafId;
    let lastTime = performance.now();
    const animate = (now) => {
      const delta = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;

      const factor = Math.min(delta * 20, 1);
      currentPos.current.x += (localMousePos.current.x - currentPos.current.x) * factor;
      currentPos.current.y += (localMousePos.current.y - currentPos.current.y) * factor;

      if (cursorRef.current) {
        cursorRef.current.style.transform = `translate(${currentPos.current.x}px, ${currentPos.current.y}px) translate(-50%, -50%)`;
      }
      rafId = requestAnimationFrame(animate);
    };
    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mouseup', handleMouseUp);
      document.removeEventListener('mouseenter', handleMouseEnter);
      document.removeEventListener('mouseleave', handleMouseLeave);
      interactiveElements.forEach(el => {
        el.removeEventListener('mouseenter', handleHoverStart);
        el.removeEventListener('mouseleave', handleHoverEnd);
      });
    };
  }, [enabled]);

  if (!enabled || typeof window === 'undefined' || window.matchMedia('(pointer: coarse)').matches) {
    return null;
  }

  return (
    <div
      ref={cursorRef}
      className={`custom-cursor ${isHovering ? 'hover' : ''} ${isClicking ? 'click' : ''} ${!isVisible ? 'hidden' : ''}`}
      style={{
        transform: `translate(${currentPos.current.x}px, ${currentPos.current.y}px) translate(-50%, -50%)`,
        opacity: isVisible ? 1 : 0,
        pointerEvents: 'none',
        zIndex: 9999,
      }}
      aria-hidden="true"
    >
      <div
        ref={dotRef}
        className="custom-cursor-dot"
        style={{
          width: isHovering ? '40px' : '12px',
          height: isHovering ? '40px' : '12px',
          transform: isHovering ? 'translate(-50%, -50%)' : 'translate(-50%, -50%)',
        }}
      />
      <div
        ref={ringRef}
        className="custom-cursor-ring"
        style={{
          width: isHovering ? '50px' : '24px',
          height: isHovering ? '50px' : '24px',
          transform: isHovering ? 'translate(-50%, -50%) scale(0)' : 'translate(-50%, -50%)',
          opacity: isHovering ? 0 : 0.5,
        }}
      />
    </div>
  );
}

// Magnetic button hook
export function useMagnetic(ref, strength = 0.3) {
  useEffect(() => {
    let rafId;
    const update = () => {
      if (ref.current) {
        const rect = ref.current.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;

        const distX = globalMousePos.x - centerX;
        const distY = globalMousePos.y - centerY;
        const distance = Math.sqrt(distX * distX + distY * distY);
        const maxDistance = Math.max(rect.width, rect.height) * 1.5;

        if (distance < maxDistance) {
          const force = (1 - distance / maxDistance) * strength;
          gsap.to(ref.current, {
            x: distX * force,
            y: distY * force,
            duration: 0.3,
            ease: 'power2.out',
          });
        } else {
          gsap.to(ref.current, {
            x: 0,
            y: 0,
            duration: 0.5,
            ease: 'elastic.out(1, 0.5)',
          });
        }
      }
      rafId = requestAnimationFrame(update);
    };
    rafId = requestAnimationFrame(update);
    return () => cancelAnimationFrame(rafId);
  }, [ref, strength]);
}

// Global mouse position for magnetic effect
const globalMousePos = { x: 0, y: 0 };
if (typeof window !== 'undefined') {
  window.addEventListener('mousemove', (e) => {
    globalMousePos.x = e.clientX;
    globalMousePos.y = e.clientY;
  });
}