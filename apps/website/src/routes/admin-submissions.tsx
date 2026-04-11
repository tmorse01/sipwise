import { Link } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import {
  adminLogin,
  deleteSubmission,
  formatSubmissionForRepo,
  listSubmissions,
  type SubmissionRecord,
} from "@/lib/submissions-api.ts";

const TOKEN_KEY = "sipwise_admin_jwt";

export function AdminSubmissionsRoute() {
  const [token, setToken] = useState<string | null>(() =>
    typeof sessionStorage !== "undefined" ? sessionStorage.getItem(TOKEN_KEY) : null,
  );
  const [password, setPassword] = useState("");
  const [loginBusy, setLoginBusy] = useState(false);
  const [loginErr, setLoginErr] = useState<string | null>(null);

  const [list, setList] = useState<SubmissionRecord[] | null>(null);
  const [listErr, setListErr] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [copyMsg, setCopyMsg] = useState<string | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);

  useEffect(() => {
    const meta = document.createElement("meta");
    meta.name = "robots";
    meta.content = "noindex, nofollow";
    document.head.appendChild(meta);
    return () => {
      document.head.removeChild(meta);
    };
  }, []);

  const loadList = useCallback(async (t: string) => {
    setListErr(null);
    try {
      const { submissions } = await listSubmissions(t);
      setList(submissions);
      setSelectedId((cur) => {
        if (cur && submissions.some((s) => s.id === cur)) return cur;
        return submissions[0]?.id ?? null;
      });
    } catch {
      sessionStorage.removeItem(TOKEN_KEY);
      setToken(null);
      setList(null);
      setListErr("Session expired or unauthorized. Sign in again.");
    }
  }, []);

  useEffect(() => {
    if (token) void loadList(token);
  }, [token, loadList]);

  async function onLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoginErr(null);
    setLoginBusy(true);
    try {
      const { token: t } = await adminLogin(password);
      sessionStorage.setItem(TOKEN_KEY, t);
      setToken(t);
      setPassword("");
    } catch (err) {
      setLoginErr(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoginBusy(false);
    }
  }

  function logout() {
    sessionStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setList(null);
    setSelectedId(null);
  }

  const selected = list?.find((s) => s.id === selectedId) ?? null;

  async function onCopy() {
    if (!selected) return;
    const text = formatSubmissionForRepo(selected);
    try {
      await navigator.clipboard.writeText(text);
      setCopyMsg("Copied to clipboard.");
      setTimeout(() => setCopyMsg(null), 2500);
    } catch {
      setCopyMsg("Could not copy (browser blocked). Select text manually.");
    }
  }

  async function onDelete() {
    if (!token || !selected) return;
    if (!window.confirm("Delete this submission from the inbox?")) return;
    setDeleteBusy(true);
    try {
      await deleteSubmission(token, selected.id);
      await loadList(token);
      setSelectedId(null);
    } catch (err) {
      setListErr(err instanceof Error ? err.message : "Delete failed");
    } finally {
      setDeleteBusy(false);
    }
  }

  if (!token) {
    return (
      <div className="mx-auto max-w-md space-y-6 pb-10">
        <header className="space-y-1">
          <h1 className="font-serif text-2xl font-semibold">Submissions inbox</h1>
          <p className="text-muted-foreground text-sm">Admin sign-in</p>
        </header>
        <form onSubmit={(e) => void onLogin(e)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="admin-pass">Password</Label>
            <Input
              id="admin-pass"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
            />
          </div>
          {loginErr ? <p className="text-destructive text-sm">{loginErr}</p> : null}
          {listErr ? <p className="text-destructive text-sm">{listErr}</p> : null}
          <Button type="submit" disabled={loginBusy}>
            {loginBusy ? "Signing in…" : "Sign in"}
          </Button>
        </form>
        <Link to="/" className="text-muted-foreground text-sm underline-offset-4 hover:underline">
          Home
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-10">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-serif text-2xl font-semibold">Submissions inbox</h1>
          <p className="text-muted-foreground text-sm">
            Copy metadata into the repo, then delete the row.
          </p>
        </div>
        <div className="flex gap-2">
          <Button type="button" variant="outline" size="sm" onClick={() => void loadList(token)}>
            Refresh
          </Button>
          <Button type="button" variant="secondary" size="sm" onClick={logout}>
            Sign out
          </Button>
        </div>
      </header>

      {listErr ? <p className="text-destructive text-sm">{listErr}</p> : null}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Pending</CardTitle>
          </CardHeader>
          <CardContent className="max-h-[70vh] space-y-1 overflow-y-auto pr-1">
            {!list?.length ? (
              <p className="text-muted-foreground text-sm">No submissions yet.</p>
            ) : (
              list.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSelectedId(s.id)}
                  className={
                    selectedId === s.id
                      ? "bg-primary/15 w-full rounded-md px-2 py-2 text-left text-sm"
                      : "hover:bg-muted/80 w-full rounded-md px-2 py-2 text-left text-sm"
                  }
                >
                  <span className="font-medium">{s.drinkName}</span>
                  <span className="text-muted-foreground block text-xs">
                    {new Date(s.createdAt).toLocaleString()}
                  </span>
                </button>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Detail</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {!selected ? (
              <p className="text-muted-foreground text-sm">Select a submission.</p>
            ) : (
              <>
                <dl className="grid gap-2 text-sm">
                  <div>
                    <dt className="text-muted-foreground text-xs uppercase">Name</dt>
                    <dd className="font-medium">{selected.drinkName}</dd>
                  </div>
                  {selected.submitterEmail ? (
                    <div>
                      <dt className="text-muted-foreground text-xs uppercase">Email</dt>
                      <dd>{selected.submitterEmail}</dd>
                    </div>
                  ) : null}
                  {selected.sourceUrl ? (
                    <div>
                      <dt className="text-muted-foreground text-xs uppercase">Source</dt>
                      <dd className="break-all">
                        <a
                          href={selected.sourceUrl}
                          className="text-primary underline-offset-4 hover:underline"
                          target="_blank"
                          rel="noreferrer"
                        >
                          {selected.sourceUrl}
                        </a>
                      </dd>
                    </div>
                  ) : null}
                  {selected.notes ? (
                    <div>
                      <dt className="text-muted-foreground text-xs uppercase">Notes</dt>
                      <dd className="whitespace-pre-wrap">{selected.notes}</dd>
                    </div>
                  ) : null}
                  <div>
                    <dt className="text-muted-foreground text-xs uppercase">Ingredients</dt>
                    <dd className="whitespace-pre-wrap">{selected.ingredientsText}</dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground text-xs uppercase">Steps</dt>
                    <dd className="whitespace-pre-wrap">{selected.stepsText}</dd>
                  </div>
                </dl>
                <Separator />
                <div className="flex flex-wrap gap-2">
                  <Button type="button" size="sm" onClick={() => void onCopy()}>
                    Copy for repo
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="destructive"
                    disabled={deleteBusy}
                    onClick={() => void onDelete()}
                  >
                    Delete
                  </Button>
                </div>
                {copyMsg ? <p className="text-muted-foreground text-xs">{copyMsg}</p> : null}
                <pre className="bg-muted max-h-48 overflow-auto rounded-md p-3 text-xs whitespace-pre-wrap">
                  {formatSubmissionForRepo(selected)}
                </pre>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      <Link to="/" className="text-muted-foreground text-sm underline-offset-4 hover:underline">
        Home
      </Link>
    </div>
  );
}
