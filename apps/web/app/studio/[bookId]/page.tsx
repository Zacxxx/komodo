import type { Metadata } from "next";
import { StudioShell } from "@/components/studio/studio-shell";

export const metadata: Metadata = {
  title: "Studio",
};

export default async function StudioPage({ params }: { params: Promise<{ bookId: string }> }) {
  const { bookId } = await params;
  return <StudioShell bookId={bookId} />;
}
