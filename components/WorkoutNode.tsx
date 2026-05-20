// frontend/components/WorkoutNode.tsx
"use client";

import { Handle, Position, NodeProps } from "@xyflow/react";
import { WorkoutNode as WorkoutNodeData } from "@/lib/api";

const STATUS_STYLES: Record<string, string> = {
    pending: "opacity-100",
    complete: "opacity-90 ring-2 ring-green-400",
    missed: "opacity-60 ring-2 ring-red-500",
    skipped: "opacity-40 ring-1 ring-gray-500",
    locked: "opacity-100 ring-2 ring-yellow-400",
};

const STATUS_ICONS: Record<string, string> = {
    pending: "",
    complete: "✅",
    missed: "❌",
    skipped: "⏭",
    locked: "🔒",
};

const DAY_NAMES = ["", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export default function WorkoutNode({ data, selected }: NodeProps) {
    const node = data as unknown as WorkoutNodeData;

    return (
        <div
            className={`
        relative px-3 py-2 rounded-lg border text-white text-xs
        min-w-[110px] max-w-[130px] cursor-pointer
        transition-all duration-150
        ${STATUS_STYLES[node.status] || "opacity-100"}
        ${selected
                    ? "border-white shadow-lg shadow-white/20 scale-105"
                    : "border-transparent hover:border-white/30"
                }
      `}
            style={{
                backgroundColor: node.color + "33",  // 20% opacity background
                borderColor: selected ? "white" : node.color + "88",
                boxShadow: selected
                    ? `0 0 16px ${node.color}66`
                    : `0 2px 8px ${node.color}33`,
            }}
        >
            {/* Handles for ReactFlow edges */}
            <Handle
                type="target"
                position={Position.Left}
                className="w-2! h-2! border-0!"
                style={{ backgroundColor: node.color }}
            />
            <Handle
                type="source"
                position={Position.Right}
                className="w-2! h-2! border-0!"
                style={{ backgroundColor: node.color }}
            />

            {/* Header: status icon + day */}
            <div className="flex items-center justify-between mb-1">
                <span className="text-gray-400 text-[10px]">
                    {DAY_NAMES[node.day]}
                </span>
                <span className="text-[10px]">
                    {STATUS_ICONS[node.status]}
                </span>
            </div>

            {/* Workout label */}
            <div
                className="font-semibold text-[11px] leading-tight"
                style={{ color: node.color }}
            >
                {node.label}
            </div>

            {/* Duration */}
            {node.duration_min > 0 && (
                <div className="text-gray-400 text-[10px] mt-0.5">
                    {node.duration_min}min
                    {node.is_quality && (
                        <span className="ml-1 text-orange-400">⚡</span>
                    )}
                </div>
            )}

            {/* Week badge */}
            <div
                className="absolute -top-2 -right-2 text-[9px] font-bold
                   px-1.5 py-0.5 rounded-full text-black"
                style={{ backgroundColor: node.color }}
            >
                W{node.week}
            </div>
        </div>
    );
}