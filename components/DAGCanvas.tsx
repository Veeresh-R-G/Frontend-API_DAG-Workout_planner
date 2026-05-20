// frontend/components/DAGCanvas.tsx
"use client";

import { useCallback, useEffect, useMemo } from "react";
import {
    ReactFlow,
    Background,
    Controls,
    MiniMap,
    useNodesState,
    useEdgesState,
    addEdge,
    Node,
    Edge,
    MarkerType,
    ReactFlowProvider,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";

import { Plan, WorkoutNode as WorkoutNodeData } from "@/lib/api";
import WorkoutNode from "./WorkoutNode";

// Register custom node type
const nodeTypes = { workoutNode: WorkoutNode };

interface Props {
    plan: Plan;
    selectedNodeId: string | null;
    selectedWeek: number | null;
    onNodeClick: (node: WorkoutNodeData) => void;
}

// Convert API node to ReactFlow node
function toRFNode(node: WorkoutNodeData, selectedNodeId: string | null): Node {
    return {
        id: node.node_id,
        type: "workoutNode",
        position: { x: node.position_x, y: node.position_y },
        data: node as unknown as Record<string, unknown>,
        selected: node.node_id === selectedNodeId,
    };
}

// Convert API edge to ReactFlow edge
function toRFEdge(edge: {
    id: string;
    source: string;
    target: string;
    is_hard: boolean;
    animated: boolean;
    label: string;
    constraint_type: string;
}): Edge {
    return {
        id: edge.id,
        source: edge.source,
        target: edge.target,
        animated: edge.animated,
        label: edge.label || undefined,
        labelStyle: { fill: "#888", fontSize: 9 },
        labelBgStyle: { fill: "#0f1117", fillOpacity: 0.8 },
        style: {
            stroke: edge.is_hard ? "#ef5350" : "#444",
            strokeWidth: edge.is_hard ? 1.5 : 1,
            strokeDasharray: edge.is_hard ? undefined : "4 3",
        },
        markerEnd: {
            type: MarkerType.ArrowClosed,
            color: edge.is_hard ? "#ef5350" : "#555",
            width: 12,
            height: 12,
        },
    };
}

function DAGCanvasInner({ plan, selectedNodeId, selectedWeek, onNodeClick }: Props) {
    // Build ReactFlow nodes and edges from plan
    const initialNodes = useMemo(
        () => plan.nodes.map((n) => toRFNode(n, selectedNodeId)),
        [plan.nodes, selectedNodeId]
    );

    const initialEdges = useMemo(
        () => plan.edges.map(toRFEdge),
        [plan.edges]
    );

    const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
    const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

    // Sync when plan updates (after mark complete / missed)
    useEffect(() => {
        setNodes(plan.nodes.map((n) => toRFNode(n, selectedNodeId)));
    }, [plan.nodes, selectedNodeId, setNodes]);

    useEffect(() => {
        setEdges(plan.edges.map(toRFEdge));
    }, [plan.edges, setEdges]);

    // Dim nodes not in selected week
    useEffect(() => {
        if (selectedWeek === null) {
            setNodes(plan.nodes.map((n) => toRFNode(n, selectedNodeId)));
            return;
        }
        setNodes(
            plan.nodes.map((n) => ({
                ...toRFNode(n, selectedNodeId),
                style: n.week !== selectedWeek ? { opacity: 0.2 } : {},
            }))
        );
    }, [selectedWeek, plan.nodes, selectedNodeId, setNodes]);

    const handleNodeClick = useCallback(
        (_: React.MouseEvent, node: Node) => {
            const apiNode = plan.nodes.find((n) => n.node_id === node.id);
            if (apiNode) onNodeClick(apiNode);
        },
        [plan.nodes, onNodeClick]
    );

    return (
        <div className="w-full h-full bg-[#0a0c14]">
            <ReactFlow
                nodes={nodes}
                edges={edges}
                onNodesChange={onNodesChange}
                onEdgesChange={onEdgesChange}
                onNodeClick={handleNodeClick}
                nodeTypes={nodeTypes}
                fitView
                fitViewOptions={{ padding: 0.15 }}
                minZoom={0.1}
                maxZoom={2}
                defaultEdgeOptions={{ type: "smoothstep" }}
                proOptions={{ hideAttribution: true }}
            >
                <Background color="#1a1d27" gap={24} size={1} />
                <Controls
                    className="!bg-[#1a1d27] !border-[#333] !rounded-lg"
                    showInteractive={false}
                />
                <MiniMap
                    className="!bg-[#0f1117] !border-[#333] !rounded-lg"
                    nodeColor={(n) => {
                        const apiNode = plan.nodes.find((node) => node.node_id === n.id);
                        return apiNode?.color ?? "#444";
                    }}
                    maskColor="#0a0c1488"
                />

                {/* Week column headers */}
                <WeekHeaders plan={plan} />
            </ReactFlow>
        </div>
    );
}

// Week column header labels shown above the graph
function WeekHeaders({ plan }: { plan: Plan }) {
    const weeks = Object.values(plan.weeks).sort((a, b) => a.week - b.week);

    const PHASE_COLORS: Record<string, string> = {
        base: "#4fc3f7",
        build: "#ffb74d",
        peak: "#ef5350",
        taper: "#81c784",
    };

    const WEEK_SPACING = 220;
    const X_OFFSET = 80;

    return (
        <>
            {weeks.map((week) => (
                <div
                    key={week.week}
                    className="absolute top-3 text-center pointer-events-none"
                    style={{
                        left: X_OFFSET + (week.week - 1) * WEEK_SPACING - 40,
                        width: 120,
                        zIndex: 5,
                    }}
                >
                    <div
                        className="text-[10px] font-bold px-2 py-0.5 rounded-full inline-block"
                        style={{
                            backgroundColor: PHASE_COLORS[week.phase] + "22",
                            color: PHASE_COLORS[week.phase],
                        }}
                    >
                        W{week.week} · {week.phase.toUpperCase()}
                    </div>
                </div>
            ))}
        </>
    );
}

// Wrap with ReactFlowProvider (required by ReactFlow)
export default function DAGCanvas(props: Props) {
    return (
        <ReactFlowProvider>
            <DAGCanvasInner {...props} />
        </ReactFlowProvider>
    );
}