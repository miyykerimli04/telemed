terraform {
  required_providers {
    gcore = { source = "G-Core/gcore", version = "~> 0.34" }
  }
}
provider "gcore" { permanent_api_token = var.gcore_token }

locals {
  project = "telemed-prod"
  region  = "Baku" # in-country only; DR copy in Yevlakh
}

resource "gcore_network" "vnet" {
  project_name = local.project
  region_name  = local.region
  name         = "telemed-net"
  type         = "vxlan"
}

# PRIVATE: has a router for outbound updates, no inbound
resource "gcore_subnet" "app" {
  project_name = local.project
  region_name  = local.region
  name         = "app-private"
  cidr         = "10.20.1.0/24"
  network_id   = gcore_network.vnet.id
}

# ISOLATED: no gateway, no router, no internet path
resource "gcore_subnet" "data" {
  project_name              = local.project
  region_name               = local.region
  name                      = "data-isolated"
  cidr                      = "10.20.2.0/24"
  network_id                = gcore_network.vnet.id
  gateway_ip                = "disable"
  connect_to_network_router = false
}

resource "gcore_k8sv2" "cluster" {
  project_name  = local.project
  region_name   = local.region
  name          = "telemed-k8s"
  version       = "v1.31.9"
  keypair       = var.ops_keypair
  fixed_network = gcore_network.vnet.id
  fixed_subnet  = gcore_subnet.app.id

  pool { # signaling + booking API
    name           = "api"
    flavor_id      = "g1-standard-2-4" # general purpose
    min_node_count = 2
    max_node_count = 2
  }
  pool { # WebRTC media (SFU)
    name               = "sfu"
    flavor_id          = var.sfu_cpu_flavor # CPU-optimized
    min_node_count     = 2    # committed baseline
    max_node_count     = 8    # burst ceiling
    is_public_ipv4     = true # UDP media from patients
    servergroup_policy = "anti-affinity"
  }
}

resource "gcore_loadbalancerv2" "lb" {
  project_name = local.project
  region_name  = local.region
  name         = "telemed-lb"
  flavor       = "lb1-1-2"
}

resource "gcore_lblistener" "https" {
  project_name    = local.project
  region_name     = local.region
  loadbalancer_id = gcore_loadbalancerv2.lb.id
  name            = "https-443"
  protocol        = "TCP"
  protocol_port   = 443
}

resource "gcore_storage_s3_bucket" "recordings" {
  name       = "consult-recordings"
  storage_id = var.baku_s3_storage_id
}
