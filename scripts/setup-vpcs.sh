#!/usr/bin/env bash
set -euo pipefail

PROJECT_ID="${GCP_PROJECT_ID:-qwiklabs-gcp-01-e4e3535667ca}"
US_REGION="${US_REGION:-us-central1}"
US_ZONE="${US_ZONE:-us-central1-c}"
NOTUS_REGION="${NOTUS_REGION:-asia-southeast1}"

gcloud config set project "${PROJECT_ID}"

echo "1/4 Creating custom VPC networks and subnets..."
gcloud compute networks create managementnet --subnet-mode=custom
gcloud compute networks subnets create managementsubnet-us \
  --network=managementnet \
  --region="${US_REGION}" \
  --range=10.130.0.0/20

gcloud compute networks create privatenet --subnet-mode=custom
gcloud compute networks subnets create privatesubnet-us \
  --network=privatenet \
  --region="${US_REGION}" \
  --range=172.16.0.0/24
gcloud compute networks subnets create privatesubnet-notus \
  --network=privatenet \
  --region="${NOTUS_REGION}" \
  --range=172.20.0.0/20

echo "2/4 Creating ingress firewall rules for managementnet and privatenet..."
gcloud compute firewall-rules create managementnet-allow-icmp-ssh-rdp \
  --direction=INGRESS \
  --priority=1000 \
  --network=managementnet \
  --action=ALLOW \
  --rules=icmp,tcp:22,tcp:3389 \
  --source-ranges=0.0.0.0/0

gcloud compute firewall-rules create privatenet-allow-icmp-ssh-rdp \
  --direction=INGRESS \
  --priority=1000 \
  --network=privatenet \
  --action=ALLOW \
  --rules=icmp,tcp:22,tcp:3389 \
  --source-ranges=0.0.0.0/0

echo "3/4 Provisioning single-NIC Compute Engine instances..."
gcloud compute instances create managementnet-us-vm \
  --zone="${US_ZONE}" \
  --machine-type=e2-medium \
  --subnet=managementsubnet-us

gcloud compute instances create privatenet-us-vm \
  --zone="${US_ZONE}" \
  --machine-type=e2-medium \
  --subnet=privatesubnet-us

echo "4/4 Provisioning multi-NIC vm-appliance (privatenet, managementnet, mynetwork)..."
gcloud compute instances create vm-appliance \
  --zone="${US_ZONE}" \
  --machine-type=e2-standard-4 \
  --network-interface=subnet=privatesubnet-us \
  --network-interface=subnet=managementsubnet-us \
  --network-interface=subnet=mynetwork

echo "Done. Current instances:"
gcloud compute instances list --sort-by=ZONE
