import {
  getActiveOrganization,
  getFullOrganization,
  listUserOrganizations,
  requireOrganization,
  type OrganizationRole,
} from "@/lib/auth/organization";
import { getDictionary } from "@/lib/i18n/get_dictionary";
import { getLocale } from "@/lib/i18n/get_locale";

export async function getAppContext() {
  const { session, organization, membership } = await requireOrganization();
  const locale = await getLocale();
  const dictionary = getDictionary(locale);
  const organizations = await listUserOrganizations();

  return {
    session,
    organization,
    membership,
    role: membership.role as OrganizationRole,
    organizations,
    locale,
    dictionary,
  };
}

export async function getAppContextWithMembers() {
  const context = await getAppContext();
  const fullOrganization = await getFullOrganization();
  const memberCount = fullOrganization?.members?.length ?? 1;

  return { ...context, memberCount };
}

export { getActiveOrganization, listUserOrganizations };
