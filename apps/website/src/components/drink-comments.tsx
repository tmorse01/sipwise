import { useCallback, useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { fetchComments, postComment, type CommentItem } from "@/lib/comments-api.ts";

const textareaClass = cn(
  "border-input bg-background text-foreground placeholder:text-foreground/50 focus-visible:border-ring focus-visible:ring-ring/50 dark:bg-input/30",
  "min-h-24 w-full rounded-lg border px-2.5 py-2 text-base outline-none focus-visible:ring-3",
);

export function DrinkComments({ recipeId }: { recipeId: string }) {
  const [comments, setComments] = useState<CommentItem[] | null>(null);
  const [loadErr, setLoadErr] = useState<string | null>(null);
  const [displayName, setDisplayName] = useState("");
  const [body, setBody] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [busy, setBusy] = useState(false);
  const [formMsg, setFormMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const load = useCallback(async () => {
    setLoadErr(null);
    try {
      const list = await fetchComments(recipeId);
      setComments(list);
    } catch (err) {
      setComments([]);
      setLoadErr(err instanceof Error ? err.message : "Could not load comments.");
    }
  }, [recipeId]);

  useEffect(() => {
    void load();
  }, [load]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormMsg(null);
    setBusy(true);
    try {
      const comment = await postComment({
        recipeId,
        displayName: displayName.trim() || undefined,
        body,
        honeypot,
      });
      setComments((c) => (c ? [...c, comment] : [comment]));
      setBody("");
      setDisplayName("");
      setHoneypot("");
      setFormMsg({ type: "ok", text: "Posted." });
    } catch (err) {
      setFormMsg({
        type: "err",
        text: err instanceof Error ? err.message : "Could not post.",
      });
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card className="border-border/80">
      <CardHeader className="pb-2">
        <CardTitle className="text-lg font-semibold">Comments</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {loadErr ? (
          <p className="text-muted-foreground text-base">{loadErr}</p>
        ) : comments === null ? (
          <p className="text-muted-foreground text-base">Loading…</p>
        ) : comments.length === 0 ? (
          <p className="text-muted-foreground text-base">No comments yet. Be the first.</p>
        ) : (
          <ul className="space-y-3">
            {comments.map((c) => (
              <li key={c.id} className="text-base">
                <div className="text-muted-foreground mb-0.5 text-sm">
                  <span className="text-foreground font-medium">
                    {c.displayName?.trim() || "Anonymous"}
                  </span>
                  <span className="mx-1.5">·</span>
                  <time dateTime={c.createdAt}>{new Date(c.createdAt).toLocaleString()}</time>
                </div>
                <p className="whitespace-pre-wrap">{c.body}</p>
              </li>
            ))}
          </ul>
        )}

        <Separator />

        <form onSubmit={(e) => void onSubmit(e)} className="space-y-3">
          <input
            name="website"
            value={honeypot}
            onChange={(e) => setHoneypot(e.target.value)}
            className="pointer-events-none fixed left-full opacity-0"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden
          />
          <div className="space-y-2">
            <Label htmlFor={`comment-name-${recipeId}`}>Name (optional)</Label>
            <Input
              id={`comment-name-${recipeId}`}
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              maxLength={80}
              autoComplete="nickname"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor={`comment-body-${recipeId}`}>Comment</Label>
            <textarea
              id={`comment-body-${recipeId}`}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              className={textareaClass}
              required
              maxLength={2000}
              rows={4}
            />
          </div>
          {formMsg ? (
            <p
              className={
                formMsg.type === "ok"
                  ? "text-base text-emerald-600 dark:text-emerald-400"
                  : "text-destructive text-base"
              }
            >
              {formMsg.text}
            </p>
          ) : null}
          <Button type="submit" disabled={busy}>
            {busy ? "Posting…" : "Post comment"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
