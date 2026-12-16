import { AiInsightsSection } from "@/app/(private)/equipment/[equipmentId]/edit/_core/components/aiInsightsSection";
import { CustomInsightsCard } from "@/app/(private)/insights/_core/components/equipmentProfileCard";
import { SsrCustomInsightsService } from "@/app/(private)/insights/_core/service.ssr";

export default async function EquipmentEditInsightsPage() {
  const rules = await SsrCustomInsightsService.getRules();

  return (
    <div className="space-y-4">
      <div className="overflow-hidden rounded-md border border-solid border-gray-200 bg-white text-black/[87%] shadow-md transition-shadow">
        <div className="flex items-center p-4">
          <h2 className="text-brand-500 m-0 text-2xl font-normal leading-5">
            Insights
          </h2>
        </div>
        <div className="p-4 last:pb-6">
          <CustomInsightsCard rules={rules} />
        </div>
      </div>
      <AiInsightsSection />
    </div>
  );
}
