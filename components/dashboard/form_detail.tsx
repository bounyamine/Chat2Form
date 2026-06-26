import { format } from "date-fns";
import { enUS, fr } from "date-fns/locale";
import { ArrowLeft, ExternalLink } from "lucide-react";
import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { FormStatus, FormView } from "@/lib/forms/form_view";
import type { Locale } from "@/lib/i18n/config";

type FormDetailProps = {
  form: FormView;
  googleEditUrl?: string;
  locale: Locale;
  labels: {
    status: string;
    responses: string;
    fields: string;
    updated: string;
    statusLabels: Record<FormStatus, string>;
    detail: {
      backToForms: string;
      created: string;
      openInGoogle: string;
      overview: string;
    };
  };
};

const dateLocales = { en: enUS, fr };

export function FormDetail({ form, googleEditUrl, locale, labels }: FormDetailProps) {
  const dateLocale = dateLocales[locale];
  const editUrl = googleEditUrl;

  return (
    <div className="space-y-6">
      <div>
        <Button
          variant="ghost"
          size="sm"
          className="-ml-2 mb-4 h-9 gap-2 text-muted-foreground"
          nativeButton={false}
          render={<Link href="/app/forms" />}
        >
          <ArrowLeft className="size-4" />
          {labels.detail.backToForms}
        </Button>

        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">
                {form.title}
              </h1>
              <Badge variant="secondary">
                {labels.statusLabels[form.status]}
              </Badge>
            </div>
            <p className="max-w-2xl text-muted-foreground">{form.description}</p>
          </div>

          {editUrl ? (
            <Button
              className="shrink-0 gap-2"
              nativeButton={false}
              render={
                <a href={editUrl} target="_blank" rel="noopener noreferrer" />
              }
            >
              {labels.detail.openInGoogle}
              <ExternalLink className="size-4" />
            </Button>
          ) : null}
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{labels.detail.overview}</CardTitle>
          <CardDescription>
            {format(new Date(form.updatedAt), "PPP", { locale: dateLocale })}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-border bg-muted/30 px-4 py-3">
              <dt className="text-xs font-medium text-muted-foreground">
                {labels.responses}
              </dt>
              <dd className="mt-1 text-2xl font-semibold tabular-nums">
                {form.responses}
              </dd>
            </div>
            <div className="rounded-xl border border-border bg-muted/30 px-4 py-3">
              <dt className="text-xs font-medium text-muted-foreground">
                {labels.fields}
              </dt>
              <dd className="mt-1 text-2xl font-semibold tabular-nums">
                {form.fields}
              </dd>
            </div>
            <div className="rounded-xl border border-border bg-muted/30 px-4 py-3">
              <dt className="text-xs font-medium text-muted-foreground">
                {labels.detail.created}
              </dt>
              <dd className="mt-1 text-sm font-medium">
                {format(new Date(form.createdAt), "PP", { locale: dateLocale })}
              </dd>
            </div>
            <div className="rounded-xl border border-border bg-muted/30 px-4 py-3">
              <dt className="text-xs font-medium text-muted-foreground">
                {labels.updated}
              </dt>
              <dd className="mt-1 text-sm font-medium">
                {format(new Date(form.updatedAt), "PP", { locale: dateLocale })}
              </dd>
            </div>
          </dl>
        </CardContent>
      </Card>
    </div>
  );
}
