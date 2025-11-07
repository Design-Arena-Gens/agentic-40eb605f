"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";

type Scene = {
  id: string;
  title: string;
  summary: string;
  visualPrompt: string;
  voiceOver: string;
};

type ApiResponse = {
  videoUrl: string;
  scenes: Scene[];
  images: { sceneId: string; imageUrl: string }[];
  voiceOver: { transcript: string; sourceUrl: string };
  providerVideoUrl?: string;
  error?: string;
};

const pipelineSteps = [
  "Summarizing your story",
  "Designing inspiring visuals",
  "Sculpting motivational voice-over",
  "Composing cinematic video",
  "Saving to your personal library",
] as const;

export default function Home() {
  const [story, setStory] = useState("");
  const [language, setLanguage] = useState<"en" | "hi">("en");
  const [isLoading, setIsLoading] = useState(false);
  const [activeStep, setActiveStep] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ApiResponse | null>(null);

  useEffect(() => {
    if (!isLoading) {
      return;
    }

    setActiveStep(0);
    const interval = setInterval(() => {
      setActiveStep((previous) =>
        Math.min(previous + 1, pipelineSteps.length - 1),
      );
    }, 3500);

    return () => clearInterval(interval);
  }, [isLoading]);

  const canSubmit = useMemo(
    () => story.trim().length >= 80 && !isLoading,
    [story, isLoading],
  );

  const handleSubmit = async () => {
    setError(null);
    setIsLoading(true);
    setResult(null);

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ story, language }),
      });

      if (!response.ok) {
        const errorBody = (await response.json()) as { error?: string };
        throw new Error(errorBody.error ?? "Failed to generate video.");
      }

      const data = (await response.json()) as ApiResponse;
      setResult(data);
      setActiveStep(pipelineSteps.length);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something unexpected happened.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-dvh bg-gradient-to-br from-amber-50 via-white to-rose-50 pb-16">
      <main className="mx-auto flex max-w-5xl flex-col gap-12 px-4 pt-16 sm:px-8">
        <header className="mx-auto flex w-full max-w-3xl flex-col items-center text-center sm:items-start sm:text-left">
          <span className="rounded-full border border-amber-200 bg-amber-50 px-4 py-1 text-xs font-medium uppercase tracking-[0.3em] text-amber-700">
            Motivational Story Studio
          </span>
          <h1 className="mt-6 text-pretty text-4xl font-semibold leading-tight text-zinc-900 sm:text-5xl">
            Turn your words into cinematic motivation.
          </h1>
          <p className="mt-4 text-base text-zinc-600 sm:text-lg">
            Paste your motivational story and let the multi-agent workflow craft
            scenes, art, voice, and video in minutes.
          </p>
        </header>

        <section className="grid gap-8 rounded-3xl border border-amber-100 bg-white/90 p-6 shadow-xl shadow-amber-100/30 backdrop-blur lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:p-10">
          <div className="flex flex-col gap-6">
            <label
              htmlFor="story-input"
              className="text-sm font-medium text-amber-900"
            >
              Write your story here
            </label>
            <textarea
              id="story-input"
              value={story}
              onChange={(event) => setStory(event.target.value)}
              placeholder="Describe the journey, the struggle, the breakthrough. The AI pipeline handles the rest."
              className="min-h-[220px] w-full rounded-2xl border border-amber-200 bg-white px-4 py-3 text-base leading-relaxed text-zinc-800 shadow-sm outline-none transition focus:border-amber-400 focus:shadow-md focus:shadow-amber-100"
            />
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3 text-sm">
                <span className="font-medium text-amber-900">
                  Voice language
                </span>
                <div className="inline-flex items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-2 py-1 text-amber-700">
                  <label className="flex cursor-pointer items-center gap-1 px-2 py-1">
                    <input
                      type="radio"
                      className="accent-amber-500"
                      name="language"
                      value="en"
                      checked={language === "en"}
                      onChange={() => setLanguage("en")}
                    />
                    English
                  </label>
                  <label className="flex cursor-pointer items-center gap-1 px-2 py-1">
                    <input
                      type="radio"
                      className="accent-amber-500"
                      name="language"
                      value="hi"
                      checked={language === "hi"}
                      onChange={() => setLanguage("hi")}
                    />
                    हिन्दी
                  </label>
                </div>
              </div>
              <button
                onClick={handleSubmit}
                disabled={!canSubmit}
                className="inline-flex items-center justify-center rounded-full bg-amber-500 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-amber-200 transition hover:bg-amber-600 disabled:cursor-not-allowed disabled:bg-amber-200"
              >
                {isLoading ? "Generating..." : "Generate Video Explanation"}
              </button>
            </div>
            {error && (
              <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </p>
            )}
            <p className="hidden text-sm text-zinc-500 lg:block">
              Tip: Aim for 3–6 paragraphs that highlight the struggle, turning
              point, and victorious finish for the richest output.
            </p>
          </div>

          <div className="flex flex-col gap-6 rounded-2xl border border-amber-100 bg-white/70 p-5 shadow-inner shadow-amber-100/50">
            <span className="text-sm font-semibold uppercase tracking-[0.2em] text-amber-700">
              Pipeline status
            </span>
            <ol className="flex flex-col gap-4">
              {pipelineSteps.map((step, index) => {
                const isPipelineComplete = !!result && !isLoading;
                const isCompleted =
                  isPipelineComplete || activeStep > index || (!isLoading && index < activeStep);
                const isActive = isLoading && activeStep === index;
                return (
                  <li
                    key={step}
                    className={`rounded-xl border px-4 py-3 text-sm transition ${
                      isCompleted
                        ? "border-amber-200 bg-amber-50 text-amber-900"
                        : isActive
                        ? "border-amber-300 bg-gradient-to-r from-amber-50 to-white text-amber-700 shadow-sm shadow-amber-100"
                        : "border-zinc-200 bg-white text-zinc-500"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <div
                        className={`h-2 w-2 rounded-full ${
                          isCompleted
                            ? "bg-amber-500"
                            : isActive
                            ? "bg-amber-400 animate-pulse"
                            : "bg-zinc-300"
                        }`}
                      />
                      <span>{step}</span>
                    </div>
                  </li>
                );
              })}
            </ol>
            {isLoading && (
              <p className="text-xs text-amber-600">
                The multi-model workflow can take 30–60 seconds while we
                orchestrate summaries, imagery, voice, and video. Please keep
                this tab open.
              </p>
            )}
            {result?.providerVideoUrl && (
              <a
                className="text-xs font-medium text-amber-700 underline"
                href={result.providerVideoUrl}
                target="_blank"
                rel="noreferrer"
              >
                View raw Pika Labs render
              </a>
            )}
          </div>
        </section>

        {result && (
          <section className="grid gap-8 rounded-3xl border border-amber-100 bg-white/95 p-6 shadow-xl shadow-amber-100/40 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:p-10">
            <div className="flex flex-col gap-6">
              <h2 className="text-2xl font-semibold text-zinc-900">
                Your motivational video
              </h2>
              <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-zinc-200 bg-black shadow-lg shadow-amber-200/30">
                <video
                  controls
                  className="h-full w-full object-cover"
                  src={result.videoUrl}
                  poster={result.images?.[0]?.imageUrl}
                >
                  Your browser does not support the video tag.
                </video>
              </div>
              <div className="rounded-2xl border border-amber-100 bg-amber-50/60 px-5 py-4 text-sm text-amber-900 shadow-inner shadow-amber-100/50">
                <p className="font-semibold">Voice-over transcript</p>
                <p className="mt-2 whitespace-pre-line text-amber-800">
                  {result.voiceOver.transcript}
                </p>
                <a
                  className="mt-3 inline-flex text-xs font-medium text-amber-700 underline"
                  href={result.voiceOver.sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  Download voice-over
                </a>
              </div>
            </div>

            <div className="flex flex-col gap-5">
              <h3 className="text-xl font-semibold text-zinc-900">
                Storyboard
              </h3>
              <div className="flex flex-col gap-4">
                {result.scenes.map((scene) => {
                  const image = result.images.find(
                    (item) => item.sceneId === scene.id,
                  );
                  return (
                    <article
                      key={scene.id}
                      className="flex gap-4 rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm shadow-amber-100/60"
                    >
                      {image && (
                        <div className="relative h-24 w-32 overflow-hidden rounded-xl border border-zinc-100 bg-zinc-100">
                          <Image
                            src={image.imageUrl}
                            alt={scene.title}
                            fill
                            className="object-cover"
                            sizes="128px"
                            unoptimized
                          />
                        </div>
                      )}
                      <div className="flex flex-col gap-2 text-sm">
                        <h4 className="font-semibold text-amber-900">
                          {scene.title}
                        </h4>
                        <p className="text-xs text-zinc-600">{scene.summary}</p>
                        <p className="text-xs text-amber-700">
                          Voice-over:{" "}
                          <span className="font-medium">{scene.voiceOver}</span>
                        </p>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
