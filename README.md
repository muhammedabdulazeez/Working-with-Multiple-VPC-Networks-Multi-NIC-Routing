# Working with Multiple VPC Networks & Multi-NIC Routing

An architecture portfolio, interactive network explorer, and reproducible Infrastructure-as-Code (IaC) repository by **Muhammed Abdulazeez** (`muhammedabdulazeez/working-with-multiple-vpc-networks-multi-nic-routing`) documenting the **Google Cloud Working with Multiple VPC Networks** lab (`qwiklabs-gcp-01-e4e3535667ca`).

## Architecture Overview

This project provisions and verifies isolation and multi-interface routing across three distinct Google Cloud VPC networks:

| VPC Network | Mode | Subnets | CIDR Ranges | Region(s) |
| :--- | :--- | :--- | :--- | :--- |
| `mynetwork` | Auto | 24 regional subnets | `10.128.0.0/20` (`us-central1`), `10.148.0.0/20` (`asia-southeast1`) | Global Auto |
| `managementnet` | Custom | `managementsubnet-us` | `10.130.0.0/20` | `us-central1` |
| `privatenet` | Custom | `privatesubnet-us`, `privatesubnet-notus` | `172.16.0.0/24`, `172.20.0.0/20` | `us-central1`, `asia-southeast1` |

## Compute Engine Inventory

| Instance | Zone | Machine Type | Network Interface(s) | Internal IP(s) | External IP(s) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `mynet-us-vm` | `us-central1-c` | `e2-medium` | `nic0` (`mynetwork`) | `10.128.0.2` | `35.255.173.113` |
| `mynet-notus-vm` | `asia-southeast1-b` | `e2-medium` | `nic0` (`mynetwork`) | `10.148.0.2` | `34.21.174.221` |
| `managementnet-us-vm` | `us-central1-c` | `e2-medium` | `nic0` (`managementsubnet-us`) | `10.130.0.2` | `35.253.105.55` |
| `privatenet-us-vm` | `us-central1-c` | `e2-medium` | `nic0` (`privatesubnet-us`) | `172.16.0.2` | `34.70.238.122` |
| `vm-appliance` | `us-central1-c` | `e2-standard-4` | `nic0` (`privatesubnet-us`), `nic1` (`managementsubnet-us`), `nic2` (`mynetwork`) | `172.16.0.3`, `10.130.0.3`, `10.128.0.3` | `34.71.117.28`, `35.224.170.77`, `34.67.232.114` |

## Key Networking Findings

1. **VPC Boundary Isolation**: Even when co-located in the exact same Compute Engine zone (`us-central1-c`), `mynet-us-vm` (`10.128.0.2`) cannot reach `managementnet-us-vm` (`10.130.0.2`) or `privatenet-us-vm` (`172.16.0.2`) over internal IP addresses (100% packet loss) because Google Cloud VPCs are isolated private routing domains by default.
2. **Multi-NIC Bridging (`vm-appliance`)**: Attaching `ens4` (`172.16.0.3`), `ens5` (`10.130.0.3`), and `ens6` (`10.128.0.3`) to non-overlapping subnets lets `vm-appliance` reach directly connected subnets across all three VPCs (`privatenet-us-vm` at `0.97 ms`, `managementnet-us-vm` at `0.93 ms`, and `mynet-us-vm` at `1.06 ms`).
3. **Primary Interface Default Route Behavior**: Because Linux assigns a single default gateway to the primary NIC (`default via 172.16.0.1 dev ens4`), internal pings from `vm-appliance` to `mynet-notus-vm` (`10.148.0.2` in `asia-southeast1`) fail with 100% packet loss—the destination subnet `10.148.0.0/20` is not in the directly connected route table, so packets exit `ens4` into `privatenet` instead of `ens6` (`mynetwork`). Resolving this requires Linux policy-based routing (`ip rule` / `ip route table`).

## Repository Structure

```text
├── README.md                  # Lab documentation & architectural summary
├── scripts/
│   └── setup-vpcs.sh          # Reproducible gcloud CLI provisioning script
├── terraform/
│   └── main.tf                # Terraform declarative GCP Multi-VPC blueprint
├── public/
│   └── assets/aistudio/       # 40 timestamped lab execution screenshots
└── src/                       # Interactive React + TypeScript architecture explorer
```

## Running the Interactive Explorer

```bash
npm install
npm run dev
```

Open `http://localhost:3000` to inspect the interactive VPC topology, simulate internal/external connectivity paths, review firewall rules and routing tables, and browse all 40 execution screenshots.

## Deploying to Vercel

1. Push this repository to GitHub.
2. Open [vercel.com/new](https://vercel.com/new) and import the GitHub repository.
3. Vercel automatically detects **Vite** (`vercel.json` sets `npm run build` and `dist`). Click **Deploy**—no environment variables are required.

## Provisioning in Google Cloud

```bash
export GCP_PROJECT_ID="your-project-id"
export US_REGION="us-central1"
export US_ZONE="us-central1-c"
export NOTUS_REGION="asia-southeast1"
export NOTUS_ZONE="asia-southeast1-b"

chmod +x scripts/setup-vpcs.sh
./scripts/setup-vpcs.sh
```
