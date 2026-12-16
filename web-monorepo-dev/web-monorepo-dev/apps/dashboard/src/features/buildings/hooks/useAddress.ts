"use client";

import { useReducer } from "react";
import { useFormContext, useWatch } from "react-hook-form";

import createReducer from "../../../core/factories/createReducerTs";
import AtlasAddressesService, {
  AtlasSearchAddressResultItem,
} from "../services/address.service";
import { BuildingFormSchema } from "../validations/buildingFormSchema";

type AddressState = {
  originalSelectedAddress: AtlasSearchAddressResultItem | null;
};

const addressReducer = createReducer<AddressState>(
  {
    originalSelectedAddress: null,
  },
  {
    SET_SELECTED_ADDRESS_CHANGE: (state, action) => ({
      ...state,
      originalSelectedAddress: action.payload,
    }),
  },
);

export function useAddress() {
  const { setValue } = useFormContext<BuildingFormSchema>();
  const [addressState, dispatchAddressChange] = useReducer(addressReducer, {
    originalSelectedAddress: null,
  });

  const [watchedAddress] = useWatch({
    name: ["latitude", "longitude", "address"],
  });

  const hasAddress = Boolean(watchedAddress);

  const addressSelectorChangeHandler = (
    value: AtlasSearchAddressResultItem,
  ) => {
    dispatchAddressChange({
      type: "SET_SELECTED_ADDRESS_CHANGE",
      payload: value,
    });
  };

  const interactiveMapViewChangeHandler = async (
    longitude: number,
    latitude: number,
  ) => {
    if (!longitude && !latitude) {
      return;
    }

    if (longitude && latitude) {
      await AtlasAddressesService.getAddressByCoordinates(
        `${latitude}, ${longitude}`,
      ).then((address) => {
        const result = address.addresses[0];

        setValue("city", result.address.municipality, {});
        setValue(
          "address",
          result.address.streetNumber && result.address.streetName
            ? `${result.address.streetNumber} ${result.address.streetName}`
            : result.address.freeformAddress.split(",")[0],
        );
        setValue("street", result.address.streetNumber, {});
        setValue("country", result.address.country, {});
        setValue("state", result.address.countrySubdivision, {});
        setValue("zipcode", result.address.postalCode, {});
        setValue("latitude", result.position.lat, {});
        setValue("longitude", result.position.lon, {});
      });
    }

    setValue("latitude", latitude);
    setValue("longitude", longitude);
  };

  return {
    state: addressState,
    hasAddress,
    addressSelectorChangeHandler,
    interactiveMapViewChangeHandler,
    stateDispatcher: dispatchAddressChange,
  };
}
