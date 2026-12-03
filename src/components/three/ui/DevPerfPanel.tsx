import React from 'react';
import { Activity, X } from 'lucide-react';

export interface PerfMetricsSnapshot {
  fps: number;
  avgFrameMs: number;
  physicsMs: number;
  drawCalls: number;
  triangles: number;
  textures: number;
  geometries: number;
  resolutionW: number;
  resolutionH: number;
  dpr: number;
  preset: string;
  activeLoops: number;
}

interface DevPerfPanelProps {
  metrics: PerfMetricsSnapshot;
  onClose: () => void;
}

export const DevPerfPanel: React.FC<DevPerfPanelProps> = ({ metrics, onClose }) => {
  const fpsColor =
    metrics.fps >= 54
      ? 'text-emerald-400'
      : metrics.fps >= 35
      ? 'text-amber-400'
      : 'text-[#E10600]';

  return (
    <div
      className="absolute top-3 left-3 z-40 w-[238px] rounded border border-white/20 p-2.5 font-telemetry text-[10px] text-neutral-200 shadow-xl select-none"
      style={{ backgroundColor: 'rgba(10, 11, 16, 0.92)' }}
    >
      <div className="flex items-center justify-between border-b border-white/10 pb-1.5 mb-1.5">
        <div className="flex items-center gap-1.5 font-bold uppercase tracking-wider text-white">
          <Activity className="w-3 h-3 text-[#E10600]" />
          <span>DEV PERF MONITOR</span>
        </div>
        <button
          onClick={onClose}
          title="Close Telemetry (Shift+P)"
          className="text-neutral-400 hover:text-white cursor-pointer p-0.5"
        >
          <X className="w-3 h-3" />
        </button>
      </div>

      <div className="grid grid-cols-2 gap-x-2 gap-y-1">
        <span className="text-neutral-400">FPS</span>
        <span className={`text-right font-bold ${fpsColor}`}>{metrics.fps}</span>

        <span className="text-neutral-400">FRAME TIME</span>
        <span className="text-right font-bold text-white">{metrics.avgFrameMs.toFixed(1)} ms</span>

        <span className="text-neutral-400">PHYSICS + AI</span>
        <span className="text-right font-bold text-white">{metrics.physicsMs.toFixed(2)} ms</span>

        <span className="text-neutral-400">DRAW CALLS</span>
        <span className="text-right font-bold text-white">{metrics.drawCalls}</span>

        <span className="text-neutral-400">TRIANGLES</span>
        <span className="text-right font-bold text-white">{metrics.triangles.toLocaleString()}</span>

        <span className="text-neutral-400">TEX / GEO</span>
        <span className="text-right font-bold text-white">
          {metrics.textures} / {metrics.geometries}
        </span>

        <span className="text-neutral-400">RENDER RES</span>
        <span className="text-right font-bold text-white">
          {metrics.resolutionW}×{metrics.resolutionH}
        </span>

        <span className="text-neutral-400">DPR / PRESET</span>
        <span className="text-right font-bold text-white uppercase">
          {metrics.dpr.toFixed(2)} · {metrics.preset}
        </span>

        <span className="text-neutral-400">ACTIVE LOOPS</span>
        <span className="text-right font-bold text-emerald-400">{metrics.activeLoops}</span>
      </div>
    </div>
  );
};
