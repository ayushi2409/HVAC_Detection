import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import { subtractDays } from "@/utils/date";

export type DateRangeStore = {
  from: Date;
  to: Date;
};

export type DateRange = {
  from: Date | undefined;
  to?: Date | undefined;
};

export const useDateRangeStore = create<DateRangeStore>()(
  persist(
    (_set, _get) => ({
      to: new Date(),
      from: subtractDays(new Date(), 7),
    }),
    {
      name: "DateRangeStore",
      storage: createJSONStorage(() => localStorage),

      deserialize: (str) => {
        const data = JSON.parse(str);

        const from = new Date(data.state.from);
        const today = new Date();
        let newFrom = from;
        let newTo = new Date(data.state.to);

        if (from.toDateString() !== today.toDateString()) {
          newTo = today;
          newFrom = subtractDays(today, 7);
        }

        return {
          ...data,
          state: {
            ...data.state,
            from: newFrom,
            to: newTo,
          },
        };
      },
    },
  ),
);

export const setDateRange = (range: DateRange) => {
  if (range?.from) {
    useDateRangeStore.setState({
      from: range?.from,
    });
  }
  if (range?.to) {
    useDateRangeStore.setState({
      to: range?.to,
    });
  }
};

export const resetDateRange = () => {
  useDateRangeStore.setState({
    from: new Date(),
    to: new Date(),
  });
};
