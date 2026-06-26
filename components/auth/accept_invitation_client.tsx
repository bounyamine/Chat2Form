"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { authClient } from "@/lib/auth/auth_client";

type AcceptInvitationClientProps = {
  invitationId: string;
  labels: {
    title: string;
    description: string;
    accept: string;
    error: string;
  };
};

export function AcceptInvitationClient({
  invitationId,
  labels,
}: AcceptInvitationClientProps) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    async function acceptInvitation() {
      setIsLoading(true);
      const { error: acceptError } =
        await authClient.organization.acceptInvitation({
          invitationId,
        });

      if (acceptError) {
        setError(acceptError.message ?? labels.error);
        setIsLoading(false);
        return;
      }

      router.push("/app");
      router.refresh();
    }

    void acceptInvitation();
  }, [invitationId, labels.error, router]);

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>{labels.title}</CardTitle>
        <CardDescription>{labels.description}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {error ? (
          <p className="text-sm text-destructive" role="alert">
            {error}
          </p>
        ) : (
          <Button disabled className="w-full rounded-lg">
            {isLoading ? "…" : labels.accept}
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
