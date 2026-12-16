import { all, create } from "mathjs";

const math = create(all);

math.createUnit(
  {
    deltaDegC: {
      definition: "1 kelvin",
      aliases: ["deltaC", "Δ°C"],
      offset: 0,
    },
    deltaDegF: {
      definition: "0.5555555555555556 kelvin",
      aliases: ["deltaF", "Δ°F"],
      offset: 0,
    },
  },
  { override: true },
);

export { math };
