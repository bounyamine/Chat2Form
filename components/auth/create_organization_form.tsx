"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient } from "@/lib/auth/auth_client";
import { slugifyOrganizationName } from "@/lib/auth/slugify_organization";

type CreateOrganizationFormProps = {
  labels: {
    name: string;
    slug: string;
    submit: string;
    error: string;
  };
  onSuccess?: () => void;
};

export function CreateOrganizationForm({
  labels,
  onSuccess,
}: CreateOrganizationFormProps) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  function handleNameChange(value: string) {
    setName(value);
    if (!slug || slug === slugifyOrganizationName(name)) {
      setSlug(slugifyOrganizationName(value));
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const { data, error: createError } = await authClient.organization.create({
        name: name.trim(),
        slug: slug.trim(),
      });

      if (createError) {
        setError(createError.message ?? labels.error);
        return;
      }

      if (data?.id) {
        await authClient.organization.setActive({ organizationId: data.id });
      }

      if (onSuccess) {
        onSuccess();
        return;
      }

      router.push("/app");
      router.refresh();
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Organization name */}
      <div className="space-y-1.5">
        <Label htmlFor="org-name" className="text-sm font-medium">
          {labels.name}
        </Label>
        <Input
          id="org-name"
          value={name}
          onChange={(e) => handleNameChange(e.target.value)}
          required
          minLength={2}
          autoComplete="organization"
          placeholder="Acme Inc."
          className="h-11 rounded-lg px-4"
        />
      </div>

      {/* Slug */}
      <div className="space-y-1.5">
        <Label htmlFor="org-slug" className="text-sm font-medium">
          {labels.slug}
        </Label>
        <div className="flex h-11 items-center rounded-lg border border-input bg-muted/40 px-4 text-sm focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-0">
          <span className="shrink-0 select-none text-muted-foreground">
            chat2form.app/
          </span>
          <input
            id="org-slug"
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            required
            minLength={2}
            pattern="[a-z0-9]+(?:-[a-z0-9]+)*"
            className="min-w-0 flex-1 bg-transparent text-foreground outline-none placeholder:text-muted-foreground"
            placeholder="acme-inc"
          />
        </div>
        <p className="text-xs text-muted-foreground">
          Lowercase letters, numbers, and hyphens only.
        </p>
      </div>

      {/* Error */}
      {error ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-lg border border-destructive/30 bg-destructive/8 px-4 py-3"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            className="mt-0.5 shrink-0 text-destructive"
            aria-hidden
          >
            <circle cx="8" cy="8" r="7" stroke="currentColor" strokeWidth="1.5" />
            <path d="M8 5v3.5M8 11h.01" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
          <p className="text-sm text-destructive">{error}</p>
        </div>
      ) : null}

      {/* Submit */}
      <Button
        type="submit"
        size="lg"
        className="w-full rounded-lg font-medium"
        disabled={isLoading}
      >
        {isLoading ? (
          <span className="flex items-center gap-2">
            <svg
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
              aria-hidden
              className="animate-spin"
            >
              <circle cx="8" cy="8" r="6" stroke="currentColor" strokeOpacity="0.25" strokeWidth="2" />
              <path d="M8 2a6 6 0 0 1 6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
            {labels.submit}
          </span>
        ) : (
          labels.submit
        )}
      </Button>
    </form>
  );
}