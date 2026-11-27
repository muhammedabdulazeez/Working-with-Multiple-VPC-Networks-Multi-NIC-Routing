terraform {
  required_version = ">= 1.5.0"
  required_providers {
    google = {
      source  = "hashicorp/google"
      version = "~> 6.0"
    }
  }
}

variable "project_id" {
  type        = string
  description = "Google Cloud Project ID"
  default     = "qwiklabs-gcp-01-e4e3535667ca"
}

variable "us_region" {
  type    = string
  default = "us-central1"
}

variable "us_zone" {
  type    = string
  default = "us-central1-c"
}

variable "notus_region" {
  type    = string
  default = "asia-southeast1"
}

provider "google" {
  project = var.project_id
  region  = var.us_region
}

# Custom VPC: managementnet
resource "google_compute_network" "managementnet" {
  name                    = "managementnet"
  auto_create_subnetworks = false
}

resource "google_compute_subnetwork" "managementsubnet_us" {
  name          = "managementsubnet-us"
  ip_cidr_range = "10.130.0.0/20"
  region        = var.us_region
  network       = google_compute_network.managementnet.id
}

resource "google_compute_firewall" "managementnet_allow_icmp_ssh_rdp" {
  name    = "managementnet-allow-icmp-ssh-rdp"
  network = google_compute_network.managementnet.name

  allow {
    protocol = "icmp"
  }
  allow {
    protocol = "tcp"
    ports    = ["22", "3389"]
  }

  source_ranges = ["0.0.0.0/0"]
  priority      = 1000
}

# Custom VPC: privatenet
resource "google_compute_network" "privatenet" {
  name                    = "privatenet"
  auto_create_subnetworks = false
}

resource "google_compute_subnetwork" "privatesubnet_us" {
  name          = "privatesubnet-us"
  ip_cidr_range = "172.16.0.0/24"
  region        = var.us_region
  network       = google_compute_network.privatenet.id
}

resource "google_compute_subnetwork" "privatesubnet_notus" {
  name          = "privatesubnet-notus"
  ip_cidr_range = "172.20.0.0/20"
  region        = var.notus_region
  network       = google_compute_network.privatenet.id
}

resource "google_compute_firewall" "privatenet_allow_icmp_ssh_rdp" {
  name    = "privatenet-allow-icmp-ssh-rdp"
  network = google_compute_network.privatenet.name

  allow {
    protocol = "icmp"
  }
  allow {
    protocol = "tcp"
    ports    = ["22", "3389"]
  }

  source_ranges = ["0.0.0.0/0"]
  priority      = 1000
}

# Single-NIC VMs
resource "google_compute_instance" "managementnet_us_vm" {
  name         = "managementnet-us-vm"
  machine_type = "e2-medium"
  zone         = var.us_zone

  boot_disk {
    initialize_params {
      image = "debian-cloud/debian-12"
    }
  }

  network_interface {
    subnetwork = google_compute_subnetwork.managementsubnet_us.id
    access_config {}
  }
}

resource "google_compute_instance" "privatenet_us_vm" {
  name         = "privatenet-us-vm"
  machine_type = "e2-medium"
  zone         = var.us_zone

  boot_disk {
    initialize_params {
      image = "debian-cloud/debian-12"
    }
  }

  network_interface {
    subnetwork = google_compute_subnetwork.privatesubnet_us.id
    access_config {}
  }
}

# Multi-NIC Appliance spanning privatenet, managementnet, and pre-existing mynetwork
resource "google_compute_instance" "vm_appliance" {
  name         = "vm-appliance"
  machine_type = "e2-standard-4"
  zone         = var.us_zone

  boot_disk {
    initialize_params {
      image = "debian-cloud/debian-12"
    }
  }

  network_interface {
    subnetwork = google_compute_subnetwork.privatesubnet_us.id
    access_config {}
  }

  network_interface {
    subnetwork = google_compute_subnetwork.managementsubnet_us.id
    access_config {}
  }

  network_interface {
    subnetwork = "projects/${var.project_id}/regions/${var.us_region}/subnetworks/mynetwork"
    access_config {}
  }
}
