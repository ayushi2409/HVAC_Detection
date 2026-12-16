import SsrAccountsService from "@/app/(authorized)/accounts/_core/service.ssr";
import { FiltersPageShell } from "@/app/(authorized)/devices/_core/filters/pageShell";
import { SensorQualityFilters } from "./_core/components/filters";
import { SensorQualitySummary } from "./_core/components/summary";
import { SensorQualityTable } from "./_core/components/table";

export const metadata = {
  title: "Sensor Quality - nClarity Operations",
  description: "Sensor Quality",
};

export default async function SensorQualityPage() {
  const corporations = await SsrAccountsService.getAllCorporations();

  return (
    <FiltersPageShell
      title="Sensor Quality"
      description="Devices with missing sensor fields"
      summary={<SensorQualitySummary />}
      filters={<SensorQualityFilters corporations={corporations} />}
    >
      <SensorQualityTable />
    </FiltersPageShell>
  );
}
