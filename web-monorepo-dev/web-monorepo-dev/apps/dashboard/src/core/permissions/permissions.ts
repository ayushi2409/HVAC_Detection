import {
  BuildingIcon,
  CBMIcon,
  CustomersIcon,
  DispatcherIcon,
  EquipmentIcon,
  InsightsIcon,
  JobsTasksIcon,
  NotificationsIcon,
  PulsesIcon,
  VirtualPMIcon,
} from "@nclarity/ui";
import { UserRole } from "@nclarityai/contracts";
import React from "react";

export type Permission =
  | "Administrator"
  | "Dispatcher"
  | "ServiceManager"
  | "Technician"
  | "Registered";

export type PermissionName =
  | "Administrator"
  | "Dispatcher"
  | "Service Manager"
  | "Technician"
  | "Registered";

export const PERMISSIONS = [
  "Administrator",
  "Dispatcher",
  "ServiceManager",
  "Technician",
  "Registered",
];

export type PageId =
  | "Dispatcher"
  | "Customers"
  | "Buildings"
  | "Service"
  | "Equipment"
  | "Jobs-Tasks"
  | "Devices"
  | "Users"
  | "Privacy"
  | "Tos"
  | "EquipmentDetail"
  | "EquipmentEdit"
  | "Profile"
  | "Myprofile"
  | "Insights"
  | "Active-Insights"
  | "Notifications"
  | "CBM-Insights"
  | "Virtual-PM"
  | "account";

export type NavigationItem = {
  Icon: React.FC<React.SVGProps<SVGSVGElement>>;
  id: PageId;
  route: string;
  /**
   * Additional routes that should count as "this nav item is active" (e.g.
   * the Jobs & Tasks feature spans /tasks, /jobs, and /jobs-history).
   * Defaults to just `route` when omitted.
   */
  matchRoutes?: string[];
  title: string;
  isBeta?: boolean;
};

export type NavigationItems = ReadonlyArray<NavigationItem>;

type PermissionsMapType = {
  [key in UserRole]: Array<PageId>;
};

const generalPages: PageId[] = [
  "Privacy",
  "Tos",
  "EquipmentDetail",
  "EquipmentEdit",
  "Profile",
  "Myprofile",
  "Customers",
  "Buildings",
  "Insights",
  "Active-Insights",
  "Notifications",
  "CBM-Insights",
  "Jobs-Tasks",
];

const PermissionsMap: PermissionsMapType = {
  Admin: [
    ...generalPages,
    "Dispatcher",
    "Customers",
    "Buildings",
    "Service",
    "Equipment",
    "Devices",
    "Users",
    "CBM-Insights",
    "Virtual-PM",
    "account",
  ],
  SuperAdmin: [
    ...generalPages,
    "Dispatcher",
    "Customers",
    "Service",
    "Buildings",
    "Equipment",
    "Devices",
    "Users",
    "CBM-Insights",
    "Virtual-PM",
    "account",
  ],
  Administrator: [
    ...generalPages,
    "Dispatcher",
    "Customers",
    "Service",
    "Buildings",
    "Equipment",
    "Devices",
    "Users",
    "CBM-Insights",
    "Virtual-PM",
    "account",
  ],
  Dispatcher: [...generalPages, "Dispatcher"],
  ServiceManager: [
    ...generalPages,
    "Dispatcher",
    "Service",
    "Equipment",
    "Devices",
    "CBM-Insights",
    "Virtual-PM",
  ],
  Technician: [
    ...generalPages,
    "Service",
    "Equipment",
    "Devices",
    "Dispatcher",
    "CBM-Insights",
    "Virtual-PM",
  ],
};

export const NAVIGATION_ITEMS: NavigationItems = [
  {
    id: "Dispatcher",
    title: "Dispatcher",
    Icon: DispatcherIcon,
    route: "/dispatcher",
  },
  {
    id: "Customers",
    title: "Customers",
    Icon: CustomersIcon,
    route: "/customers",
  },
  {
    id: "Buildings",
    title: "Buildings",
    Icon: BuildingIcon,
    route: "/buildings",
  },
  {
    id: "Equipment",
    title: "Equipment",
    Icon: EquipmentIcon,
    route: "/equipment",
  },
  {
    id: "Jobs-Tasks",
    title: "Jobs & Tasks",
    Icon: JobsTasksIcon,
    route: "/tasks",
    matchRoutes: ["/tasks", "/jobs", "/jobs-history"],
  },
  {
    id: "Devices",
    title: "Pulse",
    Icon: PulsesIcon,
    route: "/devices",
  },
  {
    id: "Insights",
    title: "Insights",
    Icon: InsightsIcon,
    route: "/insights",
  },
  {
    id: "Active-Insights",
    title: "Active Insights",
    Icon: InsightsIcon,
    route: "/active-insights",
  },
  {
    id: "CBM-Insights",
    title: "CBM Maintenance",
    Icon: CBMIcon,
    route: "/cbm-insights",
  },
  {
    id: "Notifications",
    title: "Notifications",
    Icon: NotificationsIcon,
    route: "/notifications",
  },
  {
    id: "Virtual-PM",
    title: "Virtual PM",
    Icon: VirtualPMIcon,
    route: "/virtual-pm",
    isBeta: true,
  },
];

// Matches a pathname against each nav item's route(s) (falling back to
// treating the first path segment as the PageId for pages that aren't in
// the sidebar at all, e.g. /account, /profile).
export function resolvePageId(pathname: string): PageId {
  const match = NAVIGATION_ITEMS.find((item) =>
    (item.matchRoutes ?? [item.route]).some((route) =>
      pathname.startsWith(route),
    ),
  );

  return match ? match.id : (pathname.split("/")[1] as PageId);
}

export default function canViewItem(role: UserRole, pageId: PageId) {
  return PermissionsMap[`${role}`].find(
    (page) => page.toLowerCase() === pageId.toLowerCase(),
  );
}
