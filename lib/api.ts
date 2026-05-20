// frontend/lib/api.ts

const API_BASE = "https://api-dag-based-workout-trainer.onrender.com";

export interface WorkoutNode {
  node_id: string;
  workout_type: string;
  label: string;
  week: number;
  day: number;
  duration_min: number;
  distance_km: number | null;
  notes: string;
  status: "pending" | "complete" | "missed" | "skipped" | "locked";
  trimp: number;
  color: string;
  is_quality: boolean;
  position_x: number;
  position_y: number;
}

export interface PlanEdge {
  id: string;
  source: string;
  target: string;
  constraint_type: "hard" | "soft" | "load";
  reason: string;
  description: string;
  is_hard: boolean;
  animated: boolean;
  label: string;
}

export interface WeekSummary {
  week: number;
  trimp: number;
  workouts: WorkoutNode[];
  quality_sessions: number;
  phase: string;
}

export interface Plan {
  plan_id: string;
  athlete_name: string;
  node_count: number;
  edge_count: number;
  week_count: number;
  quality_score: number;
  nodes: WorkoutNode[];
  edges: PlanEdge[];
  weeks: Record<string, WeekSummary>;
}

export interface NodeChange {
  node_id: string;
  action: string;
  reason: string;
  old_week: number | null;
  old_day: number | null;
  new_week: number | null;
  new_day: number | null;
}

export interface ReplanResult {
  plan_id: string;
  triggered_by: string;
  affected_count: number;
  plan_quality_before: number;
  plan_quality_after: number;
  warnings: string[];
  changes: NodeChange[];
  updated_plan: Plan;
}

export interface GenerateRequest {
  name: string;
  experience_level: "beginner" | "intermediate" | "advanced";
  weeks_to_race: number;
  race_distance_km: number;
  current_ctl?: number;
  easy_run_pace_min_km: number;
}

// ── API calls ────────────────────────────────────────────────────

export async function generatePlan(req: GenerateRequest): Promise<Plan> {
  const res = await fetch(`${API_BASE}/plans/generate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(req),
  });
  if (!res.ok) throw new Error(`Failed to generate plan: ${res.statusText}`);
  return res.json();
}

export async function getPlan(planId: string): Promise<Plan> {
  const res = await fetch(`${API_BASE}/plans/${planId}`);
  if (!res.ok) throw new Error(`Plan not found: ${res.statusText}`);
  return res.json();
}

export async function markComplete(
  planId: string,
  nodeId: string
): Promise<ReplanResult> {
  const res = await fetch(
    `${API_BASE}/plans/${planId}/complete/${nodeId}`,
    { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" }
  );
  if (!res.ok) throw new Error(`Failed: ${res.statusText}`);
  return res.json();
}

export async function markMissed(
  planId: string,
  nodeId: string
): Promise<ReplanResult> {
  const res = await fetch(
    `${API_BASE}/plans/${planId}/miss/${nodeId}`,
    { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" }
  );
  if (!res.ok) throw new Error(`Failed: ${res.statusText}`);
  return res.json();
}