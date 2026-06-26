import { realtime } from "inngest";
import { z } from "zod";

const progressSchema = z.object({
  phase: z.enum(["planning", "generating"]),
  step: z.string(),
  current: z.number().optional(),
  total: z.number().optional(),
  updatedAt: z.string(),
});

export const formCreationChannel = realtime.channel({
  name: ({ sessionId }: { sessionId: string }) => `form-creation:${sessionId}`,
  topics: {
    progress: { schema: progressSchema },
  },
});

export type FormCreationProgressMessage = z.infer<typeof progressSchema>;
