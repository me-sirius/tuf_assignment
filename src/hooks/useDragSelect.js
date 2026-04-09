import { useState, useCallback, useRef } from "react";

export function useDragSelect(calendarDays, onRangeChange) {
  const [isDragging, setIsDragging] = useState(false);
  const [dragStartDate, setDragStartDate] = useState(null);
  const [dragEndDate, setDragEndDate] = useState(null);
  const dragRef = useRef(null);

  const handleMouseDown = useCallback(
    (date) => {
      setIsDragging(true);
      setDragStartDate(date);
      setDragEndDate(date);
      onRangeChange(date, date);
    },
    [onRangeChange]
  );

  const handleMouseEnter = useCallback(
    (date) => {
      if (isDragging) {
        setDragEndDate(date);
        if (dragStartDate) {
          const start = new Date(Math.min(dragStartDate, date));
          const end = new Date(Math.max(dragStartDate, date));
          onRangeChange(start, end);
        }
      }
    },
    [isDragging, dragStartDate, onRangeChange]
  );

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  // Global mouse up to stop dragging even outside component
  const handleGlobalMouseUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  return {
    isDragging,
    dragStartDate,
    dragEndDate,
    handlers: {
      onMouseDown: handleMouseDown,
      onMouseEnter: handleMouseEnter,
      onMouseUp: handleMouseUp,
    },
    globalHandlers: {
      onMouseUp: handleGlobalMouseUp,
    },
  };
}