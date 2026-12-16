import { HTTPError } from "ky";
import { INTERNALS } from "next/dist/server/web/spec-extension/request";
import { NextResponse } from "next/server";

import { SsrEquipmentService } from "@/app/(private)/equipment/_core/service.ssr";
import { MiddlewareFactory } from "@/middlewares/factory";

export const oldEquipmentDetailMiddleware: MiddlewareFactory = (next) => {
  return (req, _event, _response) => {
    const isOldEquipmentDetailPageMatches = req.nextUrl.pathname.match(
      /\/equipment\/(P[0-9]{5}$|T[0-9]{5}$|GW[0-9]{5}$|AO[0-9]{5}$)/g,
    );
    const isOldEquipmentDetailPage = !!isOldEquipmentDetailPageMatches?.length;

    if (isOldEquipmentDetailPage) {
      return NextResponse.redirect(`${req[INTERNALS].url}/details`);
    }

    return next(req, _event, _response);
  };
};

export const equipmentPermissionsMiddleware: MiddlewareFactory = (next) => {
  return async (req, _event, response) => {
    const isEquipmentDetailPageMatches = req.nextUrl.pathname.match(
      /\/equipment\/(P[0-9]{5}$|T[0-9]{5}$|GW[0-9]{5}$|AO[0-9]{5}$)|\/edit|\/details/g,
    );
    const isEquipmentDetailPage = !!isEquipmentDetailPageMatches?.length;

    if (isEquipmentDetailPage) {
      const deviceIdMatch = req.nextUrl.pathname.match(
        /P[0-9]{5}$|T[0-9]{5}$|GW[0-9]{5}$|AO[0-9]{5}$/g,
      );
      const deviceId = deviceIdMatch?.[0];

      if (!deviceId) {
        return next(req, _event, response);
      }

      try {
        const equipment = await SsrEquipmentService.getEquipmentByDeviceId(
          deviceId!,
        );

        if (equipment) {
          return next(req, _event, response);
        }
      } catch (error) {
        if (error instanceof HTTPError) {
          if (error.response.status === 404 || error.response.status === 403) {
            return NextResponse.redirect(new URL("/not-found", req.nextUrl));
          }
        }

        throw error;
      }
    }

    return next(req, _event, response);
  };
};
