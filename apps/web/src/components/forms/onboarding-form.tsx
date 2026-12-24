"use client";

import { formatVehicleNumber, isValidVehicleNumber } from "@tx/utils";
import { Building2, Package, Truck } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { saveRole } from "@/components/app/role-context";
import { CityDatalist, PlaceInput } from "@/components/search/place-input";
import { Button } from "@/components/ui/button";
import { ChoiceCard, Field, Input, Select } from "@/components/ui/field";
import { VEHICLE_TYPES } from "@/lib/data";
import type { Role } from "@/lib/types";

const OPTIONS: Array<{ role: Role; title: string; text: string; icon: React.ReactNode }> = [
  {
    role: "customer",
    title: "I want to send goods",
    text: "Find trucks and get prices from transporters.",
    icon: <Package />,
  },
  {
    role: "agency",
    title: "I run a transport agency",
    text: "Add trucks and routes. Get loads from all over India.",
    icon: <Building2 />,
  },
  {
    role: "driver",
    title: "I drive my own truck",
    text: "Post your empty truck and find return loads.",
    icon: <Truck />,
  },
];

export function OnboardingForm() {
  const router = useRouter();
  const [role, setRole] = useState<Role | null>(null);
  const [name, setName] = useState("");
  const [business, setBusiness] = useState("");
  const [city, setCity] = useState("");
  const [vehicleNo, setVehicleNo] = useState("");
  const [vehicleType, setVehicleType] = useState("ICV_20FT");
  const [agree, setAgree] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const vehicleError =
    role === "driver" && vehicleNo.length >= 6 && !isValidVehicleNumber(vehicleNo)
      ? "This does not look like a vehicle number. Example: GJ 03 AB 1234"
      : null;

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!role) return setError("Please choose one option.");
    if (!name.trim() || !city.trim()) return setError("Please fill your name and city.");
    if (role === "agency" && !business.trim()) return setError("Please enter your agency name.");
    if (role === "driver" && !isValidVehicleNumber(vehicleNo))
      return setError("Please enter a valid truck number.");
    if (!agree) return setError("Please accept the terms to continue.");
    setError(null);
    saveRole(role);
    router.push("/dashboard");
  }

  return (
    <form onSubmit={submit} noValidate>
      <CityDatalist />
      <fieldset>
        <legend className="text-lg font-semibold text-ink">What describes you best?</legend>
        <div role="radiogroup" className="mt-3 grid gap-3">
          {OPTIONS.map((o) => (
            <ChoiceCard
              key={o.role}
              checked={role === o.role}
              onSelect={() => setRole(o.role)}
              icon={o.icon}
              title={o.title}
              description={o.text}
            />
          ))}
        </div>
      </fieldset>

      {role ? (
        <div className="mt-6 grid gap-4 border-t border-line pt-6">
          <Field label="Your name" htmlFor="name">
            <Input
              id="name"
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </Field>
          {role === "agency" ? (
            <Field
              label="Agency name"
              htmlFor="business"
              hint="As written on your board or GST certificate."
            >
              <Input id="business" value={business} onChange={(e) => setBusiness(e.target.value)} />
            </Field>
          ) : null}
          {role === "customer" ? (
            <Field label="Company name" htmlFor="business" optional>
              <Input id="business" value={business} onChange={(e) => setBusiness(e.target.value)} />
            </Field>
          ) : null}
          <Field
            label={
              role === "agency" ? "Office city" : role === "driver" ? "Home city" : "Your city"
            }
            htmlFor="city"
          >
            <PlaceInput
              id="city"
              placeholder="e.g. Rajkot"
              value={city}
              onChange={(e) => setCity(e.target.value)}
            />
          </Field>
          {role === "driver" ? (
            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                label="Truck number"
                htmlFor="vehicle-no"
                error={vehicleError}
                hint={
                  vehicleNo && isValidVehicleNumber(vehicleNo)
                    ? `✓ ${formatVehicleNumber(vehicleNo)}`
                    : "Example: GJ 03 AB 1234"
                }
              >
                <Input
                  id="vehicle-no"
                  autoCapitalize="characters"
                  value={vehicleNo}
                  onChange={(e) => setVehicleNo(e.target.value.toUpperCase())}
                  className="uppercase"
                />
              </Field>
              <Field label="Truck type" htmlFor="vehicle-type">
                <Select
                  id="vehicle-type"
                  value={vehicleType}
                  onChange={(e) => setVehicleType(e.target.value)}
                >
                  {VEHICLE_TYPES.map((v) => (
                    <option key={v.code} value={v.code}>
                      {v.name}
                    </option>
                  ))}
                </Select>
              </Field>
            </div>
          ) : null}
          <label className="flex items-start gap-3 text-sm text-ink-soft">
            <input
              type="checkbox"
              checked={agree}
              onChange={(e) => setAgree(e.target.checked)}
              className="mt-0.5 size-5 accent-brand-600"
            />
            I agree to the Terms of Use and Privacy Policy. My phone number is shared only with
            people I contact or who contact me about my listings.
          </label>
        </div>
      ) : null}

      {error ? (
        <p role="alert" className="mt-4 text-sm font-medium text-danger">
          {error}
        </p>
      ) : null}

      <Button type="submit" size="lg" full className="mt-6" disabled={!role}>
        Continue
      </Button>
    </form>
  );
}
