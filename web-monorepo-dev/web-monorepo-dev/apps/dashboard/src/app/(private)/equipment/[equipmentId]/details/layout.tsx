import { Fragment, Suspense } from "react";

import {
  InsightsListSkeleton,
  LoadingSkeleton,
} from "@/app/(private)/equipment/[equipmentId]/details/_core/components/insights/list";
import {
  NotesListLoadingSkeleton,
  NotesListSkeleton,
} from "@/app/(private)/equipment/[equipmentId]/details/_core/components/notes/list";
import {
  LoadingChart,
  LoadingEquipmentDetailCards,
} from "@/app/(private)/equipment/[equipmentId]/details/_core/components/shared/loadingChart";
import PageTitle from "./pageTitle/page";

export default async function EquipmentDetailLayout(props: {
  params: {
    equipmentId: string;
  };
  children: React.ReactNode;
  cards: React.ReactNode;
  notes: React.ReactNode;
  insights: React.ReactNode;
}) {
  const { children, cards, notes, insights, params } = props;

  return (
    <Fragment>
      <PageTitle params={params} />
      <div className="xs:grid-cols-1 mb-4 grid grid-cols-12 gap-4">
        <Suspense fallback={<LoadingEquipmentDetailCards />}>{cards}</Suspense>
      </div>
      <div className="grid grid-cols-12 gap-4">
        <Suspense
          fallback={
            <NotesListSkeleton>
              <NotesListLoadingSkeleton />
            </NotesListSkeleton>
          }
        >
          {notes}
        </Suspense>
        <Suspense
          fallback={
            <InsightsListSkeleton>
              <LoadingSkeleton />
            </InsightsListSkeleton>
          }
        >
          {insights}
        </Suspense>
      </div>
      <Suspense fallback={<LoadingChart />}>{children}</Suspense>
    </Fragment>
  );
}
