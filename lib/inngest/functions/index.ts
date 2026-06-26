import { formGoogleCreate } from "@/lib/inngest/functions/form_google_create";
import { formPlanGenerate } from "@/lib/inngest/functions/form_plan_generate";

export const inngestFunctions = [formPlanGenerate, formGoogleCreate];
