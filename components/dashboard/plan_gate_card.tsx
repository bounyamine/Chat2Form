import Link from "next/link";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

type PlanGateCardProps = {
  title: string;
  description: string;
  cta: string;
  href: string;
};

export function PlanGateCard({
  title,
  description,
  cta,
  href,
}: PlanGateCardProps) {
  return (
    <Card className="border-brand/20 bg-brand-muted/20">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        <Button nativeButton={false} render={<Link href={href} />}>
          {cta}
        </Button>
      </CardContent>
    </Card>
  );
}
