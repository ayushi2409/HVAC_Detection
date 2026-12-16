# ── Function App VNet Integration ─────────────────────────────────────────────
#
# This file wires an EXISTING Function App into the VNet managed by this
# configuration. It creates:
#   1. A delegated subnet (Microsoft.Web/serverFarms) inside the managed VNet.
#   2. A Swift VNet integration binding on the existing Function App.
#
# Prerequisites:
#   - create_vnet = true  (the delegated subnet must live in a VNet managed here)
#   - The Function App's App Service Plan must be Elastic Premium (EP1/EP2/EP3)
#     or Standard+. Consumption (Y1) plans do NOT support regional VNet integration.
#   - The Function App must be in the same Azure region as the VNet.

# ── Delegated subnet for Function App outbound traffic ────────────────────────

resource "azurerm_subnet" "funcapp" {
  count                = var.enable_funcapp_vnet_integration && var.create_vnet ? 1 : 0
  name                 = var.function_app_subnet_name
  resource_group_name  = data.azurerm_resource_group.main.name
  virtual_network_name = azurerm_virtual_network.main[0].name
  address_prefixes     = [var.function_app_subnet_cidr]

  # Required delegation — without this Azure will reject the swift connection.
  delegation {
    name = "funcapp-delegation"
    service_delegation {
      name    = "Microsoft.Web/serverFarms"
      actions = ["Microsoft.Network/virtualNetworks/subnets/action"]
    }
  }

  depends_on = [azurerm_virtual_network.main]
}

# ── Look up the existing Function App ─────────────────────────────────────────

data "azurerm_linux_function_app" "main" {
  count               = var.enable_funcapp_vnet_integration ? 1 : 0
  name                = var.function_app_name
  resource_group_name = coalesce(var.function_app_resource_group_name, var.resource_group_name)
}

# ── Attach the Function App to the VNet via Swift Connection ──────────────────
# azurerm_app_service_virtual_network_swift_connection is the correct resource
# for integrating an existing (imported or pre-created) app without replacing it.

resource "azurerm_app_service_virtual_network_swift_connection" "funcapp" {
  count          = var.enable_funcapp_vnet_integration && var.create_vnet ? 1 : 0
  app_service_id = data.azurerm_linux_function_app.main[0].id
  subnet_id      = azurerm_subnet.funcapp[0].id

  depends_on = [azurerm_subnet.funcapp]
}

# ── Outputs ───────────────────────────────────────────────────────────────────

output "funcapp_integration_subnet_id" {
  value       = var.enable_funcapp_vnet_integration && var.create_vnet ? azurerm_subnet.funcapp[0].id : null
  description = "ID of the delegated subnet used for Function App VNet integration."
}
