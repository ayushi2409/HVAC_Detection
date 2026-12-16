import SsrAccountsService from "@/app/(authorized)/accounts/_core/service.ssr";
import { FiltersPageShell } from "@/app/(authorized)/devices/_core/filters/pageShell";
import { TrainingLogsFilters } from "./_core/components/filters";
import { TrainingLogsSummary } from "./_core/components/summary";
import { TrainingLogsTable } from "./_core/components/table";

export const metadata = {
  title: "Training Logs - nClarity Operations",
  description: "Training Logs",
};

export default async function TrainingLogsPage() {
  const corporations = await SsrAccountsService.getAllCorporations();

  return (
    <FiltersPageShell
      title="Training Logs"
      description="AI model training history per building"
      summary={<TrainingLogsSummary />}
      filters={<TrainingLogsFilters corporations={corporations} />}
    >
      <TrainingLogsTable />
    </FiltersPageShell>
  );
}
