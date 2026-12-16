import { UserRole, UserStatus } from "@nclarityai/contracts";
import { z } from "zod";

export const UserRoles = [
  "SuperAdmin",
  "Admin",
  "Dispatcher",
  "Technician",
  "ServiceManager",
] as const;

export const UserRolesNameMap: { [key in UserRole]?: string } = {
  SuperAdmin: "Super Administrator",
  Admin: "Administrator",
  Dispatcher: "Dispatcher",
  Technician: "Technician",
  ServiceManager: "Service Manager",
};

export const UserRolesMap: Record<UserRole, { [key in UserRole]?: string }> = {
  SuperAdmin: UserRolesNameMap,
  Admin: {
    Admin: "Administrator",
    Dispatcher: "Dispatcher",
    Technician: "Technician",
    ServiceManager: "Service Manager",
  },
  Dispatcher: {
    Dispatcher: "Dispatcher",
    Technician: "Technician",
    ServiceManager: "Service Manager",
  },
  Technician: {
    Technician: "Technician",
    ServiceManager: "Service Manager",
  },
  ServiceManager: {
    ServiceManager: "Service Manager",
  },
};

export const UserStatusMap: Record<UserStatus, string> = {
  Active: "Active",
  Disabled: "Disabled",
  InvitationPending: "Invitation Pending",
};

export const userCreationValidationSchema = z.object({
  fullName: z.string().min(1, "Name is required"),
  email: z.string().email("Invalid email address"),
  role: z.enum(UserRoles),
  regions: z.array(z.string()).min(1, "Region is required"),
});

export type UserCreationFormValues = z.infer<
  typeof userCreationValidationSchema
>;

export const userEditValidationSchema = userCreationValidationSchema
  .optional()
  .and(
    z.object({
      id: z.number(),
    }),
  );

export type UserEditFormValues = z.infer<typeof userEditValidationSchema> & {
  id: number;
};
