"use client";
import { isPhone } from "@/app/catalog";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

// Storage is left out on purpose: it is chosen under options and stock.
const presets: Record<string, string[]> = {
  Phones: ["Display", "Refresh rate", "Chip", "RAM", "Rear cameras", "Front camera", "Battery", "Charging", "Operating system", "SIM", "Connector", "Water resistance"],
};

function initialRows(value: string, category: string) {
  const rows = value.split("\n").filter((l) => l.trim()).map((line) => {
    const i = line.indexOf(":");
    return i > 0 ? [line.slice(0, i).trim(), line.slice(i + 1).trim()] : ["", line.trim()];
  });
  const have = new Set(rows.map(([name]) => name.toLowerCase()));
  for (const name of presets[isPhone(category) ? "Phones" : category] ?? []) if (!have.has(name.toLowerCase())) rows.push([name, ""]);
  return rows.length ? rows : [["", ""]];
}

export default function SpecFields({ value, category, onChange }: {
  value: string;
  category: string;
  onChange: (specs: string) => void;
}) {
  const [rows, setRows] = useState(() => initialRows(value, category));
  function update(next: string[][]) {
    setRows(next);
    onChange(next.filter(([, v]) => v.trim()).map(([n, v]) => (n.trim() ? `${n.trim()}: ${v}` : v)).join("\n"));
  }
  return (
    <fieldset className="flex min-w-0 flex-col gap-2">
      <legend className="mb-1 text-sm font-medium">Specifications</legend>
      {rows.map((row, i) => (
        <div key={i} className="grid grid-cols-[2fr_3fr] gap-2">
          {[0, 1].map((col) => (
            <Input key={col} aria-label={col ? `${row[0] || "Specification"} value` : "Specification name"} placeholder={col ? "Value" : "Name"} value={row[col]} onChange={(e) => update(rows.map((r, j) => (j === i ? r.map((x, c) => (c === col ? e.target.value : x)) : r)))} />
          ))}
        </div>
      ))}
      <Button type="button" variant="outline" size="sm" className="self-start" onClick={() => setRows([...rows, ["", ""]])}>Add specification</Button>
      <small>Rows with no value are not shown in the shop.</small>
    </fieldset>
  );
}
