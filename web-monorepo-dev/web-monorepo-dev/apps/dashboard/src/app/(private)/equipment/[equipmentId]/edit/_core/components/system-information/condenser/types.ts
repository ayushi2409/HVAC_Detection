import {
  SystemProfileCondenserEfficiencyValue,
  xEquipmentProfiles,
} from "@nclarityai/contracts";

export const HeadPressureControlId = {
  None: 0,
  "Fan Cycling": 1,
  "Fan Speed Control": 2,
  "Air Dampers": 3,
  "Condenser Flooding": 4,
};

export const CondenserDTDCTOAMapper = {
  [SystemProfileCondenserEfficiencyValue["68SEER"]]: 30,
  [SystemProfileCondenserEfficiencyValue["1012SEER"]]: 25,
  [SystemProfileCondenserEfficiencyValue["1316SEER"]]: 20,
  [SystemProfileCondenserEfficiencyValue["1822SEER"]]: 15,
};

export const CondenserMapper = {
  [xEquipmentProfiles.SystemProfileCondenserEfficiencyValue.SEER68]: 30,
  [xEquipmentProfiles.SystemProfileCondenserEfficiencyValue.SEER1012]: 25,
  [xEquipmentProfiles.SystemProfileCondenserEfficiencyValue.SEER1316]: 20,
  [xEquipmentProfiles.SystemProfileCondenserEfficiencyValue.SEER1822]: 15,
};
