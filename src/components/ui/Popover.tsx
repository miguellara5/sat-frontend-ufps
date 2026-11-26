import React, { useState, useEffect, useCallback, useRef } from 'react';
import { createPortal } from 'react-dom';

export interface PopoverTriggerProps {
  open: boolean;
  toggle: (e?: React.MouseEvent) => void;
  close: () => void;
}

export interface PopoverContentProps {
  close: () => void;
}

export interface PopoverProps {
  /** Elemento disparador o función de renderizado */
  trigger: React.ReactNode | ((props: PopoverTriggerProps) => React.ReactNode);
  /** Contenido del popover o función de renderizado */
  children: React.ReactNode | ((props: PopoverContentProps) => React.ReactNode);
  /** Clases CSS aplicadas al contenedor del trigger */
  className?: string;
  /** Clases CSS aplicadas a la caja del popover */
  contentClassName?: string;
  /** Alineación horizontal: 'left', 'right' o 'auto' (detecta bordes de pantalla) */
  align?: 'left' | 'right' | 'auto';
  /** Si debe forzar que el ancho del menú coincida con el del trigger */
  matchTriggerWidth?: boolean;
  /** Ancho mínimo del popover */
  minWidth?: number | string;
  /** Estado abierto controlado opcional */
  open?: boolean;
  /** Callback al cambiar el estado de apertura */
  onOpenChange?: (open: boolean) => void;
  /** Si debe cerrarse automáticamente al hacer clic dentro del contenido */
  closeOnInsideClick?: boolean;
  /** Deshabilita la apertura del popover */
  disabled?: boolean;
}

export function Popover({
  trigger,
  children,
  className = '',
  contentClassName = '',
  align = 'auto',
  matchTriggerWidth = false,
  minWidth,
  open: controlledOpen,
  onOpenChange,
  closeOnInsideClick = false,
  disabled = false,
}: PopoverProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  const isControlled = controlledOpen !== undefined;
  const isOpen = isControlled ? controlledOpen : internalOpen;

  const setOpen = useCallback(
    (value: boolean | ((prev: boolean) => boolean)) => {
      const next = typeof value === 'function' ? value(isOpen) : value;
      if (!isControlled) {
        setInternalOpen(next);
      }
      onOpenChange?.(next);
    },
    [isControlled, isOpen, onOpenChange]
  );

  const toggle = useCallback(
    (e?: React.MouseEvent) => {
      e?.stopPropagation();
      if (disabled) return;
      setOpen((prev) => !prev);
    },
    [disabled, setOpen]
  );

  const close = useCallback(() => {
    setOpen(false);
  }, [setOpen]);

  const [coords, setCoords] = useState<{
    top?: number;
    bottom?: number;
    left: number;
    width?: number;
    maxHeight: number;
  } | null>(null);

  const triggerRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const updatePosition = useCallback(() => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const padding = 8;
    const margin = 4;
    const estimatedHeight = 260;
    const menuEl = menuRef.current;
    const popoverWidth = menuEl?.offsetWidth || (matchTriggerWidth ? rect.width : 224);

    // Si el disparador sale de la pantalla por scroll, cerrar
    if (rect.bottom < 0 || rect.top > window.innerHeight) {
      setOpen(false);
      return;
    }

    // Posicionamiento horizontal
    let left = rect.left;
    if (align === 'right') {
      left = rect.right - popoverWidth;
    } else if (align === 'left') {
      left = rect.left;
    } else {
      // 'auto': evitar desborde a la derecha
      if (rect.left + popoverWidth > window.innerWidth - padding) {
        left = Math.max(padding, window.innerWidth - popoverWidth - padding);
      }
    }

    // Asegurar que no se salga del margen izquierdo o derecho
    if (left < padding) left = padding;
    if (left + popoverWidth > window.innerWidth - padding) {
      left = Math.max(padding, window.innerWidth - popoverWidth - padding);
    }

    // Posicionamiento vertical (abrir hacia arriba si no cabe abajo)
    const spaceBelow = window.innerHeight - rect.bottom - padding;
    const spaceAbove = rect.top - padding;

    if (spaceBelow < estimatedHeight && spaceAbove > spaceBelow) {
      setCoords({
        bottom: window.innerHeight - rect.top + margin,
        left,
        width: matchTriggerWidth ? rect.width : undefined,
        maxHeight: Math.min(320, Math.max(120, spaceAbove)),
      });
    } else {
      setCoords({
        top: rect.bottom + margin,
        left,
        width: matchTriggerWidth ? rect.width : undefined,
        maxHeight: Math.min(320, Math.max(120, spaceBelow)),
      });
    }
  }, [align, matchTriggerWidth, setOpen]);

  // Actualizar posición y escuchar scroll / resize
  useEffect(() => {
    if (!isOpen) return;
    // La posición del popover depende de medidas del DOM (trigger y menú), que solo existen tras el montaje.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    updatePosition();

    const handleScroll = (e: Event) => {
      // Ignorar scroll si ocurre dentro del propio contenido del popover
      if (menuRef.current && menuRef.current.contains(e.target as Node)) {
        return;
      }
      updatePosition();
    };

    const handleResize = () => {
      updatePosition();
    };

    window.addEventListener('scroll', handleScroll, true);
    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('scroll', handleScroll, true);
      window.removeEventListener('resize', handleResize);
    };
  }, [isOpen, updatePosition]);

  // Observar cambios de tamaño del trigger (por ejemplo, chips que se añaden o quitan)
  useEffect(() => {
    if (!isOpen || !triggerRef.current) return;
    const observer = new ResizeObserver(() => {
      updatePosition();
    });
    observer.observe(triggerRef.current);
    return () => observer.disconnect();
  }, [isOpen, updatePosition]);

  // Cerrar al hacer clic fuera o presionar Escape
  useEffect(() => {
    if (!isOpen) return;
    const onClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        triggerRef.current && !triggerRef.current.contains(target) &&
        menuRef.current && !menuRef.current.contains(target)
      ) {
        close();
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
    };

    document.addEventListener('mousedown', onClickOutside);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onClickOutside);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, close]);

  const handleWrapperClick = () => {
    if (disabled) return;
    if (!isOpen) {
      updatePosition();
    }
    setOpen((prev) => !prev);
  };

  return (
    <div
      ref={triggerRef}
      className={`inline-block ${className}`}
      onClick={handleWrapperClick}
    >
      {typeof trigger === 'function' ? trigger({ open: isOpen, toggle, close }) : trigger}

      {isOpen && coords && createPortal(
        <div
          ref={menuRef}
          onClick={(e) => {
            if (closeOnInsideClick) {
              close();
            } else {
              e.stopPropagation();
            }
          }}
          style={{
            position: 'fixed',
            top: coords.top !== undefined ? `${coords.top}px` : undefined,
            bottom: coords.bottom !== undefined ? `${coords.bottom}px` : undefined,
            left: `${coords.left}px`,
            width: coords.width ? `${coords.width}px` : undefined,
            minWidth: minWidth,
            maxHeight: `${coords.maxHeight}px`,
          }}
          className={`z-[100] bg-white rounded-xl border border-gray-200 shadow-xl py-1 overflow-auto animate-in fade-in zoom-in-95 duration-100 ${contentClassName}`}
        >
          {typeof children === 'function' ? children({ close }) : children}
        </div>,
        document.body
      )}
    </div>
  );
}

export default Popover;
