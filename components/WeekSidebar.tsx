// frontend/components/WeekSidebar.tsx
"use client";

import { Plan, WeekSummary } from "@/lib/api";

interface Props {
    plan: Plan;
    selectedWeek: number | null;
    onSelectWeek: (week: number) => void;
}

const PHASE_COLORS: Record<string, string> = {
    base: "#4fc3f7",
    build: "#ffb74d",
    peak: "#ef5350",
    taper: "#81c784",
};

const PHASE_LABELS: Record<string, string> = {
    base: "BASE",
    build: "BUILD",
    peak: "PEAK",
    taper: "TAPER",
};

export default function WeekSidebar({ plan, selectedWeek, onSelectWeek }: Props) {
    const weeks = Object.values(plan.weeks).sort((a, b) => a.week - b.week);
    const maxTrimp = Math.max(...weeks.map((w) => w.trimp));

    return (
        <div
            className="flex flex-col h-full bg-[#0f1117] border-r border-[#222]
                 overflow-y-auto"
            style={{ width: 200 }}
        >
            {/* Header */}
            <div className="p-4 border-b border-[#222]">
                <h2 className="text-white font-bold text-sm">{plan.athlete_name}</h2>
                <p className="text-gray-400 text-xs mt-0.5">
                    {plan.week_count}-week plan · {plan.node_count} sessions
                </p>
                <div className="mt-2 flex items-center gap-1.5">
                    <div
                        className="text-xs font-semibold px-2 py-0.5 rounded-full"
                        style={{
                            backgroundColor: "#4fc3f720",
                            color: "#4fc3f7",
                        }}
                    >
                        Quality: {plan.quality_score.toFixed(0)}/100
                    </div>
                </div>
            </div>

            {/* Week list */}
            <div className="flex-1 py-2">
                {weeks.map((week) => {
                    const phaseColor = PHASE_COLORS[week.phase] || "#888";
                    const trimpPct = maxTrimp > 0 ? (week.trimp / maxTrimp) * 100 : 0;
                    const isSelected = selectedWeek === week.week;

                    return (
                        <button
                            key={week.week}
                            onClick={() => onSelectWeek(week.week)}
                            className={`
                w-full text-left px-4 py-2.5 transition-colors
                border-l-2 hover:bg-white/5
                ${isSelected ? "bg-white/10 border-l-2" : "border-transparent"}
              `}
                            style={{
                                borderLeftColor: isSelected ? phaseColor : "transparent",
                            }}
                        >
                            {/* Week number + phase */}
                            <div className="flex items-center justify-between mb-1">
                                <span className="text-white text-xs font-semibold">
                                    Week {week.week}
                                </span>
                                <span
                                    className="text-[9px] font-bold px-1.5 py-0.5 rounded"
                                    style={{
                                        backgroundColor: phaseColor + "22",
                                        color: phaseColor,
                                    }}
                                >
                                    {PHASE_LABELS[week.phase]}
                                </span>
                            </div>

                            {/* TRIMP load bar */}
                            <div className="h-1.5 bg-[#222] rounded-full overflow-hidden">
                                <div
                                    className="h-full rounded-full transition-all"
                                    style={{
                                        width: `${trimpPct}%`,
                                        backgroundColor: phaseColor,
                                    }}
                                />
                            </div>

                            {/* Stats */}
                            <div className="flex justify-between mt-1">
                                <span className="text-gray-500 text-[10px]">
                                    TRIMP {week.trimp.toFixed(0)}
                                </span>
                                {week.quality_sessions > 0 && (
                                    <span className="text-orange-400 text-[10px]">
                                        ⚡×{week.quality_sessions}
                                    </span>
                                )}
                            </div>
                        </button>
                    );
                })}
            </div>
        </div>
    );
}