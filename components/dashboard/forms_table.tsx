"use client";

import { formatDistanceToNow } from "date-fns";
import { enUS, fr } from "date-fns/locale";
import { MoreHorizontal } from "lucide-react";
import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { FormStatus, FormView } from "@/lib/forms/form_view";
import type { Locale } from "@/lib/i18n/config";

type FormsTableProps = {
  forms: FormView[];
  locale: Locale;
  labels: {
    name: string;
    status: string;
    responses: string;
    fields: string;
    updated: string;
    actions: string;
    open: string;
    duplicate: string;
    archive: string;
    empty: string;
    statusLabels: Record<FormStatus, string>;
  };
};

const dateLocales = { en: enUS, fr };

function formHref(formId: string) {
  return `/app/forms/${formId}`;
}

export function FormsTable({ forms, locale, labels }: FormsTableProps) {
  if (forms.length === 0) {
    return (
      <div className="rounded-xl border border-border bg-card px-6 py-12 text-center shadow-sm">
        <p className="text-sm text-muted-foreground">{labels.empty}</p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{labels.name}</TableHead>
            <TableHead className="hidden sm:table-cell">{labels.status}</TableHead>
            <TableHead className="hidden md:table-cell">
              {labels.responses}
            </TableHead>
            <TableHead className="hidden lg:table-cell">
              {labels.fields}
            </TableHead>
            <TableHead className="hidden md:table-cell">
              {labels.updated}
            </TableHead>
            <TableHead className="w-12">
              <span className="sr-only">{labels.actions}</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {forms.map((form) => (
            <TableRow key={form.id} className="group">
              <TableCell>
                <div>
                  <Link
                    href={formHref(form.id)}
                    className="font-medium hover:text-brand hover:underline"
                  >
                    {form.title}
                  </Link>
                  <p className="mt-0.5 line-clamp-1 text-sm text-muted-foreground sm:hidden">
                    {labels.statusLabels[form.status]} · {form.responses}{" "}
                    {labels.responses.toLowerCase()}
                  </p>
                </div>
              </TableCell>
              <TableCell className="hidden sm:table-cell">
                <Badge variant="secondary">
                  {labels.statusLabels[form.status]}
                </Badge>
              </TableCell>
              <TableCell className="hidden tabular-nums md:table-cell">
                {form.responses}
              </TableCell>
              <TableCell className="hidden tabular-nums lg:table-cell">
                {form.fields}
              </TableCell>
              <TableCell className="hidden text-muted-foreground md:table-cell">
                {formatDistanceToNow(new Date(form.updatedAt), {
                  addSuffix: true,
                  locale: dateLocales[locale],
                })}
              </TableCell>
              <TableCell>
                <DropdownMenu>
                  <DropdownMenuTrigger
                    render={
                      <Button variant="ghost" size="icon-sm" aria-label={labels.actions} />
                    }
                  >
                    <MoreHorizontal className="size-4" />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem render={<Link href={formHref(form.id)} />}>
                      {labels.open}
                    </DropdownMenuItem>
                    <DropdownMenuItem>{labels.duplicate}</DropdownMenuItem>
                    <DropdownMenuItem>{labels.archive}</DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
