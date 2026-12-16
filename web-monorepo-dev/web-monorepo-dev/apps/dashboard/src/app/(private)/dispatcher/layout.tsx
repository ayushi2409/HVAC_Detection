import { Suspense } from "react";

import { CustomerFilter } from "@/app/(private)/dispatcher/_core/components/customer-filter";
import {
  LoadingDispatcherCards,
  LoadingDispatcherMap,
} from "@/app/(private)/dispatcher/_core/components/loaders";

export default function DispatcherPageLayout(props: {
  children: React.ReactNode;
  equipmentCondition: React.ReactNode;
  insightHistory: React.ReactNode;
}) {
  const { children, equipmentCondition, insightHistory } = props;

  return (
    <div className="flex flex-grow flex-col">
      <div className="flex flex-col items-center lg:flex-row">
        <h1 className="m-0 text-5xl font-bold text-black/80">Dispatcher</h1>
        <CustomerFilter />
      </div>
      <div className="flex flex-grow flex-col">
        <Suspense fallback={<LoadingDispatcherMap />}>{children}</Suspense>
        <div className="mt-8 grid gap-4 lg:grid-cols-2">
          <Suspense fallback={<LoadingDispatcherCards />}>
            {equipmentCondition}
          </Suspense>
          <Suspense fallback={<LoadingDispatcherCards />}>
            {insightHistory}
          </Suspense>
        </div>
      </div>
    </div>
  );
}
