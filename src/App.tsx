import React, { useState } from 'react';
import { TopologyExplorer } from './components/TopologyExplorer';
import { ConnectivitySimulator } from './components/ConnectivitySimulator';
import { InventoryView } from './components/InventoryView';
import { EvidenceGallery } from './components/EvidenceGallery';
import { RepoDocsView, downloadTextFile } from './components/RepoDocsView';
import { LAB_METADATA, VPC_NETWORKS, VM_INSTANCES, FIREWALL_RULES, LAB_SCREENSHOTS } from './data/labData';

const QUICK_README = `# Working with Multiple VPC Networks & Multi-NIC Routing

Author: ${LAB_METADATA.authorName} (${LAB_METADATA.githubUser}/${LAB_METADATA.repoName})
Project ID: ${LAB_METADATA.projectId}
Primary Region / Zone: ${LAB_METADATA.primaryRegion} (${LAB_METADATA.primaryZone})
Secondary Region / Zone: ${LAB_METADATA.secondaryRegion} (${LAB_METADATA.secondaryZone})

See full README.md in the repository root for complete gcloud CLI, Terraform, and routing verification documentation.
`;

export function App() {
  const [simSource, setSimSource] = useState<string>('vm-appliance');
  const [simTarget, setSimTarget] = useState<string>('mynet-notus-vm');
  const [simKey, setSimKey] = useState<number>(0);

  const handleJumpToSimulator = (sourceId: string, targetId: string) => {
    setSimSource(sourceId);
    setSimTarget(targetId);
    setSimKey((k) => k + 1);
    const el = document.getElementById('connectivity');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Top Bar: 3-zone contract */}
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-xs">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6 lg:px-8">
          <a
            href="#top"
            className="font-display text-base font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            GCP Multi-VPC Lab
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
          >
            <a
              href="#topology"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Topology
            </a>
            <a
              href="#connectivity"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Connectivity
            </a>
            <a
              href="#inventory"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Inventory
            </a>
            <a
              href="#evidence"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Evidence
            </a>
            <a
              href="#repository"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Repo &amp; IaC
            </a>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => downloadTextFile('README.md', QUICK_README)}
              className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white whitespace-nowrap shrink-0 hover:bg-slate-800 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              Export README
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="mx-auto max-w-7xl space-y-16 px-4 py-10 sm:px-6 lg:px-8">
        {/* Hero Overview */}
        <section aria-labelledby="hero-title" className="space-y-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-stretch">
            <div className="lg:col-span-7 flex flex-col justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span className="font-medium text-slate-700">{LAB_METADATA.authorName}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono">{LAB_METADATA.repoName}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono">{LAB_METADATA.projectId}</span>
                  <span aria-hidden="true">·</span>
                  <span>{LAB_METADATA.dateLabel}</span>
                </div>

                <h1
                  id="hero-title"
                  className="mt-3 max-w-2xl font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl [text-wrap:balance]"
                >
                  Working with Multiple VPC Networks &amp; Multi-NIC Routing
                </h1>

                <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600">
                  A complete Google Cloud networking lab implementation and GitHub portfolio
                  repository. Demonstrates custom VPC isolation, cross-region internal routing,
                  and a three-interface Compute Engine appliance bridging{' '}
                  <span className="font-mono text-sm text-slate-800">privatenet</span>,{' '}
                  <span className="font-mono text-sm text-slate-800">managementnet</span>, and{' '}
                  <span className="font-mono text-sm text-slate-800">mynetwork</span>.
                </p>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <a
                  href="#topology"
                  className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white whitespace-nowrap shrink-0 hover:bg-blue-700 transition-colors"
                >
                  Explore Topology
                </a>
                <a
                  href="#repository"
                  className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 whitespace-nowrap shrink-0 hover:bg-slate-100 transition-colors"
                >
                  Inspect Terraform &amp; gcloud
                </a>
              </div>
            </div>

            <div className="lg:col-span-5 overflow-hidden rounded-xl border border-slate-200 bg-white p-3">
              <img
                src="/assets/aistudio/Screenshot_From_2026-11-27_10-02-16_2b443435.png"
                alt="Google Cloud Multi-VPC network architecture diagram showing vm-appliance connected across mynetwork, managementnet, and privatenet"
                referrerPolicy="no-referrer"
                className="h-full w-full rounded-lg object-cover"
              />
            </div>
          </div>

          {/* 4-Column Summary Strip */}
          <div className="grid grid-cols-2 gap-4 border-y border-slate-200 py-6 lg:grid-cols-4">
            <div>
              <div className="text-xs font-medium text-slate-500">VPC Networks</div>
              <div className="mt-1 font-display text-2xl font-semibold text-slate-900 tabular-nums">
                {VPC_NETWORKS.length}
              </div>
              <div className="mt-0.5 text-xs text-slate-600">2 Custom · 2 Auto Mode</div>
            </div>

            <div>
              <div className="text-xs font-medium text-slate-500">Compute Instances</div>
              <div className="mt-1 font-display text-2xl font-semibold text-slate-900 tabular-nums">
                {VM_INSTANCES.length}
              </div>
              <div className="mt-0.5 text-xs text-slate-600">4 Single-NIC · 1 Multi-NIC</div>
            </div>

            <div>
              <div className="text-xs font-medium text-slate-500">Firewall Policies</div>
              <div className="mt-1 font-display text-2xl font-semibold text-slate-900 tabular-nums">
                {FIREWALL_RULES.length}
              </div>
              <div className="mt-0.5 text-xs text-slate-600">Ingress ICMP/SSH &amp; Egress</div>
            </div>

            <div>
              <div className="text-xs font-medium text-slate-500">Execution Captures</div>
              <div className="mt-1 font-display text-2xl font-semibold text-slate-900 tabular-nums">
                {LAB_SCREENSHOTS.length}
              </div>
              <div className="mt-0.5 text-xs text-slate-600">Console, Cloud Shell &amp; SSH</div>
            </div>
          </div>
        </section>

        {/* Section 1: Topology */}
        <div id="topology" className="scroll-mt-20">
          <TopologyExplorer onJumpToSimulator={handleJumpToSimulator} />
        </div>

        {/* Section 2: Connectivity & Multi-NIC Route Tracer */}
        <div id="connectivity" className="scroll-mt-20 border-t border-slate-200 pt-14">
          <ConnectivitySimulator
            key={simKey}
            initialSourceId={simSource}
            initialTargetId={simTarget}
          />
        </div>

        {/* Section 3: Resource Inventory */}
        <div id="inventory" className="scroll-mt-20 border-t border-slate-200 pt-14">
          <InventoryView />
        </div>

        {/* Section 4: 40 Lab Verification Screenshots */}
        <div id="evidence" className="scroll-mt-20 border-t border-slate-200 pt-14">
          <EvidenceGallery />
        </div>

        {/* Section 5: GitHub Repo & IaC */}
        <div id="repository" className="scroll-mt-20 border-t border-slate-200 pt-14">
          <RepoDocsView />
        </div>
      </main>

      <footer className="mt-16 border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div>
            {LAB_METADATA.authorName} ·{' '}
            <span className="font-mono text-slate-700">
              {LAB_METADATA.githubUser}/{LAB_METADATA.repoName}
            </span>{' '}
            · <span className="font-mono text-slate-700">{LAB_METADATA.projectId}</span>
          </div>
          <div className="flex items-center gap-4">
            <a href="#topology" className="hover:text-slate-900">
              Topology
            </a>
            <a href="#connectivity" className="hover:text-slate-900">
              Connectivity
            </a>
            <a href="#evidence" className="hover:text-slate-900">
              Evidence
            </a>
            <a href="#repository" className="hover:text-slate-900">
              Repo &amp; IaC
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
