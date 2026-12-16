import { EditInsightFeature } from "@/app/(private)/insights/_core/components/edit";
import { SsrCustomInsightsService } from "@/app/(private)/insights/_core/service.ssr";

export default async function EditInsightPage(props: {
  params: {
    ruleId: string;
  };
}) {
  const { params } = props;
  const rule = await SsrCustomInsightsService.getRule(params.ruleId);

  return <EditInsightFeature rule={rule} />;
}
