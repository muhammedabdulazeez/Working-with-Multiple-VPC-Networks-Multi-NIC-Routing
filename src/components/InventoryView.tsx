import React, { useState } from 'react';
import { Search } from 'lucide-react';
import { VPC_NETWORKS, FIREWALL_RULES, VM_INSTANCES } from '../data/labData';

export const InventoryView: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'vms' | 'vpcs' | 'firewalls'>('vms');
  const [query, setQuery] = useState('');
  const [vpcFilter, setVpcFilter] = useState('all');

  const q = query.trim().toLowerCase();

  const filteredVms = VM_INSTANCES.filter((vm) => {
    const matchesVpc =
      vpcFilter === 'all' || vm.nics.some((nic) => nic.network === vpcFilter);
    const matchesSearch =
      !q ||
      vm.name.toLowerCase().includes(q) ||
      vm.zone.toLowerCase().includes(q) ||
      vm.nics.some((n) => n.internalIp.includes(q) || n.externalIp.includes(q));
    return matchesVpc && matchesSearch;
  });

  const filteredRules = FIREWALL_RULES.filter((rule) => {
    const matchesVpc = vpcFilter === 'all' || rule.network === vpcFilter;
    const matchesSearch =
      !q ||
      rule.name.toLowerCase().includes(q) ||
      rule.network.toLowerCase().includes(q) ||
      rule.protocols.toLowerCase().includes(q);
    return matchesVpc && matchesSearch;
  });

  const allSubnets = VPC_NETWORKS.flatMap((vpc) => vpc.subnets).filter((sub) => {
    const matchesVpc = vpcFilter === 'all' || sub.network === vpcFilter;
    const matchesSearch =
      !q ||
      sub.name.toLowerCase().includes(q) ||
      sub.network.toLowerCase().includes(q) ||
      sub.region.toLowerCase().includes(q) ||
      sub.cidr.includes(q);
    return matchesVpc && matchesSearch;
  });

  return (
    <section aria-labelledby="inventory-heading" className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h2 id="inventory-heading" className="text-2xl font-semibold tracking-tight text-slate-900">
            Provisioned Resource Inventory
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Exact Compute Engine instances, VPC subnets, and firewall rules verified in project{' '}
            <span className="font-mono text-slate-800">qwiklabs-gcp-01-e4e3535667ca</span>.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Resource inventory categories"
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white p-1"
        >
          {[
            { id: 'vms', label: `VM Instances (${VM_INSTANCES.length})` },
            { id: 'vpcs', label: `Subnets (${allSubnets.length})` },
            { id: 'firewalls', label: `Firewall Rules (${FIREWALL_RULES.length})` },
          ].map((tab) => (
            <button
              key={tab.id}
              role="tab"
              aria-selected={activeTab === tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as 'vms' | 'vpcs' | 'firewalls')}
              className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                activeTab === tab.id
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by name, IP, CIDR, or region..."
            aria-label="Filter resources"
            className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs text-slate-500 mr-1">VPC:</span>
          {['all', 'mynetwork', 'managementnet', 'privatenet', 'default'].map((net) => (
            <button
              key={net}
              type="button"
              onClick={() => setVpcFilter(net)}
              className={`rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                vpcFilter === net
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {net === 'all' ? 'All' : net}
            </button>
          ))}
        </div>
      </div>

      {/* Data Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        {activeTab === 'vms' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500">
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Zone</th>
                  <th className="px-4 py-3">Machine Type</th>
                  <th className="px-4 py-3">Network / NICs</th>
                  <th className="px-4 py-3">Internal IP</th>
                  <th className="px-4 py-3">External IP</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredVms.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-8 text-center text-sm text-slate-500">
                      No VM instances match your current filter.
                    </td>
                  </tr>
                ) : (
                  filteredVms.map((vm) => (
                    <tr key={vm.id} className="hover:bg-slate-50/80">
                      <td className="px-4 py-3 font-medium text-slate-900">
                        <div>{vm.name}</div>
                        <div className="text-xs font-normal text-slate-500">{vm.origin}</div>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-slate-700">{vm.zone}</td>
                      <td className="px-4 py-3 font-mono text-xs text-slate-700">
                        {vm.machineType}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-slate-700">
                        {vm.nics.map((n) => (
                          <div key={n.nicName}>
                            {n.nicName} · {n.network}
                          </div>
                        ))}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-slate-800 tabular-nums">
                        {vm.nics.map((n) => (
                          <div key={n.nicName}>{n.internalIp}</div>
                        ))}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-slate-600 tabular-nums">
                        {vm.nics.map((n) => (
                          <div key={n.nicName}>{n.externalIp}</div>
                        ))}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs font-medium text-emerald-700">
                        {vm.status}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'vpcs' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500">
                  <th className="px-4 py-3">Subnet Name</th>
                  <th className="px-4 py-3">VPC Network</th>
                  <th className="px-4 py-3">Region</th>
                  <th className="px-4 py-3">IPv4 Range (CIDR)</th>
                  <th className="px-4 py-3">Gateway IP</th>
                  <th className="px-4 py-3">Stack</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {allSubnets.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-sm text-slate-500">
                      No subnets match your current filter.
                    </td>
                  </tr>
                ) : (
                  allSubnets.map((sub) => (
                    <tr key={sub.id} className="hover:bg-slate-50/80">
                      <td className="px-4 py-3 font-medium text-slate-900">{sub.name}</td>
                      <td className="px-4 py-3 font-mono text-xs text-slate-700">{sub.network}</td>
                      <td className="px-4 py-3 font-mono text-xs text-slate-700">{sub.region}</td>
                      <td className="px-4 py-3 font-mono text-xs font-medium text-slate-900 tabular-nums">
                        {sub.cidr}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-slate-600 tabular-nums">
                        {sub.gateway}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-slate-500">
                        {sub.stackType}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'firewalls' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500">
                  <th className="px-4 py-3">Rule Name</th>
                  <th className="px-4 py-3">VPC Network</th>
                  <th className="px-4 py-3">Direction</th>
                  <th className="px-4 py-3 text-right">Priority</th>
                  <th className="px-4 py-3">Action</th>
                  <th className="px-4 py-3">Protocols / Ports</th>
                  <th className="px-4 py-3">Filter Ranges</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredRules.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-8 text-center text-sm text-slate-500">
                      No firewall rules match your current filter.
                    </td>
                  </tr>
                ) : (
                  filteredRules.map((rule) => (
                    <tr key={rule.name} className="hover:bg-slate-50/80">
                      <td className="px-4 py-3 font-mono text-xs font-medium text-slate-900">
                        <div>{rule.name}</div>
                        <div className="font-sans text-[11px] font-normal text-slate-500">
                          {rule.origin}
                        </div>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-slate-700">{rule.network}</td>
                      <td className="px-4 py-3 font-mono text-xs text-slate-600">
                        {rule.direction}
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-xs text-slate-700 tabular-nums">
                        {rule.priority}
                      </td>
                      <td
                        className={`px-4 py-3 font-mono text-xs font-semibold ${
                          rule.action === 'ALLOW' ? 'text-emerald-700' : 'text-red-700'
                        }`}
                      >
                        {rule.action}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-slate-700">
                        {rule.protocols}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-slate-600">
                        {rule.sourceOrDest}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
};
