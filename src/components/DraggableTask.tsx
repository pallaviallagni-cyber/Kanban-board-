
import type { ReactNode } from "react";
import { useDraggable } from "@dnd-kit/react";

type DraggableTaskProps = {
  id: number;
  children: ReactNode;
};

export default function DraggableTask({
  id,
  children,
}: DraggableTaskProps) {
  const { ref, isDragging } = useDraggable({
    id: `task-${id}`,
    type: "task",
  });

  return (
    <div
      ref={ref}
      className={`touch-none ${
        isDragging ? "opacity-40" : "opacity-100"
      }`}
    >
      {children}
    </div>
  );
}
