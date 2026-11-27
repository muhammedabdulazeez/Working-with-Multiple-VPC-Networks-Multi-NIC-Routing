import React, { useState } from 'react';
import { CheckCircle2, XCircle, Terminal, ArrowRight } from 'lucide-react';
import {
  VM_INSTANCES,
  VM_APPLIANCE_IFCONFIG,
  VM_APPLIANCE_ROUTES,
  evaluateConnectivity,
} from '../data/labData';

interface ConnectivitySimulatorProps {
  initialSourceId?: string;
  initialTargetId?: string;
}

const LAB_PRESETS = [
  {
    label: 'mynet-us-vm → managementnet-us-vm (Internal)',
    sourceId: 'mynet-us-vm',
    targetId: 'managementnet-us-vm',
    mode: 'internal' as const,
  },
  {
    label: 'mynet-us-vm → mynet-notus-vm (Cross-Region Internal)',
    sourceId: 'mynet-us-vm',
    targetId: 'mynet-notus-vm',
    mode: 'internal' as const,
  },
  {
    label: 'vm-appliance → privatenet-us-vm (Internal DNS)',
    sourceId: 'vm-appliance',
    targetId: 'privatenet-us-vm',
    mode: 'dns' as const,
  },
  {
    label: 'vm-appliance → mynet-us-vm (Direct NIC ens6)',
    sourceId: 'vm-appliance',
    targetId: 'mynet-us-vm',
    mode: 'internal' as const,
  },
  {
    label: 'vm-appliance → mynet-notus-vm (Default Route Trap)',
    sourceId: 'vm-appliance',
    targetId: 'mynet-notus-vm',
    mode: 'internal' as const,
  },
];

export const ConnectivitySimulator: React.FC<ConnectivitySimulatorProps> = ({
  initialSourceId = 'vm-appliance',
  initialTargetId = 'mynet-notus-vm',
}) => {
  const [sourceId, setSourceId] = useState(initialSourceId);
  const [targetId, setTargetId] = useState(initialTargetId);
  const [mode, setMode] = useState<'internal' | 'external' | 'dns'>('internal');

  const result = evaluateConnectivity(sourceId, targetId, mode);

  return (
    <section aria-labelledby="connectivity-heading" className="space-y-6">
      <div>
        <h2
          id="connectivity-heading"
          className="text-2xl font-semibold tracking-tight text-slate-900"
        >
          Connectivity & Multi-NIC Route Tracer
        </h2>
        <p className="mt-1 max-w-2xl text-sm text-slate-600">
          Reproduce every ping test from Tasks 3 and 4 to examine how Google Cloud VPC isolation,
          internal DNS resolution, and Linux primary-interface default routing behave.
        </p>
      </div>

      {/* Lab Test Presets */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-medium text-slate-500 mr-1">Lab Scenarios:</span>
        {LAB_PRESETS.map((preset) => {
          const active =
            sourceId === preset.sourceId &&
            targetId === preset.targetId &&
            mode === preset.mode;
          return (
            <button
              key={preset.label}
              type="button"
              onClick={() => {
                setSourceId(preset.sourceId);
                setTargetId(preset.targetId);
                setMode(preset.mode);
              }}
              className={`rounded-lg border px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                active
                  ? 'border-slate-900 bg-slate-900 text-white'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
              }`}
            >
              {preset.label}
            </button>
          );
        })}
      </div>

      {/* Controls + Result Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label
                htmlFor="sim-source"
                className="block text-xs font-medium text-slate-600"
              >
                Source Instance
              </label>
              <select
                id="sim-source"
                value={sourceId}
                onChange={(e) => setSourceId(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              >
                {VM_INSTANCES.map((vm) => (
                  <option key={vm.id} value={vm.id}>
                    {vm.name} ({vm.nics[0].internalIp})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="sim-target"
                className="block text-xs font-medium text-slate-600"
              >
                Destination Instance
              </label>
              <select
                id="sim-target"
                value={targetId}
                onChange={(e) => setTargetId(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              >
                {VM_INSTANCES.map((vm) => (
                  <option key={vm.id} value={vm.id}>
                    {vm.name} ({vm.nics[0].internalIp})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <span className="block text-xs font-medium text-slate-600">Target Address Mode</span>
              <div
                role="group"
                aria-label="Ping target mode"
                className="mt-1.5 grid grid-cols-3 gap-1 rounded-lg border border-slate-200 bg-slate-50 p-1"
              >
                {(['internal', 'external', 'dns'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setMode(m)}
                    className={`rounded-md py-1.5 text-xs font-medium capitalize transition-colors ${
                      mode === m
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {m === 'dns' ? 'DNS' : m}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Outcome Banner */}
          <div className="mt-5 flex flex-col gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              {result.reachable ? (
                <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" aria-hidden="true" />
              ) : (
                <XCircle className="h-5 w-5 text-red-600 shrink-0" aria-hidden="true" />
              )}
              <div>
                <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                  <span>{result.reachable ? 'Reachable' : 'Unreachable (Blocked / Dropped)'}</span>
                  <span aria-hidden="true">·</span>
                  <span
                    className={`font-mono text-xs tabular-nums ${
                      result.reachable ? 'text-emerald-700' : 'text-red-700'
                    }`}
                  >
                    {result.packetLoss} Packet Loss
                  </span>
                </div>
                <p className="mt-0.5 font-mono text-xs text-slate-600">
                  Egress: {result.egressInterface}
                </p>
              </div>
            </div>

            {result.avgLatencyMs && (
              <div className="font-mono text-xs text-slate-700 tabular-nums">
                Avg RTT: <span className="font-semibold">{result.avgLatencyMs}</span>
              </div>
            )}
          </div>

          <div className="mt-4 space-y-2 text-sm text-slate-700">
            <div className="flex items-center gap-2 font-mono text-xs text-slate-500">
              <span>Route Evaluated</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="text-slate-800">{result.routeUsed}</span>
            </div>
            <p className="leading-relaxed text-slate-600">{result.explanation}</p>
          </div>

          {/* Terminal Simulation Output */}
          <div className="mt-5 overflow-hidden rounded-xl border border-slate-800 bg-slate-950 text-slate-100">
            <div className="flex items-center justify-between border-b border-slate-800 px-4 py-2 text-xs text-slate-400">
              <span className="inline-flex items-center gap-2 font-mono">
                <Terminal className="h-3.5 w-3.5" aria-hidden="true" />
                SSH-in-browser output
              </span>
              <span className="font-mono">{sourceId}</span>
            </div>
            <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed text-slate-200">
              <code>{result.terminalOutput}</code>
            </pre>
          </div>
        </div>

        {/* Right Column: Kernel Routing Table & ifconfig Reference */}
        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <h3 className="font-display text-sm font-semibold text-slate-900">
              vm-appliance Kernel Routing Table (ip route)
            </h3>
            <p className="mt-1 text-xs text-slate-600">
              Only directly connected subnets have interface-specific routes. Everything else
              defaults to <span className="font-mono font-medium">172.16.0.1 dev ens4</span>.
            </p>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-left font-mono text-xs tabular-nums">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="py-2 pr-3 font-medium">Destination</th>
                    <th className="py-2 pr-3 font-medium">Gateway</th>
                    <th className="py-2 pr-3 font-medium">Dev</th>
                    <th className="py-2 font-medium">VPC</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-800">
                  {VM_APPLIANCE_ROUTES.map((row) => (
                    <tr key={row.destination} className="hover:bg-slate-50">
                      <td className="py-2 pr-3 font-medium">{row.destination}</td>
                      <td className="py-2 pr-3">{row.gateway}</td>
                      <td className="py-2 pr-3 font-semibold text-blue-700">{row.dev}</td>
                      <td className="py-2 text-slate-600">{row.vpc}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <h3 className="font-display text-sm font-semibold text-slate-900">
              vm-appliance Interfaces (sudo ifconfig)
            </h3>
            <pre className="mt-3 overflow-x-auto rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-[11px] leading-relaxed text-slate-800">
              <code>{VM_APPLIANCE_IFCONFIG}</code>
            </pre>
          </div>
        </div>
      </div>
    </section>
  );
};
