variable "gcore_token" {
  description = "G-Core API token. Never commit a real value."
  type        = string
  sensitive   = true
}

variable "ops_keypair" {
  description = "SSH keypair name for the Kubernetes nodes."
  type        = string
}

variable "sfu_cpu_flavor" {
  description = "CPU-optimised flavor ID for the SFU pool."
  type        = string
}

variable "baku_s3_storage_id" {
  description = "ID of the S3-compatible storage in Baku."
  type        = string
}
