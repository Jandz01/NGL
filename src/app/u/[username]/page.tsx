import { notFound } from "next/navigation";
import { getDb } from "@/lib/db";
import SendMessageClient from "@/components/SendMessageClient";

type Props = {
  params: Promise<{ username: string }>;
};

export default async function PublicSendPage({ params }: Props) {
  const { username: raw } = await params;
  const username = raw.trim().toLowerCase();
  const db = await getDb();

  const user = await db.user.findUnique({
    where: { username },
    select: {
      username: true,
      displayName: true,
      prompt: true,
    },
  });

  if (!user) notFound();

  return (
    <SendMessageClient
      username={user.username}
      displayName={user.displayName}
      prompt={user.prompt}
    />
  );
}
