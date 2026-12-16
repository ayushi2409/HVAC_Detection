import SsrAccountsService from "@/app/(authorized)/accounts/_core/service.ssr";
import { FiltersPageShell } from "@/app/(authorized)/devices/_core/filters/pageShell";
import { ModelAccuracyFilters } from "./_core/components/filters";
import { ModelAccuracySummary } from "./_core/components/summary";
import { ModelAccuracyTable } from "./_core/components/table";

export const metadata = {
  title: "Model Accuracy - nClarity Operations",
  description: "Model Accuracy",
};

export default async function ModelAccuracyPage() {
  const corporations = await SsrAccountsService.getAllCorporations();

  return (
    <FiltersPageShell
      title="Model Accuracy"
      description="AI model accuracy per device over the selected time range"
      summary={<ModelAccuracySummary />}
      filters={<ModelAccuracyFilters corporations={corporations} />}
    >
      <ModelAccuracyTable />
    </FiltersPageShell>
  );
}
