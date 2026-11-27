import React, { useState } from 'react';
import { Copy, Check, Download, GitBranch } from 'lucide-react';

const README_SOURCE = `# Working with Multiple VPC Networks & Multi-NIC Routing

An architecture portfolio, interactive network explorer, and reproducible Infrastructure-as-Code (IaC) repository by **Muhammed Abdulazeez** (\`muhammedabdulazeez/working-with-multiple-vpc-networks-multi-nic-routing\`) documenting the **Google Cloud Working with Multiple VPC Networks** lab (\`qwiklabs-gcp-01-e4e3535667ca\`).

## Architecture Overview

This project provisions and verifies isolation and multi-interface routing across three distinct Google Cloud VPC networks:

| VPC Network | Mode | Subnets | CIDR Ranges | Region(s) |
| :--- | :--- | :--- | :--- | :--- |
| \`mynetwork\` | Auto | 24 regional subnets | \`10.128.0.0/20\` (\`us-central1\`), \`10.148.0.0/20\` (\`asia-southeast1\`) | Global Auto |
| \`managementnet\` | Custom | \`managementsubnet-us\` | \`10.130.0.0/20\` | \`us-central1\` |
| \`privatenet\` | Custom | \`privatesubnet-us\`, \`privatesubnet-notus\` | \`172.16.0.0/24\`, \`172.20.0.0/20\` | \`us-central1\`, \`asia-southeast1\` |

## Key Networking Findings

1. **VPC Boundary Isolation**: Even within \`us-central1-c\`, \`mynet-us-vm\` (\`10.128.0.2\`) cannot ping \`managementnet-us-vm\` (\`10.130.0.2\`) over internal IP addresses (100% packet loss).
2. **Multi-NIC Bridging (\`vm-appliance\`)**: Attaching \`ens4\` (\`172.16.0.3\`), \`ens5\` (\`10.130.0.3\`), and \`ens6\` (\`10.128.0.3\`) reaches directly connected subnets across all three VPCs.
3. **Primary Interface Default Route Behavior**: Because \`default via 172.16.0.1 dev ens4\` owns the default route, internal pings from \`vm-appliance\` to \`mynet-notus-vm\` (\`10.148.0.2\`) fail with 100% packet loss unless Linux policy routing is configured.`;

const GCLOUD_SCRIPT = `#!/usr/bin/env bash
set -euo pipefail

PROJECT_ID="\${GCP_PROJECT_ID:-qwiklabs-gcp-01-e4e3535667ca}"
US_REGION="\${US_REGION:-us-central1}"
US_ZONE="\${US_ZONE:-us-central1-c}"
NOTUS_REGION="\${NOTUS_REGION:-asia-southeast1}"

gcloud config set project "\${PROJECT_ID}"

# 1. Create custom VPC networks & subnets
gcloud compute networks create managementnet --subnet-mode=custom
gcloud compute networks subnets create managementsubnet-us \\
  --network=managementnet --region="\${US_REGION}" --range=10.130.0.0/20

gcloud compute networks create privatenet --subnet-mode=custom
gcloud compute networks subnets create privatesubnet-us \\
  --network=privatenet --region="\${US_REGION}" --range=172.16.0.0/24
gcloud compute networks subnets create privatesubnet-notus \\
  --network=privatenet --region="\${NOTUS_REGION}" --range=172.20.0.0/20

# 2. Create ingress firewall rules
gcloud compute firewall-rules create managementnet-allow-icmp-ssh-rdp \\
  --direction=INGRESS --priority=1000 --network=managementnet \\
  --action=ALLOW --rules=icmp,tcp:22,tcp:3389 --source-ranges=0.0.0.0/0

gcloud compute firewall-rules create privatenet-allow-icmp-ssh-rdp \\
  --direction=INGRESS --priority=1000 --network=privatenet \\
  --action=ALLOW --rules=icmp,tcp:22,tcp:3389 --source-ranges=0.0.0.0/0

# 3. Create single-NIC VMs & 3-NIC vm-appliance
gcloud compute instances create managementnet-us-vm \\
  --zone="\${US_ZONE}" --machine-type=e2-medium --subnet=managementsubnet-us

gcloud compute instances create privatenet-us-vm \\
  --zone="\${US_ZONE}" --machine-type=e2-medium --subnet=privatesubnet-us

gcloud compute instances create vm-appliance \\
  --zone="\${US_ZONE}" --machine-type=e2-standard-4 \\
  --network-interface=subnet=privatesubnet-us \\
  --network-interface=subnet=managementsubnet-us \\
  --network-interface=subnet=mynetwork`;

const TERRAFORM_SOURCE = `resource "google_compute_network" "managementnet" {
  name                    = "managementnet"
  auto_create_subnetworks = false
}

resource "google_compute_subnetwork" "managementsubnet_us" {
  name          = "managementsubnet-us"
  ip_cidr_range = "10.130.0.0/20"
  region        = "us-central1"
  network       = google_compute_network.managementnet.id
}

resource "google_compute_network" "privatenet" {
  name                    = "privatenet"
  auto_create_subnetworks = false
}

resource "google_compute_subnetwork" "privatesubnet_us" {
  name          = "privatesubnet-us"
  ip_cidr_range = "172.16.0.0/24"
  region        = "us-central1"
  network       = google_compute_network.privatenet.id
}

resource "google_compute_instance" "vm_appliance" {
  name         = "vm-appliance"
  machine_type = "e2-standard-4"
  zone         = "us-central1-c"

  boot_disk {
    initialize_params { image = "debian-cloud/debian-12" }
  }

  network_interface { subnetwork = google_compute_subnetwork.privatesubnet_us.id }
  network_interface { subnetwork = google_compute_subnetwork.managementsubnet_us.id }
  network_interface { subnetwork = "mynetwork" }
}`;

const GIT_COMMANDS = `git init
git add .
git commit -m "Add working-with-multiple-vpc-networks-multi-nic-routing explorer and lab captures"
git branch -M main
git remote add origin https://github.com/muhammedabdulazeez/working-with-multiple-vpc-networks-multi-nic-routing.git
git push -u origin main`;

export function downloadTextFile(filename: string, content: string) {
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export const RepoDocsView: React.FC = () => {
  const [selectedFile, setSelectedFile] = useState<'readme' | 'gcloud' | 'terraform'>('readme');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const fileMap = {
    readme: { name: 'README.md', content: README_SOURCE },
    gcloud: { name: 'scripts/setup-vpcs.sh', content: GCLOUD_SCRIPT },
    terraform: { name: 'terraform/main.tf', content: TERRAFORM_SOURCE },
  };

  const active = fileMap[selectedFile];

  const handleCopy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // Fallback ignored if clipboard permissions are restricted
    }
  };

  return (
    <section aria-labelledby="repo-heading" className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h2 id="repo-heading" className="text-2xl font-semibold tracking-tight text-slate-900">
            GitHub Repository & Infrastructure-as-Code
          </h2>
          <p className="mt-1 max-w-2xl text-sm text-slate-600">
            All repository files (<span className="font-mono">README.md</span>,{' '}
            <span className="font-mono">scripts/setup-vpcs.sh</span>, and{' '}
            <span className="font-mono">terraform/main.tf</span>) are included directly in this
            workspace and ready to push to GitHub.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => downloadTextFile(active.name.split('/').pop()!, active.content)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 whitespace-nowrap shrink-0 hover:bg-slate-50"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            Download {active.name}
          </button>
          <button
            type="button"
            onClick={() => handleCopy('file', active.content)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-medium text-white whitespace-nowrap shrink-0 hover:bg-slate-800"
          >
            {copiedKey === 'file' ? (
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            {copiedKey === 'file' ? 'Copied' : 'Copy File'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        {/* File Viewer */}
        <div className="lg:col-span-8 overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-4 py-2.5">
            <div className="flex items-center gap-1">
              {(
                [
                  { id: 'readme', label: 'README.md' },
                  { id: 'gcloud', label: 'scripts/setup-vpcs.sh' },
                  { id: 'terraform', label: 'terraform/main.tf' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSelectedFile(tab.id)}
                  className={`rounded-md px-3 py-1.5 font-mono text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                    selectedFile === tab.id
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            <span className="font-mono text-[11px] text-slate-500">UTF-8</span>
          </div>

          <pre className="max-h-[480px] overflow-auto p-5 font-mono text-xs leading-relaxed text-slate-800">
            <code>{active.content}</code>
          </pre>
        </div>

        {/* GitHub Push Checklist */}
        <aside className="lg:col-span-4 space-y-5 rounded-xl border border-slate-200 bg-white p-5">
          <div>
            <div className="flex items-center gap-2">
              <GitBranch className="h-4 w-4 text-blue-600" aria-hidden="true" />
              <h3 className="font-display text-sm font-semibold text-slate-900">
                Push to GitHub
              </h3>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              Run these commands from the project root after exporting or downloading the workspace
              repository.
            </p>
          </div>

          <div className="overflow-hidden rounded-lg border border-slate-800 bg-slate-950 text-slate-100">
            <div className="flex items-center justify-between border-b border-slate-800 px-3 py-2 text-[11px] text-slate-400">
              <span className="font-mono">git CLI</span>
              <button
                type="button"
                onClick={() => handleCopy('git', GIT_COMMANDS)}
                className="inline-flex items-center gap-1 text-slate-300 hover:text-white"
              >
                {copiedKey === 'git' ? (
                  <Check className="h-3 w-3" aria-hidden="true" />
                ) : (
                  <Copy className="h-3 w-3" aria-hidden="true" />
                )}
                {copiedKey === 'git' ? 'Copied' : 'Copy'}
              </button>
            </div>
            <pre className="overflow-x-auto p-3 font-mono text-[11px] leading-relaxed text-slate-200">
              <code>{GIT_COMMANDS}</code>
            </pre>
          </div>

          <div className="border-t border-slate-100 pt-4">
            <h4 className="text-xs font-semibold text-slate-900">Included Repository Assets</h4>
            <ul className="mt-2 space-y-1.5 font-mono text-xs text-slate-600">
              <li>README.md — Full architecture & findings</li>
              <li>scripts/setup-vpcs.sh — gcloud CLI script</li>
              <li>terraform/main.tf — Declarative HCL config</li>
              <li>public/assets/aistudio/ — 40 lab captures</li>
              <li>src/ — Interactive topology & route explorer</li>
            </ul>
          </div>
        </aside>
      </div>
    </section>
  );
};
