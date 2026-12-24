import { MapPin } from "lucide-react";
import type { ComponentProps } from "react";
import { Input } from "@/components/ui/field";
import { CITIES } from "@/lib/data";

export const CITY_LIST_ID = "tx-city-list";

/** One shared <datalist> of cities. Render once per page that uses PlaceInput. */
export function CityDatalist() {
  return (
    <datalist id={CITY_LIST_ID}>
      {CITIES.map((c) => (
        <option key={c.name} value={c.name} label={c.state} />
      ))}
    </datalist>
  );
}

/** City text box with suggestions. In M2 this becomes an All-India search (pincodes, towns, transport hubs). */
export function PlaceInput(props: Omit<ComponentProps<"input">, "list">) {
  return <Input icon={<MapPin />} list={CITY_LIST_ID} autoComplete="off" {...props} />;
}
