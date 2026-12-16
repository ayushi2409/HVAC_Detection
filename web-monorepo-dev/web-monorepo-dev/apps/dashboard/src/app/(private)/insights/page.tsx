import { Button } from "@nclarity/ui";
import { Hydrate, dehydrate } from "@tanstack/react-query";
import { Metadata } from "next";
import Link from "next/link";

import getQueryClient from "@/app/getQueryClient";
import { customInsightsKeys } from "@/core/factories/queryKeys.factory";
import { InsightsFeature } from "./_core/components/feature";
import { SsrCustomInsightsService } from "./_core/service.ssr";

export const metadata: Metadata = {
  title: "Insights List - nClarity",
  description: "List all the insights associated to your account.",
};

export default async function InsightsPage() {
  const queryClient = getQueryClient();

  await queryClient.prefetchQuery({
    queryKey: customInsightsKeys.list,
    queryFn: () => SsrCustomInsightsService.getRules(),
  });

  const dehydratedState = dehydrate(queryClient);

  return (
    <Hydrate state={dehydratedState}>
      <div className="flex items-center justify-between">
        <h1 className="m-0 text-5xl font-bold text-black/80">Insights</h1>
        <Button
          // @ts-expect-error - fix types for button
          as={Link}
          size="medium"
          className="max-h-11 min-w-[250px] no-underline"
          href="/insights/add"
        >
          Add Insight
        </Button>
      </div>
      <InsightsFeature />
    </Hydrate>
  );
}
