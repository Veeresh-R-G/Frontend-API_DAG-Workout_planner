// frontend/app/page.tsx
"use client";

import { useState, useCallback } from "react";
import {
  Plan,
  WorkoutNode,
  GenerateRequest,
  generatePlan,
  markComplete,
  markMissed,
} from "@/lib/api";

import AthleteForm from "@/components/AthleteForm";
import DAGCanvas from "@/components/DAGCanvas";
import WeekSidebar from "@/components/WeekSidebar";
import NodeDetailPanel from "@/components/NodeDetailPanel";


type AppState = "form" | "plan";

export default function Home() {
  const [appState, setAppState] = useState<AppState>("form");
  const [plan, setPlan] = useState<Plan | null>(null);
  const [selectedNode, setSelectedNode] = useState<WorkoutNode | null>(null);
  const [selectedWeek, setSelectedWeek] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [replanWarnings, setReplanWarnings] = useState<string[]>([]);

  // ── Generate plan ─────────────────────────────────────────────
  const handleGenerate = useCallback(async (req: GenerateRequest) => {
    setLoading(true);
    setError(null);
    try {
      const newPlan = await generatePlan(req);
      setPlan(newPlan);
      setAppState("plan");
      setSelectedNode(null);
      setSelectedWeek(null);
    } catch (e) {
      setError("Failed to generate plan. Is the FastAPI server running?");
    } finally {
      setLoading(false);
    }
  }, []);

  // ── Mark complete ─────────────────────────────────────────────
  const handleComplete = useCallback(
    async (nodeId: string) => {
      if (!plan) return;
      setLoading(true);
      setReplanWarnings([]);
      try {
        const result = await markComplete(plan.plan_id, nodeId);
        setPlan(result.updated_plan);
        // Update selected node with new status
        const updated = result.updated_plan.nodes.find(
          (n) => n.node_id === nodeId
        );
        if (updated) setSelectedNode(updated);
        setReplanWarnings(result.warnings);
      } catch (e) {
        setError("Failed to mark workout complete");
      } finally {
        setLoading(false);
      }
    },
    [plan]
  );

  // ── Mark missed ───────────────────────────────────────────────
  const handleMiss = useCallback(
    async (nodeId: string) => {
      if (!plan) return;
      setLoading(true);
      setReplanWarnings([]);
      try {
        const result = await markMissed(plan.plan_id, nodeId);

        console.log("Replan result:", result);
        console.log("affected_count:", result.affected_count);
        console.log("changes:", result.changes);
        console.log("warnings:", result.warnings);
        setPlan(result.updated_plan);
        const updated = result.updated_plan.nodes.find(
          (n) => n.node_id === nodeId
        );
        if (updated) setSelectedNode(updated);
        setReplanWarnings(result.warnings);
      } catch (e) {
        setError("Failed to mark workout missed");
      } finally {
        setLoading(false);
      }
    },
    [plan]
  );

  // ── Node click ────────────────────────────────────────────────
  const handleNodeClick = useCallback((node: WorkoutNode) => {
    setSelectedNode((prev) =>
      prev?.node_id === node.node_id ? null : node
    );
  }, []);

  // ── Week select ───────────────────────────────────────────────
  const handleWeekSelect = useCallback((week: number) => {
    setSelectedWeek((prev) => (prev === week ? null : week));
    setSelectedNode(null);
  }, []);

  // ── Reset to form ─────────────────────────────────────────────
  const handleReset = useCallback(() => {
    setAppState("form");
    setPlan(null);
    setSelectedNode(null);
    setSelectedWeek(null);
    setError(null);
    setReplanWarnings([]);
  }, []);

  // ─────────────────────────────────────────────────────────────
  // RENDER — Form
  // ─────────────────────────────────────────────────────────────
  if (appState === "form") {
    return (
      <main
        className="min-h-screen flex items-center justify-center"
        style={{ backgroundColor: "#0a0c14" }}
      >
        <div className="flex flex-col items-center gap-6">
          <AthleteForm onGenerate={handleGenerate} loading={loading} />

          {error && (
            <div className="bg-red-500/10 border border-red-500/30 
                            text-red-400 text-sm rounded-lg px-4 py-3 max-w-sm">
              {error}
            </div>
          )}

          {/* How it works */}
          <div className="max-w-sm text-center">
            <p className="text-gray-600 text-xs leading-relaxed">
              Your training plan is modelled as a{" "}
              <span className="text-gray-400">Directed Acyclic Graph</span>.
              Each workout is a node. Coaching rules are edges.
              Miss a session and the graph replans automatically.
            </p>
          </div>
        </div>
      </main>
    );
  }

  // ─────────────────────────────────────────────────────────────
  // RENDER — Plan view
  // ─────────────────────────────────────────────────────────────
  if (!plan) return null;

  return (
    <main
      className="flex flex-col h-screen overflow-hidden"
      style={{ backgroundColor: "#0a0c14" }}
    >
      {/* Top bar */}
      <div
        className="flex items-center justify-between px-4 py-2.5
                   border-b border-[#222] bg-[#0f1117] flex-shrink-0"
      >
        {/* Left: title */}
        <div className="flex items-center gap-3">
          <span className="text-white font-bold text-sm">
            🏃 DAG Training Planner
          </span>
          <span className="text-gray-600 text-xs">|</span>
          <span className="text-gray-400 text-xs">
            {plan.athlete_name} · {plan.week_count} weeks ·{" "}
            {plan.node_count} sessions
          </span>
        </div>

        {/* Centre: stats */}
        <div className="flex items-center gap-4">
          {[
            { label: "Nodes", value: plan.node_count },
            { label: "Edges", value: plan.edge_count },
            { label: "Quality", value: `${plan.quality_score.toFixed(0)}/100` },
          ].map(({ label, value }) => (
            <div key={label} className="text-center">
              <div className="text-white font-bold text-sm">{value}</div>
              <div className="text-gray-500 text-[10px] uppercase">{label}</div>
            </div>
          ))}
        </div>

        {/* Right: edge legend + reset */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3 text-[10px] text-gray-500">
            <div className="flex items-center gap-1.5">
              <div className="w-6 h-px bg-red-400" />
              <span>Hard constraint</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div
                className="w-6 h-px border-t border-dashed"
                style={{ borderColor: "#555" }}
              />
              <span>Soft constraint</span>
            </div>
          </div>
          <button
            onClick={handleReset}
            className="text-xs text-gray-500 hover:text-white 
                       border border-[#333] hover:border-[#555]
                       px-3 py-1.5 rounded-lg transition-colors"
          >
            ← New Plan
          </button>
        </div>
      </div>

      {/* Replan warnings */}
      {replanWarnings.length > 0 && (
        <div className="bg-orange-500/10 border-b border-orange-500/20 
                        px-4 py-2 flex-shrink-0">
          {replanWarnings.map((w, i) => (
            <p key={i} className="text-orange-400 text-xs">
              {w}
            </p>
          ))}
        </div>
      )}

      {/* Main content */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left: week sidebar */}
        <WeekSidebar
          plan={plan}
          selectedWeek={selectedWeek}
          onSelectWeek={handleWeekSelect}
        />

        {/* Centre: DAG canvas */}
        <div className="flex-1 relative overflow-hidden">
          {loading && (
            <div className="absolute inset-0 bg-black/40 z-50 
                            flex items-center justify-center">
              <div className="bg-[#1a1d27] rounded-xl px-6 py-4 
                              border border-[#333] text-white text-sm">
                Updating plan...
              </div>
            </div>
          )}
          <DAGCanvas
            plan={plan}
            selectedNodeId={selectedNode?.node_id ?? null}
            selectedWeek={selectedWeek}
            onNodeClick={handleNodeClick}
          />
        </div>

        {/* Right: node detail panel */}
        {selectedNode && (
          <NodeDetailPanel
            node={selectedNode}
            plan={plan}
            onClose={() => setSelectedNode(null)}
            onComplete={handleComplete}
            onMiss={handleMiss}
            loading={loading}
          />
        )}
      </div>

      {/* Bottom status bar */}
      <div
        className="flex items-center justify-between px-4 py-1.5
                   border-t border-[#222] bg-[#0f1117] flex-shrink-0"
      >
        <div className="flex items-center gap-4 text-[10px] text-gray-600">
          <span>Click a node to see details</span>
          <span>·</span>
          <span>Click a week in the sidebar to highlight it</span>
          <span>·</span>
          <span>Scroll to zoom · Drag to pan</span>
        </div>
        <div className="flex items-center gap-3 text-[10px]">
          {[
            { status: "complete", color: "text-green-400", label: "Complete" },
            { status: "missed", color: "text-red-400", label: "Missed" },
            { status: "skipped", color: "text-gray-500", label: "Skipped" },
            { status: "locked", color: "text-yellow-400", label: "Locked" },
          ].map(({ color, label }) => (
            <span key={label} className={color}>
              ● {label}
            </span>
          ))}
        </div>
      </div>
    </main>
  );
}