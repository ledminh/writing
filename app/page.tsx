"use client";

import { useRef, useState } from "react";
import { Sparkles } from "lucide-react";
import { useRouter } from "next/navigation";
import TextEditor, { type TextEditorHandle } from "@/app/components/TextEditor";
import { requestRevision, saveStoredRevision } from "@/app/lib/revision";

export default function Home() {
  const router = useRouter();
  const editorRef = useRef<TextEditorHandle>(null);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleRevise = async () => {
    const currentDraft = editorRef.current?.getValue().text.trim() ?? draft.trim();

    if (!currentDraft) {
      setError("Enter some text before requesting a revision.");
      return;
    }

    setError("");
    setIsSubmitting(true);

    try {
      const revision = await requestRevision(currentDraft);
      saveStoredRevision(revision, currentDraft);
      router.push("/revise");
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

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-5 sm:px-8 sm:py-8">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-[5%] top-[8%] h-56 w-56 rounded-full bg-grey-olive/48 blur-3xl sm:h-80 sm:w-80" />
        <div className="absolute bottom-[10%] right-[6%] h-64 w-64 rounded-full bg-granite/30 blur-3xl sm:h-96 sm:w-96" />
        <div className="absolute inset-x-[28%] top-[18%] h-36 rounded-full bg-khaki-beige/28 blur-3xl" />
      </div>

      <div className="relative flex h-[80svh] min-h-[560px] w-[80vw] max-w-[1280px] flex-col gap-5 sm:gap-6">
        <header className="flex flex-col items-center justify-center gap-3 py-2 text-center">
          <p className="font-sans text-[1.35rem] font-semibold uppercase tracking-[0.48em] text-ink sm:text-[1.8rem]">
            WRITING
          </p>
          <div className="h-px w-24 bg-gradient-to-r from-transparent via-khaki-beige to-transparent" />
        </header>

        <div className="flex min-h-0 flex-1 justify-center">
          <div className="flex min-h-0 w-full flex-col">
            <div className="min-h-0 flex-1">
              <TextEditor
                ref={editorRef}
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
                <Sparkles className="h-5 w-5" strokeWidth={2.1} />
                {isSubmitting ? "Revising..." : "Revise"}
              </button>

              {error ? (
                <p className="font-sans text-sm text-[#5c2626]">{error}</p>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
