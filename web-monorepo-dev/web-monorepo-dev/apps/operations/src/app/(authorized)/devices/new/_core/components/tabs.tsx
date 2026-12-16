"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@nclarity/ui";
import { useEffect } from "react";

import { FirstStep } from "@/app/(authorized)/devices/new/_core/components/first";
import { SecondStep } from "@/app/(authorized)/devices/new/_core/components/second";
import { GatewaySetupStep } from "@/app/(authorized)/devices/new/_core/components/third";
import { useAddDeviceBoundStore } from "@/app/(authorized)/devices/new/_core/store";

export function TabsForm() {
  const { location, resetAll } = useAddDeviceBoundStore((state) => ({
    location: state.location,
    resetAll: state.resetAll,
  }));

  useEffect(() => {
    return () => {
      resetAll();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <Tabs
      className="flex h-full w-full flex-1 flex-col"
      defaultValue="first"
      value={location}
    >
      <TabsList className="w-full justify-start">
        <TabsTrigger value="first">General</TabsTrigger>
        <TabsTrigger value="second">Device Specific</TabsTrigger>
        <TabsTrigger value="third">Configuration</TabsTrigger>
      </TabsList>
      <TabsContent value="first" className="flex flex-1 flex-col">
        <FirstStep />
      </TabsContent>
      <TabsContent value="second" className="flex flex-1 flex-col">
        <SecondStep />
      </TabsContent>
      <TabsContent value="third" className="flex flex-1 flex-col">
        <GatewaySetupStep />
      </TabsContent>
    </Tabs>
  );
}
