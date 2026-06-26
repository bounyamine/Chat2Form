import { requireOrganization } from "@/lib/auth/organization";

export default async function SettingsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireOrganization();
  return children;
}
