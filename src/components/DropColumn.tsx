
import type { ReactNode } from "react";
import { useDroppable } from "@dnd-kit/react";

type DropColumnProps = {
  id: string;
  children: ReactNode;
};

export default function DropColumn({
  id,
  children,
}: DropColumnProps) {
  const { ref, isDropTarget } = useDroppable({
    id: `column-${id}`,
    accept: "task",
  });

  return (
    <div
      ref={ref}
      className={`h-full rounded-2xl transition-colors ${
        isDropTarget ? "bg-indigo-50 ring-2 ring-indigo-400" : ""
      }`}
    >
      {children}
    </div>
  );
}
