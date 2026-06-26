type StartFormResult =
  | { ok: true; id: string }
  | { ok: false; error: string };

export async function startFormFromPrompt(
  prompt: string,
): Promise<StartFormResult> {
  const response = await fetch("/api/forms/create", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ prompt }),
  });

  const data = (await response.json()) as { id?: string; error?: string };

  if (!response.ok) {
    return { ok: false, error: data.error ?? "CREATE_FAILED" };
  }

  if (!data.id) {
    return { ok: false, error: "CREATE_FAILED" };
  }

  return { ok: true, id: data.id };
}
