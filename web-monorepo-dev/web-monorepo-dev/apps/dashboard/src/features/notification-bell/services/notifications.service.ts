import {
  Alert,
  Building,
  CompositeRule,
  Corporate,
  Equipment,
  EquipmentProfile,
  Notification,
  User,
} from "@nclarityai/contracts";

import { privateAxios } from "../../../config/axios";
import { ApiResponse } from "../../../core/types";

type AlertNotification = Omit<Alert, "rule"> & {
  ruleId: string;
  rule: CompositeRule;
  id: string;
};
type EquipmentNotification = Equipment & {
  building: Building;
};

export type NotificationData = {
  kind: string;
  users: User[];
  corporate: Corporate;
  alert: AlertNotification & {
    _time: string;
  };
  equipment: EquipmentNotification;
  equipmentProfile: EquipmentProfile;
};

export type UserNotificationsResponse = ApiResponse<Notification[]>;

export type NotificationToUpdate = Omit<Notification, "payload">;

export class NotificationsService {
  static async getNotifications(): Promise<UserNotificationsResponse> {
    const response = await privateAxios.get<UserNotificationsResponse>(
      `/v3/notifications/`,
    );

    return response.data;
  }

  static async markNotificationAsRead(params: {
    id: string;
    payload: NotificationToUpdate;
  }): Promise<void> {
    await privateAxios.patch(`/v3/notifications/${params.id}`, params.payload);
  }
}
