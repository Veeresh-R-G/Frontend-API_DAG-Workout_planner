// frontend/components/AthleteForm.tsx
"use client";

import { useState } from "react";
import { GenerateRequest } from "@/lib/api";

interface Props {
    onGenerate: (req: GenerateRequest) => void;
    loading: boolean;
}

export default function AthleteForm({ onGenerate, loading }: Props) {
    const [form, setForm] = useState<GenerateRequest>({
        name: "",
        experience_level: "intermediate",
        weeks_to_race: 12,
        race_distance_km: 42.2,
        current_ctl: undefined,
        easy_run_pace_min_km: 6.0,
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onGenerate(form);
    };

    const inputClass =
        "w-full bg-[#1a1d27] border border-[#333] rounded-lg px-3 py-2 " +
        "text-white text-sm focus:outline-none focus:border-[#4fc3f7] transition-colors";

    const labelClass = "block text-xs text-gray-400 mb-1 font-medium uppercase tracking-wide";

    return (
        <div className="bg-[#0f1117] border border-[#222] rounded-xl p-6 w-80 shadow-2xl">
            <div className="mb-6">
                <h1 className="text-xl font-bold text-white">🏃 DAG Training Planner</h1>
                <p className="text-gray-400 text-xs mt-1">
                    Your training plan as a dependency graph
                </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
                {/* Name */}
                <div>
                    <label className={labelClass}>Your Name</label>
                    <input
                        type="text"
                        className={inputClass}
                        placeholder="e.g. Rahul"
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                        required
                    />
                </div>

                {/* Experience */}
                <div>
                    <label className={labelClass}>Experience Level</label>
                    <select
                        className={inputClass}
                        value={form.experience_level}
                        onChange={(e) =>
                            setForm({
                                ...form,
                                experience_level: e.target.value as GenerateRequest["experience_level"],
                            })
                        }
                    >
                        <option value="beginner">Beginner</option>
                        <option value="intermediate">Intermediate</option>
                        <option value="advanced">Advanced</option>
                    </select>
                </div>

                {/* Weeks to race */}
                <div>
                    <label className={labelClass}>Weeks to Race</label>
                    <input
                        type="number"
                        className={inputClass}
                        min={4}
                        max={24}
                        value={form.weeks_to_race}
                        onChange={(e) =>
                            setForm({ ...form, weeks_to_race: parseInt(e.target.value) })
                        }
                    />
                </div>

                {/* Race distance */}
                <div>
                    <label className={labelClass}>Race Distance (km)</label>
                    <select
                        className={inputClass}
                        value={form.race_distance_km}
                        onChange={(e) =>
                            setForm({ ...form, race_distance_km: parseFloat(e.target.value) })
                        }
                    >
                        <option value={5}>5K</option>
                        <option value={10}>10K</option>
                        <option value={21.1}>Half Marathon</option>
                        <option value={42.2}>Marathon</option>
                    </select>
                </div>

                {/* Current CTL */}
                <div>
                    <label className={labelClass}>Current CTL (optional)</label>
                    <input
                        type="number"
                        className={inputClass}
                        placeholder="e.g. 42"
                        min={0}
                        max={150}
                        value={form.current_ctl ?? ""}
                        onChange={(e) =>
                            setForm({
                                ...form,
                                current_ctl: e.target.value ? parseFloat(e.target.value) : undefined,
                            })
                        }
                    />
                </div>

                {/* Easy pace */}
                <div>
                    <label className={labelClass}>Easy Pace (min/km)</label>
                    <input
                        type="number"
                        className={inputClass}
                        step={0.5}
                        min={3}
                        max={12}
                        value={form.easy_run_pace_min_km}
                        onChange={(e) =>
                            setForm({ ...form, easy_run_pace_min_km: parseFloat(e.target.value) })
                        }
                    />
                </div>

                <button
                    type="submit"
                    disabled={loading || !form.name}
                    className="w-full bg-[#4fc3f7] hover:bg-[#29b6f6] disabled:bg-[#333]
                     disabled:text-gray-500 text-black font-semibold py-2.5 
                     rounded-lg text-sm transition-colors mt-2"
                >
                    {loading ? "Generating..." : "Generate Plan →"}
                </button>
            </form>

            {/* Legend */}
            <div className="mt-5 pt-4 border-t border-[#222]">
                <p className="text-xs text-gray-500 mb-2 uppercase tracking-wide">Node Types</p>
                <div className="grid grid-cols-2 gap-1 text-xs">
                    {[
                        { color: "#4CAF50", label: "Easy Run" },
                        { color: "#2196F3", label: "Long Run" },
                        { color: "#FF9800", label: "Tempo" },
                        { color: "#F44336", label: "Intervals" },
                        { color: "#9E9E9E", label: "Rest" },
                        { color: "#FFD700", label: "Race 🏁" },
                    ].map(({ color, label }) => (
                        <div key={label} className="flex items-center gap-1.5">
                            <div
                                className="w-2.5 h-2.5 rounded-full shrink-0"
                                style={{ backgroundColor: color }}
                            />
                            <span className="text-gray-400">{label}</span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}