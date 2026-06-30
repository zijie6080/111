import { notFound } from "next/navigation";
import { getPersona, personas } from "@/lib/personas";
import ChatWindow from "@/components/ChatWindow";

export function generateStaticParams() {
  return personas.map((p) => ({ id: p.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const p = getPersona(id);
  if (!p) return { title: "未找到 · 群星会客厅" };
  return {
    title: `与${p.name}对话 · 群星会客厅`,
    description: `${p.name}（${p.era}）— ${p.tagline}`,
  };
}

export default async function ChatPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const persona = getPersona(id);
  if (!persona) notFound();
  return <ChatWindow persona={persona} />;
}
