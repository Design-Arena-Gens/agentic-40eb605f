import { NextResponse } from "next/server";
import { storyRequestSchema } from "@/lib/types";
import { summarizeStory } from "@/lib/openai";
import { generateLeonardoImage } from "@/lib/leonardo";
import { synthesizeVoiceOver } from "@/lib/ttsmaker";
import { buildVideoFromScenes } from "@/lib/pika";
import { uploadFileToFirebase } from "@/lib/firebase";
import {
  buildNarrationFromScenes,
  dataUrlToBuffer,
  formatErrorMessage,
  isDataUrl,
} from "@/lib/utils";

export const maxDuration = 300;
export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const payload = storyRequestSchema.parse(body);
    const story = payload.story.trim();

    const scenes = await summarizeStory(story);

    const imageResults = [];
    for (const scene of scenes) {
      const image = await generateLeonardoImage(scene);
      imageResults.push(image);
    }

    const narrationScript = buildNarrationFromScenes(scenes);
    const voiceResult = await synthesizeVoiceOver(
      { ...payload, story },
      narrationScript,
    );

    let audioUrl = voiceResult.audioUrl;
    if (isDataUrl(audioUrl)) {
      const { buffer, mimeType } = dataUrlToBuffer(audioUrl);
      const extension = mimeType.includes("mpeg") ? "mp3" : "wav";
      audioUrl = await uploadFileToFirebase({
        buffer,
        contentType: mimeType,
        folder: "audio",
        extension,
      });
    }

    const videoResult = await buildVideoFromScenes({
      scenes,
      imageUrls: imageResults.map((image) => image.imageUrl),
      audioUrl,
    });

    const videoUrl = await uploadFileToFirebase({
      buffer: videoResult.buffer,
      contentType: videoResult.mimeType,
      folder: "videos",
      extension: videoResult.mimeType === "video/webm" ? "webm" : "mp4",
    });

    return NextResponse.json({
      videoUrl,
      scenes,
      images: imageResults,
      voiceOver: {
        transcript: voiceResult.transcript,
        sourceUrl: audioUrl,
      },
      providerVideoUrl: videoResult.remoteVideoUrl,
    });
  } catch (error) {
    console.error("Generation pipeline failed", error);
    return NextResponse.json(
      { error: formatErrorMessage(error) },
      { status: 500 },
    );
  }
}
