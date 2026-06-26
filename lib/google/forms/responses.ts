import type { forms_v1 } from "googleapis";

export type GoogleFormResponse = {
  responseId: string;
  createTime: string;
  respondentEmail?: string;
};

export type GoogleFormResponseStats = {
  googleFormId: string;
  totalCount: number;
  thisMonthCount: number;
  lastMonthCount: number;
  responses: GoogleFormResponse[];
};

function startOfMonth(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

function startOfPreviousMonth(date: Date) {
  return new Date(date.getFullYear(), date.getMonth() - 1, 1);
}

function parseResponse(row: forms_v1.Schema$FormResponse): GoogleFormResponse | null {
  if (!row.responseId || !row.createTime) return null;

  return {
    responseId: row.responseId,
    createTime: row.createTime,
    respondentEmail: row.respondentEmail ?? undefined,
  };
}

export async function fetchFormResponseStats(
  formsClient: forms_v1.Forms,
  googleFormId: string,
): Promise<GoogleFormResponseStats> {
  const now = new Date();
  const thisMonthStart = startOfMonth(now);
  const lastMonthStart = startOfPreviousMonth(now);

  const responses: GoogleFormResponse[] = [];
  let pageToken: string | undefined;

  do {
    const { data } = await formsClient.forms.responses.list({
      formId: googleFormId,
      pageSize: 5000,
      pageToken,
    });

    for (const row of data.responses ?? []) {
      const parsed = parseResponse(row);
      if (parsed) responses.push(parsed);
    }

    pageToken = data.nextPageToken ?? undefined;
  } while (pageToken);

  let thisMonthCount = 0;
  let lastMonthCount = 0;

  for (const response of responses) {
    const createdAt = new Date(response.createTime);
    if (createdAt >= thisMonthStart) {
      thisMonthCount += 1;
    } else if (createdAt >= lastMonthStart && createdAt < thisMonthStart) {
      lastMonthCount += 1;
    }
  }

  return {
    googleFormId,
    totalCount: responses.length,
    thisMonthCount,
    lastMonthCount,
    responses,
  };
}

export async function fetchOrganizationResponseStats(
  formsClient: forms_v1.Forms,
  googleFormIds: string[],
): Promise<GoogleFormResponseStats[]> {
  const uniqueIds = [...new Set(googleFormIds.filter(Boolean))];

  return Promise.all(
    uniqueIds.map((googleFormId) =>
      fetchFormResponseStats(formsClient, googleFormId).catch(() => ({
        googleFormId,
        totalCount: 0,
        thisMonthCount: 0,
        lastMonthCount: 0,
        responses: [],
      })),
    ),
  );
}
