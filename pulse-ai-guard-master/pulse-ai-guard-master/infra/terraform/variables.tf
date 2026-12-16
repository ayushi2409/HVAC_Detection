# ── Identity / Environment ────────────────────────────────────────────────────

variable "project_name" { type = string }

variable "environment" {
  type    = string
  default = ""
}

variable "managed_by" {
  type    = string
  default = "terraform"
}

# ── Location ──────────────────────────────────────────────────────────────────

variable "location" {
  type        = string
  default     = null
  description = "Azure region for all resources. When null, inherits the existing resource group's location. Must be set explicitly when create_vnet = true or for new region deployments."
}

# ── Resource Group ────────────────────────────────────────────────────────────

variable "resource_group_name" { type = string }

# ── Networking ────────────────────────────────────────────────────────────────

variable "create_vnet" {
  type        = bool
  default     = false
  description = "Set true to create the VNet and VM subnet. Set false to reference existing ones via data sources."
}

variable "vnet_name"   { type = string }
variable "subnet_name" { type = string }

variable "vnet_address_space" {
  type        = list(string)
  default     = ["10.0.0.0/16"]
  description = "Address space for the new VNet. Only used when create_vnet = true."
}

variable "subnet_cidr" {
  type        = string
  default     = "10.0.0.0/24"
  description = "CIDR block for the VM subnet. Only used when create_vnet = true."
}

variable "nsg_name" {
  type        = string
  default     = null
  description = "Override the auto-generated NSG name. Defaults to <vm_name>-nsg."
}

# ── VM ────────────────────────────────────────────────────────────────────────

variable "vm_name"             { type = string }
variable "vm_size"             { type = string }
variable "admin_username"      { type = string }
variable "ssh_public_key_path" { type = string }
variable "os_disk_size_gb"     { type = number }
variable "ssh_port"            { type = number }
variable "allowed_ssh_cidr"    { type = string }

variable "os_disk_caching" {
  type    = string
  default = "ReadWrite"
}

variable "os_disk_storage_type" {
  type    = string
  default = "Premium_LRS"
}

# ── OS Image ──────────────────────────────────────────────────────────────────

variable "image_publisher" {
  type    = string
  default = "Canonical"
}

variable "image_offer" {
  type    = string
  default = "ubuntu-24_04-lts"
}

variable "image_sku" {
  type    = string
  default = "server"
}

variable "image_version" {
  type    = string
  default = "latest"
}

# ── Public IP ─────────────────────────────────────────────────────────────────

variable "public_ip_allocation" {
  type    = string
  default = "Static"
}

variable "public_ip_sku" {
  type    = string
  default = "Standard"
}

# ── Data Disk ─────────────────────────────────────────────────────────────────

variable "data_disk_size_gb"      { type = number }
variable "data_disk_storage_type" { type = string }
variable "data_disk_caching"      { type = string }
variable "data_disk_mount_path"   { type = string }

# ── NSG Rules ─────────────────────────────────────────────────────────────────

variable "nsg_rules" {
  type = list(object({
    name                       = string
    priority                   = number
    direction                  = string
    access                     = string
    protocol                   = string
    source_port_range          = string
    destination_port_range     = string
    source_address_prefix      = string
    destination_address_prefix = string
  }))
  default = []
}

# ── Function App VNet Integration ─────────────────────────────────────────────
# Wires an EXISTING Function App into the VNet via a dedicated delegated subnet.
# Requires: create_vnet = true (the delegated subnet lives inside the managed VNet).
# Requires: an Elastic Premium (EP1/EP2/EP3) or Standard App Service Plan on the
#           Function App — Consumption (Y1) does NOT support regional VNet integration.

variable "enable_funcapp_vnet_integration" {
  type        = bool
  default     = false
  description = "Set true to create a delegated subnet and attach an existing Function App to the VNet."
}

variable "function_app_name" {
  type        = string
  default     = null
  description = "Name of the existing Function App to integrate. Required when enable_funcapp_vnet_integration = true."
}

variable "function_app_resource_group_name" {
  type        = string
  default     = null
  description = "Resource group of the existing Function App. Defaults to resource_group_name when null."
}

variable "function_app_subnet_name" {
  type        = string
  default     = "snet-funcapp"
  description = "Name for the new delegated subnet used by Function App VNet integration."
}

variable "function_app_subnet_cidr" {
  type        = string
  default     = "10.0.1.0/24"
  description = "CIDR for the Function App integration subnet. Must not overlap with subnet_cidr. /26 or larger is recommended for EP plan autoscaling headroom."
}
