import { Button } from "@nclarity/ui";

import { CustomInsightsAlertForm } from "@/app/(private)/insights/_core/components/alert";
import { CreateInsightFeature } from "@/app/(private)/insights/_core/components/create";
import { CustomInsightsSetForm } from "@/app/(private)/insights/_core/components/sets";

export default function CreateInsightPage() {
  return (
    <CreateInsightFeature>
      <header className="mb-8 flex flex-row justify-between">
        <h2 className="leading-1 my-0 ml-4 text-5xl font-bold">Add Insight</h2>
        <div className="mr-4 flex flex-row space-x-4">
          <Button type="reset" variant="outlined">
            Reset
          </Button>
          <Button variant="filled" type="submit">
            Save Insight
          </Button>
        </div>
      </header>
      <div className="rounded-lg bg-white p-4 pt-8 shadow-md">
        <CustomInsightsSetForm />
        <hr className="my-8 border-0 border-t border-solid border-gray-200" />
        <CustomInsightsAlertForm />
      </div>
    </CreateInsightFeature>
  );
}
