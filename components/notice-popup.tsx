"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { CircleCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";

type Notice = { title: string; message: string };
type StoredNotice = Notice & { at: number; dismissed?: boolean };

const NoticeContext = createContext<{ showSuccess: (message: string, title?: string) => void } | null>(null);
const NOTICE_KEY = "khurukshetra:success-notice";

let lastNotice = { token: "", at: 0 };

function readStoredNotice(): StoredNotice | null {
  try {
    const raw = sessionStorage.getItem(NOTICE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredNotice;
    if (!parsed?.message || parsed.dismissed) return null;
    if (Date.now() - Number(parsed.at || 0) > 20000) return null;
    return { title: parsed.title || "Saved", message: parsed.message, at: parsed.at };
  } catch {
    return null;
  }
}

function writeStoredNotice(notice: StoredNotice | null) {
  try {
    if (!notice) sessionStorage.removeItem(NOTICE_KEY);
    else sessionStorage.setItem(NOTICE_KEY, JSON.stringify(notice));
  } catch {
    // Ignore a blocked or full session store. The popup can still show in this render.
  }
}

export function NoticeProvider({ children }: { children: React.ReactNode }) {
  const [notice, setNotice] = useState<Notice | null>(null);
  const lastShown = useRef<Notice | null>(null);
  const ignoreCloseUntil = useRef(0);
  if (notice) lastShown.current = notice;
  const visible = notice ?? lastShown.current;
  const holdOpen = useCallback(() => {
    ignoreCloseUntil.current = Date.now() + 800;
  }, []);
  const showSuccess = useCallback((message: string, title = "Saved") => {
    const token = `${title}\0${message}`;
    const now = Date.now();
    if (lastNotice.token === token && now - lastNotice.at < 500) return;
    lastNotice = { token, at: now };
    const next = { title, message, at: now };
    writeStoredNotice(next);
    holdOpen();
    setNotice(next);
  }, [holdOpen]);
  const closeNotice = useCallback(() => {
    const stored = readStoredNotice();
    writeStoredNotice(stored ? { ...stored, dismissed: true } : null);
    setNotice(null);
  }, []);
  const value = useMemo(() => ({ showSuccess }), [showSuccess]);

  useEffect(() => {
    const stored = readStoredNotice();
    if (!stored) return;
    holdOpen();
    setNotice(stored);
  }, [holdOpen]);

  return (
    <NoticeContext.Provider value={value}>
      {children}
      <Dialog open={notice !== null} onOpenChange={(open) => { if (!open && Date.now() >= ignoreCloseUntil.current) closeNotice(); }}>
        <DialogContent className="bg-[#12151c] text-white sm:max-w-md">
          <DialogHeader>
            <div className="mb-1 grid size-11 place-items-center rounded-full bg-emerald-500/15 text-emerald-300">
              <CircleCheck className="size-6" aria-hidden />
            </div>
            <DialogTitle className="font-heading text-xl text-white">{visible?.title ?? "Saved"}</DialogTitle>
            <DialogDescription className="text-zinc-300">{visible?.message ?? ""}</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button type="button" onClick={closeNotice}>OK</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </NoticeContext.Provider>
  );
}

const fallbackNotice = {
  showSuccess(message: string, title = "Saved") {
    writeStoredNotice({ title, message, at: Date.now() });
  },
};

export function useNotice() {
  return useContext(NoticeContext) ?? fallbackNotice;
}

export function useSuccessNotice(active: boolean, message: string, title = "Saved") {
  const { showSuccess } = useNotice();
  const previous = useRef(false);

  useEffect(() => {
    const rising = active && !previous.current;
    previous.current = active;
    if (rising && message) showSuccess(message, title);
  }, [active, message, showSuccess, title]);
}

export function SuccessNotice({ active, message, title }: { active: boolean; message: string; title?: string }) {
  useSuccessNotice(active, message, title);
  return null;
}

export function FlashNotice({
  title,
  message,
  clear,
  search = "",
}: {
  title?: string;
  message?: string;
  clear?: string[];
  search?: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  useSuccessNotice(Boolean(message), message ?? "", title);

  useEffect(() => {
    if (!message || !clear?.length) return;
    const next = new URLSearchParams(search);
    let changed = false;
    for (const key of clear) {
      if (!next.has(key)) continue;
      next.delete(key);
      changed = true;
    }
    if (!changed) return;
    const query = next.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }, [clear, message, pathname, router, search]);

  return null;
}
