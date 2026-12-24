import type { Metadata } from "next";
import { RoleGate } from "@/components/app/role-gate";
import { ProfileForm } from "@/components/carrier/profile-form";

export const metadata: Metadata = { title: "Profile" };

export default function ProfilePage() {
  return (
    <RoleGate allow={["agency", "driver"]} title="Profile">
      <ProfileForm />
    </RoleGate>
  );
}
