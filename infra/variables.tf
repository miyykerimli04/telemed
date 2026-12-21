variable "gcore_token" {
  description = "G-Core API token (permanent). Never commit a real value."
  type        = string
  sensitive   = true
}

variable "ops_keypair" {
  description = "Name of the SSH keypair used for the Kubernetes nodes."
  type        = string
}

variable "sfu_cpu_flavor" {
  description = "CPU-optimised flavor ID for the SFU (video) node pool."
  type        = string
}

variable "baku_s3_storage_id" {
  description = "ID of the S3-compatible object storage located in Baku."
  type        = string
}
