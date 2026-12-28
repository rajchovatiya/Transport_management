import { SettingsNav } from "@/components/account/settings-nav";
import { PageHeader } from "@tx/ui/misc";

export default function SettingsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="max-w-3xl">
      <PageHeader title="Settings" description="Your login, messages and privacy." />
      <SettingsNav />
      {children}
    </div>
  );
}
