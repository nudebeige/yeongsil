import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import TopBar from "@/components/TopBar";
import NoteScripts from "@/components/NoteScripts";
import { CALL_119_IDS, getPage, pages } from "@/lib/data";

export const dynamicParams = false;

export function generateStaticParams() {
  return pages.map(p => ({ id: p.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const p = getPage(id);
  if (!p) return {};
  return { title: `${p.id} ${p.title}`, description: `제${p.part}부 ${p.partName} · ${p.title}` };
}

export default async function NotePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const p = getPage(id);
  if (!p) notFound();
  const i = pages.indexOf(p);
  const call = CALL_119_IDS.includes(id);
  const prev = pages[i - 1], next = pages[i + 1];
  return (
    <>
    <TopBar />
    <div className={call ? "np has119" : "np"}>
      <div className="wrap">
        <div className="eyebrow">
          <Link href={`/#p${p.part}`} style={{ fontWeight: 700 }}>← 제{p.part}부 {p.partName}</Link>
        </div>
        <div dangerouslySetInnerHTML={{ __html: p.html }} />
        <nav className="pager" aria-label="앞뒤 쪽">
          {prev ? <Link href={`/${prev.id}`}>← {prev.id} {prev.title}</Link> : <span />}
          {next ? <Link href={`/${next.id}`}>{next.id} {next.title} →</Link> : <span />}
        </nav>
      </div>
      <NoteScripts id={p.id} />
    </div>
    {call && (
      <div className="call119">
        <a href="tel:119">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" aria-hidden="true">
            <path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2z" />
          </svg>
          119 전화하기
        </a>
      </div>
    )}
    </>
  );
}
