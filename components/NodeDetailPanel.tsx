// frontend/components/NodeDetailPanel.tsx
"use client";

import { WorkoutNode, Plan } from "@/lib/api";
import { X, CheckCircle, XCircle, Lock } from "lucide-react";

interface Props {
    node: WorkoutNode;
    plan: Plan;
    onClose: () => void;
    onComplete: (nodeId: string) => void;
    onMiss: (nodeId: string) => void;
    loading: boolean;
}

const DAY_NAMES = ["", "Monday", "Tuesday", "Wednesday",
    "Thursday", "Friday", "Saturday", "Sunday"];

export default function NodeDetailPanel({
    node, plan, onClose, onComplete, onMiss, loading
}: Props) {
    const incomingEdges = plan.edges.filter((e) => e.target === node.node_id);
    const outgoingEdges = plan.edges.filter((e) => e.source === node.node_id);

    const predecessors = incomingEdges
        .map((e) => plan.nodes.find((n) => n.node_id === e.source))
        .filter(Boolean) as WorkoutNode[];

    const successors = outgoingEdges
        .map((e) => plan.nodes.find((n) => n.node_id === e.target))
        .filter(Boolean) as WorkoutNode[];

    const isLocked = node.status === "locked";
    const isComplete = node.status === "complete";
    const isMissed = node.status === "missed";
    const isSkipped = node.status === "skipped";

    return (
        <div
            className="flex flex-col h-full bg-[#0f1117] border-l border-[#222] overflow-y-auto"
            style={{ width: 280 }}
        >
            {/* Header */}
            <div
                className="p-4 border-b border-[#222] flex items-start justify-between"
                style={{ borderLeftColor: node.color, borderLeftWidth: 3 }}
            >
                <div>
                    <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: node.color }} />
                        <h3 className="text-white font-bold text-sm">{node.label}</h3>
                        {isLocked && <Lock size={12} className="text-yellow-400" />}
                    </div>
                    <p className="text-gray-400 text-xs mt-1">
                        Week {node.week} · {DAY_NAMES[node.day]}
                    </p>
                </div>
                <button onClick={onClose} className="text-gray-500 hover:text-white transition-colors">
                    <X size={16} />
                </button>
            </div>

            {/* Status badge */}
            <div className="px-4 pt-3">
                <span className={`text-xs font-semibold px-2 py-1 rounded-full
          ${node.status === "complete" ? "bg-green-500/20 text-green-400" :
                        node.status === "missed" ? "bg-red-500/20 text-red-400" :
                            node.status === "skipped" ? "bg-gray-500/20 text-gray-400" :
                                node.status === "locked" ? "bg-yellow-500/20 text-yellow-400" :
                                    "bg-blue-500/20 text-blue-400"}`}>
                    {node.status.toUpperCase()}
                </span>
            </div>

            {/* Details */}
            <div className="p-4 space-y-4 flex-1">

                {/* Duration + TRIMP */}
                <div className="grid grid-cols-2 gap-3">
                    <div className="bg-[#1a1d27] rounded-lg p-3">
                        <div className="text-gray-400 text-[10px] uppercase tracking-wide">Duration</div>
                        <div className="text-white font-bold text-lg mt-0.5">
                            {node.duration_min > 0 ? `${node.duration_min}m` : "Rest"}
                        </div>
                    </div>
                    <div className="bg-[#1a1d27] rounded-lg p-3">
                        <div className="text-gray-400 text-[10px] uppercase tracking-wide">TRIMP</div>
                        <div className="text-white font-bold text-lg mt-0.5">
                            {node.trimp.toFixed(0)}
                        </div>
                    </div>
                </div>

                {/* Coach notes */}
                {node.notes && (
                    <div>
                        <p className="text-gray-400 text-[10px] uppercase tracking-wide mb-1">
                            Coach Notes
                        </p>
                        <p className="text-gray-300 text-xs leading-relaxed bg-[#1a1d27] rounded-lg p-3">
                            {node.notes}
                        </p>
                    </div>
                )}

                {/* Prerequisites */}
                {predecessors.length > 0 && (
                    <div>
                        <p className="text-gray-400 text-[10px] uppercase tracking-wide mb-2">
                            Requires First
                        </p>
                        <div className="space-y-1.5">
                            {predecessors.map((pred) => {
                                const edge = incomingEdges.find((e) => e.source === pred.node_id);
                                return (
                                    <div key={pred.node_id}
                                        className="flex items-center gap-2 bg-[#1a1d27] rounded-lg px-3 py-2">
                                        <div className="w-2 h-2 rounded-full shrink-0"
                                            style={{ backgroundColor: pred.color }} />
                                        <div className="flex-1 min-w-0">
                                            <div className="text-white text-[11px] font-medium truncate">
                                                {pred.label}
                                            </div>
                                            {edge && (
                                                <div className="text-gray-500 text-[10px] truncate">
                                                    {edge.description}
                                                </div>
                                            )}
                                        </div>
                                        {edge?.is_hard && (
                                            <span className="text-[9px] text-red-400 bg-red-400/10 
                                       px-1.5 py-0.5 rounded shrink-0">
                                                HARD
                                            </span>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}

                {/* Unlocks */}
                {successors.length > 0 && (
                    <div>
                        <p className="text-gray-400 text-[10px] uppercase tracking-wide mb-2">
                            Unlocks
                        </p>
                        <div className="space-y-1.5">
                            {successors.map((succ) => (
                                <div key={succ.node_id}
                                    className="flex items-center gap-2 bg-[#1a1d27] rounded-lg px-3 py-2">
                                    <div className="w-2 h-2 rounded-full shrink-0"
                                        style={{ backgroundColor: succ.color }} />
                                    <div className="text-white text-[11px] font-medium truncate flex-1">
                                        {succ.label}
                                    </div>
                                    <div className="text-gray-500 text-[10px] shrink-0">
                                        W{succ.week}D{succ.day}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {/* Action buttons */}
            {!isLocked && !isSkipped && (
                <div className="p-4 border-t border-[#222] space-y-2">
                    {!isComplete && (
                        <button
                            onClick={() => onComplete(node.node_id)}
                            disabled={loading}
                            className="w-full flex items-center justify-center gap-2
                         bg-green-500/20 hover:bg-green-500/30 text-green-400
                         border border-green-500/30 rounded-lg py-2.5 text-sm
                         font-medium transition-colors disabled:opacity-50"
                        >
                            <CheckCircle size={15} />
                            Mark Complete
                        </button>
                    )}
                    {!isMissed && (
                        <button
                            onClick={() => onMiss(node.node_id)}
                            disabled={loading}
                            className="w-full flex items-center justify-center gap-2
                         bg-red-500/20 hover:bg-red-500/30 text-red-400
                         border border-red-500/30 rounded-lg py-2.5 text-sm
                         font-medium transition-colors disabled:opacity-50"
                        >
                            <XCircle size={15} />
                            Mark Missed
                        </button>
                    )}
                </div>
            )}

            {isLocked && (
                <div className="p-4 border-t border-[#222]">
                    <p className="text-yellow-400/70 text-xs text-center">
                        🔒 This session is locked and cannot be modified
                    </p>
                </div>
            )}
        </div>
    );
}