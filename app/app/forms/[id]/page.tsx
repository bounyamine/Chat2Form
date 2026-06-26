import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { FormDetail } from "@/components/dashboard/form_detail";
import { PageContainer } from "@/components/dashboard/page_container";
import { getAppContext } from "@/lib/auth/app_context";
import { dbFormToFormView } from "@/lib/forms/map_to_view";
import { getFormById } from "@/lib/forms/queries";
import { fetchFormResponseStats } from "@/lib/google/forms/responses";
import { getGoogleClients, userHasFormsAccess } from "@/lib/google/tokens";
import { getDictionary } from "@/lib/i18n/get_dictionary";
import { getLocale } from "@/lib/i18n/get_locale";

type FormDetailPageProps = {
  params: Promise<{ id: string }>;
};

async function loadFormWithResponses(
  organizationId: string,
  formId: string,
  userId: string,
) {
  const dbForm = await getFormById(organizationId, formId);
  if (!dbForm) return null;

  let responses = 0;

  if (dbForm.status === "published" && (await userHasFormsAccess(userId))) {
    try {
      const { forms: formsClient } = await getGoogleClients(userId);
      const stats = await fetchFormResponseStats(
        formsClient,
        dbForm.googleFormId,
      );
      responses = stats.totalCount;
    } catch {
      responses = 0;
    }
  }

  return dbFormToFormView(dbForm, responses);
}

export async function generateMetadata({
  params,
}: FormDetailPageProps): Promise<Metadata> {
  const { id } = await params;
  const { organization, session } = await getAppContext();
  const locale = await getLocale();
  const dictionary = getDictionary(locale);
  const form = await loadFormWithResponses(
    organization.id,
    id,
    session.user.id,
  );

  return {
    title: form
      ? `${form.title} — Chat2Form AI`
      : dictionary.dashboard.forms.detail.metaTitle,
    description: form?.description ?? dictionary.dashboard.forms.metaDescription,
  };
}

export default async function FormDetailPage({ params }: FormDetailPageProps) {
  const { id } = await params;
  const { organization, session, locale } = await getAppContext();
  const dictionary = getDictionary(locale);
  const { forms: labels } = dictionary.dashboard;

  const form = await loadFormWithResponses(
    organization.id,
    id,
    session.user.id,
  );

  if (!form) {
    notFound();
  }

  return (
    <PageContainer>
      <FormDetail
        form={form}
        googleEditUrl={form.googleEditUrl}
        locale={locale}
        labels={labels}
      />
    </PageContainer>
  );
}
