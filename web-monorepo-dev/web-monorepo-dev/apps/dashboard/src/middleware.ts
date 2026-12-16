import {
  equipmentPermissionsMiddleware,
  oldEquipmentDetailMiddleware,
} from "@/middlewares/equipment";
import { stackMiddlewares } from "@/middlewares/factory";
import { mainMiddleware } from "@/middlewares/main";
import { posthogMiddleware } from "@/middlewares/ph";
import { loggedInMiddleware } from "@/middlewares/user";

export const config = {
  matcher: [
    "/((?!api|_next/*|favicon.ico|login/*|forgot-password/*|maintenance/*|reset-password/*|accept-invitation/*|support-session/*|ingest/*).*)",
  ],
};

const middleware = stackMiddlewares([
  mainMiddleware,
  loggedInMiddleware,
  posthogMiddleware,
  oldEquipmentDetailMiddleware,
  equipmentPermissionsMiddleware,
]);

export default middleware;
