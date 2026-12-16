terraform {
  required_providers {
    azurerm = {
      source  = "hashicorp/azurerm"
      version = "~> 3.0"
    }
  }
}

provider "azurerm" {
  features {}
}

# ── Locals ────────────────────────────────────────────────────────────────────

locals {
  # Explicit location wins; otherwise inherit from the existing resource group.
  location = coalesce(var.location, data.azurerm_resource_group.main.location)

  nsg_name = coalesce(var.nsg_name, "${var.vm_name}-nsg")

  # Subnet ID for the VM NIC: created or data-sourced depending on create_vnet.
  subnet_id = var.create_vnet ? azurerm_subnet.vm[0].id : data.azurerm_subnet.main[0].id

  mount_script = templatefile("${path.module}/mount-data-disk.sh.tpl", {
    data_mount_path = var.data_disk_mount_path
    admin_username  = var.admin_username
  })

  tags = {
    Project     = var.project_name
    Environment = var.environment
    ManagedBy   = var.managed_by
  }
}

# ── Reference existing resource group ────────────────────────────────────────

data "azurerm_resource_group" "main" {
  name = var.resource_group_name
}

# ── VNet and VM subnet: reference existing OR create new ─────────────────────

data "azurerm_subnet" "main" {
  count                = var.create_vnet ? 0 : 1
  name                 = var.subnet_name
  virtual_network_name = var.vnet_name
  resource_group_name  = var.resource_group_name
}

resource "azurerm_virtual_network" "main" {
  count               = var.create_vnet ? 1 : 0
  name                = var.vnet_name
  location            = local.location
  resource_group_name = data.azurerm_resource_group.main.name
  address_space       = var.vnet_address_space
  tags                = local.tags
}

resource "azurerm_subnet" "vm" {
  count                = var.create_vnet ? 1 : 0
  name                 = var.subnet_name
  resource_group_name  = data.azurerm_resource_group.main.name
  virtual_network_name = azurerm_virtual_network.main[0].name
  address_prefixes     = [var.subnet_cidr]
}

# ── NSG ───────────────────────────────────────────────────────────────────────

resource "azurerm_network_security_group" "main" {
  name                = local.nsg_name
  location            = local.location
  resource_group_name = data.azurerm_resource_group.main.name
  tags                = local.tags

  dynamic "security_rule" {
    for_each = var.nsg_rules
    content {
      name                       = security_rule.value.name
      priority                   = security_rule.value.priority
      direction                  = security_rule.value.direction
      access                     = security_rule.value.access
      protocol                   = security_rule.value.protocol
      source_port_range          = security_rule.value.source_port_range
      destination_port_range     = security_rule.value.destination_port_range
      source_address_prefix      = security_rule.value.source_address_prefix
      destination_address_prefix = security_rule.value.destination_address_prefix
    }
  }
}

# ── Public IP ─────────────────────────────────────────────────────────────────

resource "azurerm_public_ip" "main" {
  name                = "${var.vm_name}-pip"
  location            = local.location
  resource_group_name = data.azurerm_resource_group.main.name
  allocation_method   = var.public_ip_allocation
  sku                 = var.public_ip_sku
  tags                = local.tags
}

# ── NIC ───────────────────────────────────────────────────────────────────────

resource "azurerm_network_interface" "main" {
  name                = "${var.vm_name}-nic"
  location            = local.location
  resource_group_name = data.azurerm_resource_group.main.name
  tags                = local.tags

  ip_configuration {
    name                          = "internal"
    subnet_id                     = local.subnet_id
    private_ip_address_allocation = "Dynamic"
    public_ip_address_id          = azurerm_public_ip.main.id
  }
}

resource "azurerm_network_interface_security_group_association" "main" {
  network_interface_id      = azurerm_network_interface.main.id
  network_security_group_id = azurerm_network_security_group.main.id
}

# ── VM ────────────────────────────────────────────────────────────────────────

resource "azurerm_linux_virtual_machine" "main" {
  name                = var.vm_name
  resource_group_name = data.azurerm_resource_group.main.name
  location            = local.location
  size                = var.vm_size
  admin_username      = var.admin_username
  tags                = local.tags

  network_interface_ids = [azurerm_network_interface.main.id]

  admin_ssh_key {
    username   = var.admin_username
    public_key = file(var.ssh_public_key_path)
  }

  os_disk {
    caching              = var.os_disk_caching
    storage_account_type = var.os_disk_storage_type
    disk_size_gb         = var.os_disk_size_gb
  }

  source_image_reference {
    publisher = var.image_publisher
    offer     = var.image_offer
    sku       = var.image_sku
    version   = var.image_version
  }

  custom_data = base64encode(templatefile("${path.module}/cloud-init.tpl", {
    ssh_port        = var.ssh_port
    admin_username  = var.admin_username
    data_mount_path = var.data_disk_mount_path
    mount_script    = local.mount_script
  }))

  # custom_data is immutable — changing it forces VM replacement.
  # Disk mounting is handled post-boot by the VM extension below.
  lifecycle {
    ignore_changes = [custom_data]
  }
}

# ── Managed Data Disk ─────────────────────────────────────────────────────────

resource "azurerm_managed_disk" "data" {
  name                 = "${var.vm_name}-data"
  location             = local.location
  resource_group_name  = data.azurerm_resource_group.main.name
  storage_account_type = var.data_disk_storage_type
  create_option        = "Empty"
  disk_size_gb         = var.data_disk_size_gb
  tags                 = local.tags
}

resource "azurerm_virtual_machine_data_disk_attachment" "data" {
  managed_disk_id    = azurerm_managed_disk.data.id
  virtual_machine_id = azurerm_linux_virtual_machine.main.id
  lun                = 0
  caching            = var.data_disk_caching
}

# Runs the mount script via Azure VM Agent after disk hot-attach.
# cloud-init handles first-boot; this extension covers the hot-attach path.
resource "azurerm_virtual_machine_extension" "mount_data_disk" {
  name                 = "mount-data-disk"
  virtual_machine_id   = azurerm_linux_virtual_machine.main.id
  publisher            = "Microsoft.Azure.Extensions"
  type                 = "CustomScript"
  type_handler_version = "2.1"

  settings = jsonencode({
    script = base64encode(local.mount_script)
  })

  depends_on = [azurerm_virtual_machine_data_disk_attachment.data]
}

# ── Outputs ───────────────────────────────────────────────────────────────────

output "vm_public_ip" {
  value = azurerm_public_ip.main.ip_address
}

output "nsg_name" {
  value = azurerm_network_security_group.main.name
}

output "ssh_connect" {
  value = "ssh -p ${var.ssh_port} ${var.admin_username}@${azurerm_public_ip.main.ip_address}"
}

output "data_disk_mount_path" {
  value = var.data_disk_mount_path
}

output "vnet_id" {
  value = var.create_vnet ? azurerm_virtual_network.main[0].id : null
}
