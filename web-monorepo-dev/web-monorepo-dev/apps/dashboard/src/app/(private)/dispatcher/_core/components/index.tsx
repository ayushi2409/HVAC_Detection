"use client";

import { TextButton } from "@nclarity/ui";
import { Tab } from "@headlessui/react";
import { Fragment } from "react";

import { useGetAllBuildingsQuery } from "@/core/queries/buildings.queries";
import { DispatcherMapView } from "./map-view";
import { ScoreCard } from "./score-card";
import { DispatcherTableView } from "./table-view";

export default function DispatcherFeature() {
  const buildingsQuery = useGetAllBuildingsQuery();

  return (
    <Fragment>
      <div className="flex">
        <Tab.Group className="flex min-w-full flex-col" as="div">
          <div className="flex justify-end">
            <Tab.List as="div" className="flex">
              <Tab as={TextButton} variant="outlined">
                Map
              </Tab>
              <Tab as={TextButton} variant="outlined">
                Table
              </Tab>
            </Tab.List>
          </div>
          <Tab.Panels as="div" className="mt-2">
            <Tab.Panel>
              {buildingsQuery.isLoading ? (
                <div className="xs:grid-cols-1 col-span-12 mb-4 grid w-full animate-pulse grid-cols-12 gap-4">
                  <div className="col-span-12 min-h-[24rem] rounded-md bg-gray-200" />
                </div>
              ) : (
                <DispatcherMapView />
              )}
            </Tab.Panel>
            <Tab.Panel>
              <DispatcherTableView />
            </Tab.Panel>
          </Tab.Panels>
        </Tab.Group>
      </div>
      <ScoreCard />
    </Fragment>
  );
}
