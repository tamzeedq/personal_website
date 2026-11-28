import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import ImageSlot from '@/components/ImageSlot'
import CaseBody from '@/components/case/CaseBody'
import { PROJECTS, getProject, projectNum, stackStr } from '@/data/projects'

// Next 15+: route params are passed as a Promise.
type Params = { params: Promise<{ slug: string }> }

export const dynamicParams = false

export function generateStaticParams() {
  return PROJECTS.map((p) => ({ slug: p.slug }))
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params
  const found = getProject(slug)
  if (!found) return {}
  return {
    title: `${found.project.name} — Tamzeed Quazi`,
    description: found.project.description,
  }
}

/** Average uppercase Big Shoulders glyph width in em, with headroom (measured ≈0.42–0.49). */
const GLYPH_EM = 0.52
/** Width of the leading accent dot, which shares a line with the first word. */
const DOT_EM = 0.25

/**
 * Title font size that keeps the longest word on one line of its column (so it never breaks
 * mid-word) and aims to fit the whole name in about two lines, capped at the original
 * clamp(60px, 11vw, 170px) so short names look as before. `cqi` is the width of the title column, set by `@container`.
 */
function titleSize(name: string) {
  const longest = Math.max(...name.split(/\s+/).map((w) => w.length))
  const wordFit = `calc(100cqi / ${(longest * GLYPH_EM + DOT_EM).toFixed(2)})`
  const twoLines = `calc(200cqi / ${(name.length * GLYPH_EM + DOT_EM).toFixed(2)})`
  return `min(clamp(60px, 11vw, 170px), ${wordFit}, ${twoLines})`
}

export default async function CaseStudyPage({ params }: Params) {
  const { slug } = await params
  const found = getProject(slug)
  if (!found) notFound()

  const { project: cur, index } = found
  const n = PROJECTS.length
  const neighbours = [
    { label: '← prev', i: (index - 1 + n) % n },
    { label: 'next →', i: (index + 1) % n },
  ]

  return (
    <section className="px-page-x pt-[16px]">
      {/* Top bar */}
      <div className="flex items-center justify-between gap-[12px] border-b border-line pb-[14px] font-mono text-[12px] font-medium text-muted-2">
        <Link href="/#projects" className="py-[8px] text-ink hover:text-accent">
          ← all projects
        </Link>
        <span className="whitespace-nowrap">
          {projectNum(index)} / {String(n).padStart(2, '0')}
        </span>
      </div>

      {/* Title block */}
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,380px),1fr))] items-end gap-x-[60px] gap-y-[24px] py-[clamp(28px,5vw,40px)]">
        {/* @container: the title is sized against this column's width (cqi), not the viewport. */}
        <div className="@container flex flex-col gap-[16px]">
          <span className="font-mono text-[13px] font-medium text-accent">{cur.category}</span>
          <h1
            className="m-0 font-display font-black uppercase leading-[.82] wrap-anywhere text-balance"
            style={{ fontSize: titleSize(cur.name) }}
          >
            {/* Leading accent dot marks page and section titles (see ".About me" on the home page). */}
            <span aria-hidden="true" className="text-accent">
              .
            </span>
            {cur.name}
          </h1>
        </div>
        <p className="m-0 text-[clamp(18px,1.8vw,22px)] leading-[1.45] text-pretty">
          {cur.description}
        </p>
      </div>

      {/* Hero media */}
      {cur.media.hero && (
        <div className="aspect-4/3 md:aspect-16/8">
          <ImageSlot
            src={cur.media.hero}
            position={cur.media.position}
            alt={`${cur.name} screenshot`}
            label={cur.name}
            radius={14}
          />
        </div>
      )}

      <CaseBody project={cur} stack={stackStr(cur)} />

      {/* Prev / next */}
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,300px),1fr))] gap-[12px] border-t border-line pb-[60px] pt-[30px]">
        {neighbours.map(({ label, i }) => {
          const p = PROJECTS[i]
          return (
            <Link
              key={label}
              href={`/projects/${p.slug}`}
              className={`grid cursor-pointer items-center gap-[16px] rounded-[16px] bg-card p-[10px] text-ink transition-transform duration-250 hover:translate-y-[-4px] hover:text-ink motion-reduce:hover:translate-y-0 ${
                p.media.hero ? 'grid-cols-[clamp(88px,22vw,150px)_minmax(0,1fr)]' : 'min-h-[clamp(70px,16vw,100px)] px-[20px]'
              }`}
            >
              {p.media.hero && (
                <div className="pointer-events-none h-[clamp(70px,16vw,100px)]">
                  <ImageSlot src={p.media.hero} position={p.media.position} alt={p.name} label={p.short} radius={10} />
                </div>
              )}
              <div className="flex min-w-0 flex-col gap-[6px]">
                <span className="font-mono text-[12px] text-muted-2">
                  {label} · {projectNum(i)}
                </span>
                <span className="font-display text-[clamp(26px,3vw,40px)] font-bold uppercase leading-none">
                  {p.short}
                </span>
              </div>
            </Link>
          )
        })}
      </div>
    </section>
  )
}
