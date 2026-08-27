import { notFound } from "next/navigation";
import { getDb } from "@/lib/db";
import SendMessageClient from "@/components/SendMessageClient";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ username: string }>;
};

export default async function PublicSendPage({ params }: Props) {
  const { username: raw } = await params;
  const username = raw.trim().toLowerCase();
  const db = await getDb();

  const user = await db.user.findUnique({ where: { username } });
  if (!user) notFound();

  return (
    <SendMessageClient
      username={user.username}
      displayName={user.displayName}
      prompt={user.prompt}
      avatarUrl={user.avatarUrl}
      backgroundUrl={user.backgroundUrl}
      musicUrl={user.musicUrl}
      musicTitle={user.musicTitle}
      musicCoverUrl={user.musicCoverUrl}
      musicMode={user.musicMode === "clip" ? "clip" : "full"}
      musicStartSec={user.musicStartSec ?? 0}
      musicEndSec={user.musicEndSec}
      avatarPosX={user.avatarPosX ?? 50}
      avatarPosY={user.avatarPosY ?? 50}
      avatarZoom={user.avatarZoom ?? 1}
      bgPosX={user.bgPosX ?? 50}
      bgPosY={user.bgPosY ?? 50}
    />
  );
}
