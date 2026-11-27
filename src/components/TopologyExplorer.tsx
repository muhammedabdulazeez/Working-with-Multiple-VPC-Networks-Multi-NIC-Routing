import React, { useState } from 'react';
import { Server, Network, ArrowRightLeft, ShieldCheck, Info } from 'lucide-react';
import {
  VM_INSTANCES,
  VPC_NETWORKS,
  FIREWALL_RULES,
  VM_APPLIANCE_ROUTES,
  VmInstance,
} from '../data/labData';

interface TopologyExplorerProps {
  onJumpToSimulator: (sourceId: string, targetId: string) => void;
}

export const TopologyExplorer: React.FC<TopologyExplorerProps> = ({ onJumpToSimulator }) => {
  const [selectedVmId, setSelectedVmId] = useState<string>('vm-appliance');
  const [selectedVpcFilter, setSelectedVpcFilter] = useState<string>('all');

  const selectedVm: VmInstance =
    VM_INSTANCES.find((vm) => vm.id === selectedVmId) ?? VM_INSTANCES[0];

  const vmFirewallRules = FIREWALL_RULES.filter((rule) =>
    selectedVm.nics.some((nic) => nic.network === rule.network)
  );

  const isHighlightedVpc = (vpcName: string) =>
    selectedVpcFilter === 'all' || selectedVpcFilter === vpcName;

  const isVmConnectedToSelected = (vm: VmInstance) => {
    if (vm.id === selectedVm.id) return true;
    return selectedVm.nics.some((sNic) =>
      vm.nics.some((tNic) => tNic.network === sNic.network && tNic.subnet === sNic.subnet)
    );
  };

  return (
    <section aria-labelledby="topology-heading" className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h2
            id="topology-heading"
            className="text-2xl font-semibold tracking-tight text-slate-900"
          >
            Multi-VPC Network Topology
          </h2>
          <p className="mt-1 max-w-2xl text-sm text-slate-600">
            Select any Compute Engine instance or filter by VPC to inspect subnet CIDR ranges,
            interface bindings, and cross-network reachability boundaries.
          </p>
        </div>

        <div
          role="group"
          aria-label="Filter topology by VPC network"
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white p-1"
        >
          {['all', 'mynetwork', 'managementnet', 'privatenet'].map((vpc) => (
            <button
              key={vpc}
              type="button"
              onClick={() => setSelectedVpcFilter(vpc)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                selectedVpcFilter === vpc
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              {vpc === 'all' ? 'All VPCs' : vpc}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        {/* Interactive Topology Canvas */}
        <div className="lg:col-span-8 rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <span className="text-xs font-medium text-slate-500">
              Interactive Architecture Canvas · 3 VPC Domains · 5 Compute Instances
            </span>
            <span className="font-mono text-xs text-slate-500 tabular-nums">
              MTU 1460 · Regional BGP
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-12 items-stretch">
            {/* Left Column: Multi-NIC Appliance */}
            <div className="md:col-span-4 flex flex-col justify-center">
              <button
                type="button"
                onClick={() => setSelectedVmId('vm-appliance')}
                className={`w-full rounded-xl border p-4 text-left transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                  selectedVmId === 'vm-appliance'
                    ? 'border-blue-600 bg-blue-50/40 ring-1 ring-blue-600'
                    : 'border-slate-200 bg-slate-50/60 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-sm font-semibold text-slate-900">
                    vm-appliance
                  </span>
                  <Server className="h-4 w-4 text-blue-600 shrink-0" aria-hidden="true" />
                </div>
                <p className="mt-1 font-mono text-xs text-slate-500 tabular-nums">
                  e2-standard-4 · us-central1-c
                </p>

                <div className="mt-4 space-y-2 border-t border-slate-200 pt-3">
                  {VM_INSTANCES[0].nics.map((nic) => (
                    <div
                      key={nic.nicName}
                      className="flex items-center justify-between gap-2 text-xs"
                    >
                      <span className="font-mono font-medium text-slate-700">
                        {nic.nicName} ({nic.linuxIf})
                      </span>
                      <span className="font-mono text-slate-600 tabular-nums">
                        {nic.internalIp}
                      </span>
                    </div>
                  ))}
                </div>

                <p className="mt-3 text-xs text-slate-600">
                  Default gateway routes via <span className="font-mono font-medium">ens4</span>{' '}
                  (privatenet).
                </p>
              </button>
            </div>

            {/* Right Column: Three VPC Swimlanes */}
            <div className="md:col-span-8 space-y-4">
              {/* VPC 1: mynetwork */}
              <div
                className={`rounded-xl border p-4 transition-opacity ${
                  isHighlightedVpc('mynetwork')
                    ? 'border-slate-200 bg-slate-50/50 opacity-100'
                    : 'border-slate-100 bg-slate-50/20 opacity-40'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/80 pb-2.5">
                  <div className="flex items-center gap-2">
                    <Network className="h-4 w-4 text-blue-600 shrink-0" aria-hidden="true" />
                    <span className="font-display text-sm font-semibold text-slate-900">
                      mynetwork
                    </span>
                    <span className="text-xs text-slate-500">· Auto Mode (24 subnets)</span>
                  </div>
                  <span className="font-mono text-xs text-slate-500">
                    nic2 (ens6) → 10.128.0.3
                  </span>
                </div>

                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {/* us-central1 subnet */}
                  <div className="rounded-lg border border-slate-200 bg-white p-3">
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span>us-central1</span>
                      <span className="font-mono tabular-nums">10.128.0.0/20</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedVmId('mynet-us-vm')}
                      className={`mt-2 w-full rounded-md border px-3 py-2 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                        selectedVmId === 'mynet-us-vm'
                          ? 'border-blue-600 bg-blue-50/50'
                          : isVmConnectedToSelected(VM_INSTANCES[1])
                          ? 'border-emerald-300 bg-emerald-50/30 hover:border-emerald-400'
                          : 'border-slate-200 bg-slate-50 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-slate-900">mynet-us-vm</span>
                        <span className="font-mono text-xs text-slate-600 tabular-nums">
                          10.128.0.2
                        </span>
                      </div>
                      <span className="mt-0.5 block text-[11px] text-slate-500">
                        e2-medium · Direct via ens6
                      </span>
                    </button>
                  </div>

                  {/* asia-southeast1 subnet */}
                  <div className="rounded-lg border border-slate-200 bg-white p-3">
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span>asia-southeast1</span>
                      <span className="font-mono tabular-nums">10.148.0.0/20</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedVmId('mynet-notus-vm')}
                      className={`mt-2 w-full rounded-md border px-3 py-2 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                        selectedVmId === 'mynet-notus-vm'
                          ? 'border-blue-600 bg-blue-50/50'
                          : 'border-slate-200 bg-slate-50 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-slate-900">
                          mynet-notus-vm
                        </span>
                        <span className="font-mono text-xs text-slate-600 tabular-nums">
                          10.148.0.2
                        </span>
                      </div>
                      <span className="mt-0.5 block text-[11px] text-slate-500">
                        e2-medium · Cross-region subnet
                      </span>
                    </button>
                  </div>
                </div>
              </div>

              {/* VPC 2: managementnet */}
              <div
                className={`rounded-xl border p-4 transition-opacity ${
                  isHighlightedVpc('managementnet')
                    ? 'border-slate-200 bg-slate-50/50 opacity-100'
                    : 'border-slate-100 bg-slate-50/20 opacity-40'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/80 pb-2.5">
                  <div className="flex items-center gap-2">
                    <Network className="h-4 w-4 text-amber-600 shrink-0" aria-hidden="true" />
                    <span className="font-display text-sm font-semibold text-slate-900">
                      managementnet
                    </span>
                    <span className="text-xs text-slate-500">· Custom Mode (1 subnet)</span>
                  </div>
                  <span className="font-mono text-xs text-slate-500">
                    nic1 (ens5) → 10.130.0.3
                  </span>
                </div>

                <div className="mt-3 rounded-lg border border-slate-200 bg-white p-3">
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span>managementsubnet-us · us-central1</span>
                    <span className="font-mono tabular-nums">10.130.0.0/20</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedVmId('managementnet-us-vm')}
                    className={`mt-2 w-full rounded-md border px-3 py-2 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                      selectedVmId === 'managementnet-us-vm'
                        ? 'border-blue-600 bg-blue-50/50'
                        : isVmConnectedToSelected(VM_INSTANCES[3])
                        ? 'border-emerald-300 bg-emerald-50/30 hover:border-emerald-400'
                        : 'border-slate-200 bg-slate-50 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-900">
                        managementnet-us-vm
                      </span>
                      <span className="font-mono text-xs text-slate-600 tabular-nums">
                        10.130.0.2
                      </span>
                    </div>
                    <span className="mt-0.5 block text-[11px] text-slate-500">
                      e2-medium · Direct via ens5
                    </span>
                  </button>
                </div>
              </div>

              {/* VPC 3: privatenet */}
              <div
                className={`rounded-xl border p-4 transition-opacity ${
                  isHighlightedVpc('privatenet')
                    ? 'border-slate-200 bg-slate-50/50 opacity-100'
                    : 'border-slate-100 bg-slate-50/20 opacity-40'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/80 pb-2.5">
                  <div className="flex items-center gap-2">
                    <Network className="h-4 w-4 text-emerald-600 shrink-0" aria-hidden="true" />
                    <span className="font-display text-sm font-semibold text-slate-900">
                      privatenet
                    </span>
                    <span className="text-xs text-slate-500">· Custom Mode (2 subnets)</span>
                  </div>
                  <span className="font-mono text-xs text-slate-500">
                    nic0 (ens4, Primary) → 172.16.0.3
                  </span>
                </div>

                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="rounded-lg border border-slate-200 bg-white p-3">
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span>privatesubnet-us · us-central1</span>
                      <span className="font-mono tabular-nums">172.16.0.0/24</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedVmId('privatenet-us-vm')}
                      className={`mt-2 w-full rounded-md border px-3 py-2 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                        selectedVmId === 'privatenet-us-vm'
                          ? 'border-blue-600 bg-blue-50/50'
                          : isVmConnectedToSelected(VM_INSTANCES[4])
                          ? 'border-emerald-300 bg-emerald-50/30 hover:border-emerald-400'
                          : 'border-slate-200 bg-slate-50 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-slate-900">
                          privatenet-us-vm
                        </span>
                        <span className="font-mono text-xs text-slate-600 tabular-nums">
                          172.16.0.2
                        </span>
                      </div>
                      <span className="mt-0.5 block text-[11px] text-slate-500">
                        e2-medium · Direct via ens4 (Primary DNS)
                      </span>
                    </button>
                  </div>

                  <div className="rounded-lg border border-slate-200 bg-white p-3">
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span>privatesubnet-notus · asia-southeast1</span>
                      <span className="font-mono tabular-nums">172.20.0.0/20</span>
                    </div>
                    <div className="mt-2 rounded-md border border-dashed border-slate-200 bg-slate-50/60 px-3 py-2 text-xs text-slate-500">
                      Reserved non-US custom subnet (no VM deployed)
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Inspector Panel */}
        <aside className="lg:col-span-4 rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <span className="text-xs font-medium text-slate-500">
                Instance Inspector · {selectedVm.origin}
              </span>
              <h3 className="mt-1 font-display text-lg font-semibold text-slate-900">
                {selectedVm.name}
              </h3>
              <p className="mt-0.5 font-mono text-xs text-slate-500 tabular-nums">
                {selectedVm.zone} · {selectedVm.machineType} ({selectedVm.vcpus} vCPU,{' '}
                {selectedVm.memoryGb} GB)
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                onJumpToSimulator(
                  selectedVm.id,
                  selectedVm.id === 'vm-appliance' ? 'mynet-notus-vm' : 'managementnet-us-vm'
                )
              }
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-medium text-white whitespace-nowrap shrink-0 hover:bg-blue-700 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              <ArrowRightLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Test Ping
            </button>
          </div>

          <p className="mt-3 text-sm leading-relaxed text-slate-600">{selectedVm.summary}</p>

          <div className="mt-5">
            <h4 className="text-xs font-semibold text-slate-900">
              Network Interfaces ({selectedVm.nics.length})
            </h4>
            <div className="mt-2 divide-y divide-slate-100 border-y border-slate-100">
              {selectedVm.nics.map((nic) => (
                <div key={nic.nicName} className="py-3 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono font-semibold text-slate-900">
                      {nic.nicName} / {nic.linuxIf}
                      {nic.isDefaultRoute ? ' · Default Route' : ''}
                    </span>
                    <span className="font-mono text-slate-500">{nic.network}</span>
                  </div>
                  <div className="mt-1.5 grid grid-cols-2 gap-2 font-mono text-[11px] text-slate-600 tabular-nums">
                    <div>Internal: {nic.internalIp}</div>
                    <div>External: {nic.externalIp}</div>
                    <div>Subnet: {nic.subnetCidr}</div>
                    <div>MAC: {nic.mac}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {selectedVm.id === 'vm-appliance' && (
            <div className="mt-5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-900">
                <Info className="h-3.5 w-3.5 text-blue-600" aria-hidden="true" />
                Kernel Routing Summary (ip route)
              </div>
              <div className="mt-2 overflow-x-auto rounded-lg border border-slate-200 bg-slate-50 p-2.5">
                <table className="w-full text-left font-mono text-[11px] tabular-nums">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500">
                      <th className="pb-1.5 pr-2 font-medium">Prefix</th>
                      <th className="pb-1.5 pr-2 font-medium">Via</th>
                      <th className="pb-1.5 font-medium">Dev</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200/60 text-slate-700">
                    {VM_APPLIANCE_ROUTES.slice(0, 4).map((r) => (
                      <tr key={r.destination}>
                        <td className="py-1.5 pr-2">{r.destination}</td>
                        <td className="py-1.5 pr-2">{r.gateway}</td>
                        <td className="py-1.5 font-semibold">{r.dev}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          <div className="mt-5">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-900">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
              Applicable Firewall Rules ({vmFirewallRules.length})
            </div>
            <ul className="mt-2 space-y-1.5">
              {vmFirewallRules.slice(0, 5).map((rule) => (
                <li
                  key={rule.name}
                  className="flex items-center justify-between gap-2 text-xs text-slate-600"
                >
                  <span className="truncate font-mono text-[11px] text-slate-800">{rule.name}</span>
                  <span
                    className={`shrink-0 font-mono text-[11px] font-medium ${
                      rule.action === 'ALLOW' ? 'text-emerald-700' : 'text-red-700'
                    }`}
                  >
                    {rule.action} · {rule.protocols}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>

      {/* VPC Summary Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {VPC_NETWORKS.map((vpc) => (
          <div key={vpc.id} className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="flex items-center justify-between">
              <span className="font-display text-sm font-semibold text-slate-900">{vpc.name}</span>
              <span className="text-xs text-slate-500">{vpc.mode} mode</span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{vpc.purpose}</p>
            <div className="mt-3 flex items-center gap-3 border-t border-slate-100 pt-2.5 font-mono text-[11px] text-slate-500 tabular-nums">
              <span>{vpc.subnetCount} subnets</span>
              <span aria-hidden="true">·</span>
              <span>{vpc.firewallRuleCount} rules</span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
