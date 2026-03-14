"use client";

import { useEffect, useRef, useState } from "react";
import { PenLine, Plus, Sparkles } from "lucide-react";
import { useRouter } from "next/navigation";
import TextEditor, { type TextEditorHandle } from "@/app/components/TextEditor";
import {
  clearStoredRevision,
  loadStoredRevision,
  requestRevision,
  saveStoredRevision,
} from "@/app/lib/revision";

export default function RevisePage() {
  const router = useRouter();
  const editorRef = useRef<TextEditorHandle>(null);
  const [draft, setDraft] = useState("");
  const [revision, setRevision] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [resetToken, setResetToken] = useState(0);

  useEffect(() => {
    const storedRevision = loadStoredRevision();

    if (!storedRevision) {
      return;
    }

    setRevision(storedRevision.revision);
  }, []);

  const handleRevise = async () => {
    const currentDraft = editorRef.current?.getValue().text.trim() ?? draft.trim();

    if (!currentDraft) {
      setError("Enter some text before requesting a revision.");
      return;
    }

    setError("");
    setIsSubmitting(true);

    try {
      const nextRevision = await requestRevision(currentDraft);
      setRevision(nextRevision);
      saveStoredRevision(nextRevision, currentDraft);
      setDraft("");
      setResetToken((value) => value + 1);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to revise the current draft.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleNew = () => {
    clearStoredRevision();
    router.push("/");
  };

  return (
    <main className="relative min-h-screen overflow-x-hidden lg:overflow-hidden px-4 py-4 sm:px-6 sm:py-6">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-[4%] top-[8%] h-64 w-64 rounded-full bg-grey-olive/40 blur-3xl" />
        <div className="absolute bottom-[12%] right-[4%] h-72 w-72 rounded-full bg-khaki-beige/24 blur-3xl" />
      </div>

      <div className="relative grid min-h-[calc(100vh-2rem)] grid-cols-1 gap-6 lg:h-[calc(100vh-2rem)] lg:grid-cols-[minmax(0,1fr)_1px_minmax(0,1fr)] lg:gap-8 lg:overflow-hidden">
        <section className="min-h-0 overflow-hidden lg:pr-4">
          <div className="flex h-full min-h-[24rem] min-w-0 flex-col overflow-hidden rounded-[2rem] border border-white/16 bg-[rgb(235_228_232_/_0.18)] px-6 py-6 backdrop-blur-md sm:px-8 sm:py-8 lg:min-h-full">
            <header className="mb-6 flex items-center gap-3">
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-granite/30 bg-[rgb(255_255_255_/_0.48)] text-[#314040]">
                <Sparkles className="h-5 w-5" strokeWidth={2.1} />
              </div>
              <div>
                <p className="font-sans text-sm font-semibold uppercase tracking-[0.32em] text-[#243131]">
                  AI Revision
                </p>
                <p className="font-sans text-sm text-[#3c4a4a]">
                  Revised draft returned by GPT.
                </p>
              </div>
            </header>

            <div className="scroll-shell min-h-0 flex-1 rounded-[1.75rem] border border-granite/16 bg-[rgb(255_255_255_/_0.26)] p-1 shadow-[inset_0_1px_0_rgb(255_255_255_/_0.18)]">
              <article className="revision-surface scroll-frame h-full overflow-y-auto overflow-x-hidden whitespace-pre-wrap rounded-[calc(1.75rem-4px)] px-5 py-5 pr-3 text-[1.01rem] leading-[1.85] text-ink sm:px-7 sm:py-7 sm:pr-4 sm:text-[1.28rem]">
                {revision || "The next revision will appear here."}
              </article>
            </div>
          </div>
        </section>

        <div className="hidden bg-granite/22 lg:block" />

        <div className="h-px bg-granite/22 lg:hidden" />

        <section className="min-h-0 lg:overflow-y-auto lg:pl-4">
          <div className="flex h-full min-h-[24rem] flex-col lg:min-h-full">
            <div className="min-h-0 flex-1">
              <TextEditor
                ref={editorRef}
                resetToken={resetToken}
                placeholder="Re-type the revision here, or start a new draft."
                topRightSlot={
                  <button
                    type="button"
                    onClick={handleNew}
                    className="inline-flex items-center gap-2 rounded-full border border-granite/24 bg-[rgb(255_255_255_/_0.66)] px-4 py-2 font-sans text-sm font-semibold text-ink transition hover:border-granite/40 hover:bg-white/80"
                  >
                    <Plus className="h-4 w-4" strokeWidth={2.2} />
                    New
                  </button>
                }
                onChange={({ text }) => {
                  setDraft(text);

                  if (error) {
                    setError("");
                  }
                }}
              />
            </div>

            <div className="mt-4 flex flex-col items-start gap-3">
              <button
                type="button"
                onClick={handleRevise}
                disabled={isSubmitting || !draft.trim()}
                className="inline-flex items-center gap-3 rounded-full border border-granite/30 bg-[rgb(242_236_238_/_0.72)] px-6 py-3 font-sans text-base font-semibold text-ink transition hover:border-granite/45 hover:bg-[rgb(255_255_255_/_0.7)] disabled:cursor-not-allowed disabled:opacity-55"
              >
                <PenLine className="h-5 w-5" strokeWidth={2.1} />
                {isSubmitting ? "Revising..." : "Revise"}
              </button>

              {error ? (
                <p className="font-sans text-sm text-[#5c2626]">{error}</p>
              ) : null}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
