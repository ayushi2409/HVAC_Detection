"use client";

import { SelectField, SelectItem } from "@nclarity/ui";

import { useDigitalGaugesStore } from "@/app/(private)/equipment/[equipmentId]/details/_core/store";

export function CircuitSelector(props: { circuitCount: number }) {
  const { circuitCount } = props;
  const { circuit, setCircuit } = useDigitalGaugesStore();

  const circuitOptions = new Array(circuitCount)
    .fill("")
    .map((item, index) => ({
      label: `Circuit ${index + 1}`,
      value: index + 1,
    }));

  const handleCircuitChange = (value: string) => {
    const newCircuit = Number(value);

    setCircuit(newCircuit);
  };

  return (
    <SelectField
      value={circuit.toString()}
      name="circuit-select"
      className="max-h-9 min-w-[140px]"
      placeholder="Select circuit"
      defaultValue="1"
      onValueChange={handleCircuitChange}
    >
      {circuitOptions.map((item, index) => {
        return (
          <SelectItem key={index} value={item.value.toString()}>
            {item.label}
          </SelectItem>
        );
      })}
    </SelectField>
  );
}
