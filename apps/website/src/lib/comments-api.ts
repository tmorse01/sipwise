import { NETLIFY_FUNCTIONS } from "./api-base.ts";

export type CommentItem = {
  id: string;
  createdAt: string;
  displayName: string | null;
  body: string;
};

async function parseJson<T>(res: Response): Promise<T> {
  let data: unknown;
  try {
    data = await res.json();
  } catch {
    if (!res.ok) throw new Error(res.statusText);
    throw new Error("Invalid response");
  }
  if (!res.ok) {
    const err = data as { error?: string };
    throw new Error(typeof err.error === "string" ? err.error : res.statusText);
  }
  return data as T;
}

export async function fetchComments(recipeId: string): Promise<CommentItem[]> {
  const q = new URLSearchParams({ recipeId });
  const res = await fetch(`${NETLIFY_FUNCTIONS}/get-comments?${q}`);
  const data = await parseJson<{ comments: CommentItem[] }>(res);
  return data.comments;
}

export async function postComment(input: {
  recipeId: string;
  displayName?: string;
  body: string;
  honeypot?: string;
}): Promise<CommentItem> {
  const res = await fetch(`${NETLIFY_FUNCTIONS}/post-comment`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  const data = await parseJson<{ ok: boolean; comment: CommentItem }>(res);
  return data.comment;
}
