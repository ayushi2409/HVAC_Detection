import { StateCreator, create } from "zustand";

export type FirstStepSlice = {
  corporateId: string;
  typeId: string;
  setFirsStep: (slice: FirstStepSliceWithoutActions, nextStep: string) => void;
};
export type FirstStepSliceWithoutActions = Omit<FirstStepSlice, "setFirsStep">;

export type SecondStepSlice = {
  isGateway: boolean;
  gatewayId?: string;
  deviceId: string;
  devices?: string[];
  gatewayInternalId?: string;
  needsGateway: boolean;
  setSecondStep: (
    slice: SecondStepSliceWithoutActions,
    nextStep: string,
  ) => void;
};
export type SecondStepSliceWithoutActions = Omit<
  SecondStepSlice,
  "setSecondStep"
>;

export type ThirdStepSlice = {
  isSubmitted: boolean;
  setIsSubmitted: (slice: boolean) => void;
};
export type ThirdStepSliceWithoutActions = Omit<
  ThirdStepSlice,
  "setIsSubmitted"
>;

type SharedSlice = {
  getAll: () => FirstStepSlice & SecondStepSlice & ThirdStepSlice;
  location: string;
  setLocation: (location: string) => void;
  resetAll: () => void;
};

const createFirstStepSlice: StateCreator<
  FirstStepSlice & SecondStepSlice & ThirdStepSlice & SharedSlice,
  [],
  [],
  FirstStepSlice
> = (set) => ({
  corporateId: "",
  typeId: "",
  setFirsStep: (slice: FirstStepSliceWithoutActions, nextStep: string) =>
    set({
      ...slice,
      location: nextStep,
    }),
});

const createSecondStepSlice: StateCreator<
  FirstStepSlice & SecondStepSlice & ThirdStepSlice & SharedSlice,
  [],
  [],
  SecondStepSlice
> = (set) => ({
  isGateway: false,
  needsGateway: false,
  gatewayId: "",
  deviceId: "",
  setSecondStep: (slice: SecondStepSliceWithoutActions, nextStep: string) =>
    set({
      ...slice,
      location: nextStep,
    }),
});

const createThirdStepSlice: StateCreator<
  FirstStepSlice & SecondStepSlice & ThirdStepSlice & SharedSlice,
  [],
  [],
  ThirdStepSlice
> = (set) => ({
  isSubmitted: false,
  setIsSubmitted: (slice) => {
    set({ isSubmitted: slice });
  },
});

const createSharedSlice: StateCreator<
  FirstStepSlice & SecondStepSlice & ThirdStepSlice & SharedSlice,
  [],
  [],
  SharedSlice
> = (set, get) => ({
  location: "first",
  setLocation: (location: string) => set({ location }),
  getAll: () => get(),
  resetAll: () =>
    set({
      location: "first",
      corporateId: "",
      typeId: "",
      deviceId: "",
      gatewayId: "",
      gatewayInternalId: "",
      isGateway: false,
      needsGateway: false,
      isSubmitted: false,
      devices: [],
    }),
});

export const useAddDeviceBoundStore = create<
  FirstStepSlice & SecondStepSlice & ThirdStepSlice & SharedSlice
>()((...a) => ({
  ...createFirstStepSlice(...a),
  ...createSecondStepSlice(...a),
  ...createThirdStepSlice(...a),
  ...createSharedSlice(...a),
}));
