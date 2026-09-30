import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight, Check, X, CheckCircle2, Lightbulb, Loader2, Phone as PhoneIcon,
  CalendarPlus, ExternalLink, RotateCcw, Search, Heart, Sparkles, MousePointer2,
} from 'lucide-react';

import {
  Badge, Button, Card, ChoiceChip, IconBadge, Pill, SectionHeader, SegmentedControl,
  StatChip, StepItem, TextArea, TextField,
} from '../components/ui';
import type { ButtonSize, ButtonVariant } from '../components/ui';
import ServiceCard from '../components/ServiceCard';
import PhysioCard from '../components/PhysioCard';
import TestimonialCard from '../components/TestimonialCard';
import Phone from '../components/casestudy/Phone';
import { HomeScreen, mobileFlow } from '../components/casestudy/PhoneScreens';
import ScreenFlow from '../components/casestudy/ScreenFlow';

import {
  CASE_STUDY_YEAR, images, meta, heroStats, toc, sections, overview, research, architecture,
  storyboards, findings, screens, colourGroups, typeface, typeScale, spacingScale, radii,
  elevation, buttonStates, motion as motionSpec, patterns, breakpoints, accessibility,
  takeaways, nextSteps, cta,
} from '../data/caseStudy';
import { services, testimonials, bookingSteps } from '../data/content';
import { asset, cn } from '../lib/utils';
import { contrastRatio, resolveColour, useCssVars, wcagThreshold } from '../lib/contrast';
import { phoneError } from '../lib/validation';
import { fadeUp, motionTokens } from '../lib/motion';

/* ------------------------------------------------------------------ */
/* Layout helpers                                                     */
/* ------------------------------------------------------------------ */

type SectionKey = keyof typeof sections;

function Section({
  id,
  copy,
  tone = 'paper',
  children,
  headerAside,
}: {
  id: string;
  copy: SectionKey;
  tone?: 'paper' | 'white';
  children: React.ReactNode;
  headerAside?: React.ReactNode;
}) {
  const c = sections[copy];
  const header = (
    <SectionHeader
      id={`${id}-title`}
      align="left"
      eyebrow={c.eyebrow}
      title={c.title}
      subtitle={c.subtitle}
      className={headerAside ? 'mb-0' : undefined}
    />
  );
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className={cn('scroll-mt-36 py-20', tone === 'white' && 'bg-white')}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {headerAside ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-16 items-end mb-12">
            {header}
            {headerAside}
          </div>
        ) : (
          header
        )}
        {children}
      </div>
    </section>
  );
}

function SubHeading({ title, body, className }: { title: string; body?: string; className?: string }) {
  return (
    <div className={cn('mb-6', className)}>
      <h3 className="text-xl font-extrabold text-ink-900">{title}</h3>
      {body && <p className="text-sm text-ink-500 mt-1 max-w-2xl leading-relaxed">{body}</p>}
    </div>
  );
}

function Mono({ children, className }: { children: React.ReactNode; className?: string }) {
  return <code className={cn('font-mono text-xs text-ink-600', className)}>{children}</code>;
}

/* ------------------------------------------------------------------ */
/* Sticky table of contents                                           */
/* ------------------------------------------------------------------ */

function TableOfContents() {
  const [active, setActive] = useState(toc[0].id);
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const els = toc.map((t) => document.getElementById(t.id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: '-140px 0px -55% 0px' }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const bar = barRef.current;
    const pill = bar?.querySelector<HTMLElement>(`[data-toc="${active}"]`);
    if (bar && pill) bar.scrollTo({ left: pill.offsetLeft - bar.clientWidth / 2 + pill.clientWidth / 2, behavior: 'smooth' });
  }, [active]);

  return (
    <nav aria-label="Case study sections" className="sticky top-18 z-40 bg-paper/80 backdrop-blur-md border-y border-ink-100">
      <div ref={barRef} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex gap-2 overflow-x-auto no-scrollbar py-3">
        {toc.map((t) => (
          <a
            key={t.id}
            href={`#${t.id}`}
            data-toc={t.id}
            aria-current={active === t.id ? 'true' : undefined}
            className={cn(
              'shrink-0 px-4 py-1.5 rounded-full text-sm font-bold border transition-colors',
              active === t.id
                ? 'bg-primary-700 border-primary-700 text-white'
                : 'bg-white border-ink-100 text-ink-600 hover:border-primary-300 hover:text-ink-900'
            )}
          >
            {t.label}
          </a>
        ))}
      </div>
    </nav>
  );
}

/* ------------------------------------------------------------------ */
/* 1 · Hero                                                           */
/* ------------------------------------------------------------------ */

function Hero() {
  return (
    <section id="top" aria-labelledby="case-study-title" className="relative overflow-hidden py-16 lg:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          <motion.div {...fadeUp}>
            <Pill tone="brand" dot className="mb-6">Case study · {CASE_STUDY_YEAR}</Pill>
            <h1 id="case-study-title" className="font-display text-4xl sm:text-5xl lg:text-6xl font-semibold text-ink-900 leading-[1.1] mb-4">
              {meta.product}
            </h1>
            <p className="text-xl font-bold text-primary-700 mb-5">{meta.tagline}</p>
            <p className="text-lg text-ink-500 leading-relaxed mb-8 max-w-xl">{meta.summary}</p>

            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-8">
              {meta.facts.map((f) => (
                <Card key={f.label} variant="surface" padding="sm" className="py-4">
                  <dt className="text-xs font-bold uppercase tracking-widest text-ink-400 mb-1">{f.label}</dt>
                  <dd className="text-sm font-bold text-ink-900">{f.value}</dd>
                </Card>
              ))}
            </dl>

            <div className="flex flex-col sm:flex-row gap-3">
              <Button to="/" size="lg" iconRight={ArrowRight}>Open the live app</Button>
              <Button href="#design-system" variant="secondary" size="lg">See the design system</Button>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ ...motionTokens.enter, delay: 0.15 }}
            className="relative"
          >
            <div className="relative aspect-[4/5] sm:aspect-[4/3] lg:aspect-[4/5] rounded-4xl overflow-hidden shadow-2xl shadow-ink-200/60">
              <img
                src={asset(images.hero)}
                alt="A Rewake physiotherapist guiding a patient through a shoulder mobility exercise"
                className="absolute inset-0 w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink-900/80 via-ink-900/20 to-transparent" />
              <p className="absolute left-6 bottom-6 max-w-[14rem] text-sm font-semibold text-white leading-relaxed">
                Real clinic, real patients — photography replaced stock imagery across the site.
              </p>
            </div>

            <div className="hidden sm:block absolute -bottom-6 right-3 lg:right-6 origin-bottom-right scale-[0.72] lg:scale-[0.8]">
              <Phone nav="home" label="Rewake home screen on a phone">
                <HomeScreen />
              </Phone>
            </div>

            <StatChip icon={CalendarPlus} value={heroStats[0].value} label={heroStats[0].label} className="absolute top-5 left-3 lg:-left-6" />
            <StatChip icon={Sparkles} value={heroStats[1].value} label={heroStats[1].label} className="absolute top-24 left-3 lg:-left-6 hidden sm:flex" />
          </motion.div>
        </div>
      </div>
      <div className="absolute top-0 right-0 -translate-y-1/3 translate-x-1/3 w-[32rem] h-[32rem] bg-primary-100/60 rounded-full blur-3xl pointer-events-none" />
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* 3 · Overview                                                       */
/* ------------------------------------------------------------------ */

function Overview() {
  return (
    <Section id="overview" copy="overview" tone="white">
      <p className="text-lg text-ink-600 leading-relaxed max-w-3xl mb-12">{overview.body}</p>
      <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {overview.loops.map((l) => (
          <li key={l.verb}>
            <Card variant="soft" padding="sm" className="h-full">
              <IconBadge icon={l.icon} className="mb-4" />
              <h3 className="font-extrabold text-ink-900 mb-1">{l.verb}</h3>
              <p className="text-sm text-ink-500 leading-relaxed">{l.copy}</p>
            </Card>
          </li>
        ))}
      </ul>
    </Section>
  );
}

/* ------------------------------------------------------------------ */
/* 4 · Research                                                       */
/* ------------------------------------------------------------------ */

function Research() {
  const p = research.persona;
  return (
    <Section id="research" copy="research">
      <Card variant="tint" padding="md" className="flex items-start gap-4 mb-12 max-w-4xl">
        <IconBadge icon={Search} tone="solid" size="sm" />
        <p className="text-ink-700 leading-relaxed">{research.method}</p>
      </Card>

      <SubHeading title="Four pain points in the original build" />
      <ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-16">
        {research.painPoints.map((pp, i) => (
          <li key={pp.title}>
            <Card variant={i % 2 === 0 ? 'tint' : 'surface'} padding="sm" className="h-full">
              <p className="font-display text-2xl font-semibold text-primary-700 mb-3">0{i + 1}</p>
              <h4 className="font-extrabold text-ink-900 mb-1">{pp.title}</h4>
              <p className="text-sm text-ink-500 leading-relaxed">{pp.body}</p>
            </Card>
          </li>
        ))}
      </ul>

      <SubHeading title="The person on the other side of the phone" />
      <Card padding="lg" className="mb-16">
        <div className="grid grid-cols-1 lg:grid-cols-[16rem_1fr] gap-8 lg:gap-12">
          <div>
            <span className="h-20 w-20 rounded-full bg-primary-700 text-white flex items-center justify-center font-display text-2xl font-semibold mb-4" aria-hidden="true">
              {p.initials}
            </span>
            <h4 className="text-xl font-extrabold text-ink-900">{p.name}</h4>
            <p className="text-sm text-ink-500">{p.age} · {p.occupation}</p>
            <p className="text-sm text-ink-500 mb-4">{p.location}</p>
            <p className="text-xs text-ink-400 leading-relaxed">{p.label}</p>
          </div>
          <div>
            <blockquote className="font-display text-xl md:text-2xl italic text-ink-800 leading-snug mb-8 border-l-4 border-primary-500 pl-5">
              “{p.quote}”
            </blockquote>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-success-700 mb-3">Goals</p>
                <ul className="space-y-3">
                  {p.goals.map((g) => (
                    <li key={g} className="flex items-start gap-3 text-sm text-ink-700">
                      <IconBadge icon={Check} tone="success" size="sm" round className="h-6 w-6" iconClassName="h-3.5 w-3.5" />
                      <span className="pt-0.5">{g}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-danger-700 mb-3">Frustrations</p>
                <ul className="space-y-3">
                  {p.frustrations.map((f) => (
                    <li key={f} className="flex items-start gap-3 text-sm text-ink-700">
                      <IconBadge icon={X} tone="danger" size="sm" round className="h-6 w-6" iconClassName="h-3.5 w-3.5" />
                      <span className="pt-0.5">{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </Card>

      <SubHeading title="Shameera’s journey, stage by stage" body="Emotions are hypotheses from the proto-persona; opportunities are what the redesign did about each one." />
      <Card padding="none" className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[44rem] text-left text-sm">
            <thead className="bg-ink-50 border-b border-ink-100">
              <tr>
                {['Stage', 'Action', 'Emotion', 'Opportunity'].map((h) => (
                  <th key={h} scope="col" className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-ink-500">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-100">
              {research.journey.map((row) => (
                <tr key={row.stage} className="align-top">
                  <th scope="row" className="px-6 py-5 font-extrabold text-ink-900 whitespace-nowrap">{row.stage}</th>
                  <td className="px-6 py-5 text-ink-600 leading-relaxed">{row.action}</td>
                  <td className="px-6 py-5"><Pill tone={row.tone}>{row.emotion}</Pill></td>
                  <td className="px-6 py-5 text-ink-700 leading-relaxed">{row.opportunity}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </Section>
  );
}

/* ------------------------------------------------------------------ */
/* 5 · Information architecture                                       */
/* ------------------------------------------------------------------ */

const branchStyles = {
  primary: 'bg-primary-700 text-white shadow-lg shadow-primary-300/60 ring-4 ring-primary-100',
  support: 'bg-primary-900 text-white',
  staff: 'bg-ink-900 text-white',
};

function Architecture() {
  return (
    <Section
      id="architecture"
      copy="architecture"
      tone="white"
      headerAside={<p className="text-ink-500 leading-relaxed">{architecture.intro}</p>}
    >
      <Card variant="soft" padding="lg" className="overflow-hidden">
        <div className="flex flex-col items-start lg:items-center">
          <span className="rounded-full bg-white border-2 border-ink-900 px-5 py-2 text-sm font-extrabold text-ink-900">
            {architecture.root}
          </span>
          <span className="w-0.5 h-8 bg-ink-200 ml-6 lg:ml-0" aria-hidden="true" />
        </div>

        <div className="relative pl-6 lg:pl-0">
          <span className="lg:hidden absolute left-6 top-0 bottom-6 w-0.5 bg-ink-200" aria-hidden="true" />
          <span className="hidden lg:block absolute top-0 left-[8.333%] right-[8.333%] h-0.5 bg-ink-200" aria-hidden="true" />
          <ul className="grid grid-cols-1 lg:grid-cols-6 gap-5 lg:gap-4">
            {architecture.branches.map((b) => (
              <li key={b.label} className="relative flex flex-row lg:flex-col items-start lg:items-center gap-4 lg:gap-0 pl-6 lg:pl-0">
                <span className="lg:hidden absolute left-0 top-4 w-5 h-0.5 bg-ink-200" aria-hidden="true" />
                <span className="hidden lg:block w-0.5 h-6 bg-ink-200" aria-hidden="true" />
                <span className={cn('shrink-0 rounded-full px-4 py-2 text-sm font-extrabold', branchStyles[b.kind])}>
                  {b.label}
                  {b.kind === 'primary' && <span className="sr-only"> (primary action)</span>}
                </span>
                <ul className="flex flex-wrap lg:flex-col lg:items-center gap-2 lg:mt-4">
                  {b.children.map((c) => (
                    <li key={c} className="rounded-full bg-white border border-ink-200 px-3 py-1 text-xs font-semibold text-ink-700 whitespace-nowrap">
                      {c}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-10 flex flex-wrap gap-x-6 gap-y-2 text-xs font-semibold text-ink-500">
          <span className="flex items-center gap-2"><span className={cn('h-3 w-3 rounded-full', branchStyles.primary)} />Primary action</span>
          <span className="flex items-center gap-2"><span className="h-3 w-3 rounded-full bg-primary-900" />Supporting section</span>
          <span className="flex items-center gap-2"><span className="h-3 w-3 rounded-full bg-ink-900" />Staff only</span>
        </div>
      </Card>

      <Card variant="tint" padding="sm" className="mt-6 flex items-start gap-4">
        <IconBadge icon={Lightbulb} tone="solid" size="sm" />
        <p className="text-ink-800 font-semibold leading-relaxed pt-1.5">{architecture.insight}</p>
      </Card>
    </Section>
  );
}

/* ------------------------------------------------------------------ */
/* 6 · Storyboards                                                    */
/* ------------------------------------------------------------------ */

function Storyboards() {
  return (
    <Section id="storyboards" copy="storyboards">
      <div className="space-y-16">
        {storyboards.map((sb) => (
          <article key={sb.id} className="grid grid-cols-1 lg:grid-cols-[3fr_2fr] gap-8 lg:gap-12 items-center">
            <Card padding="none" className="overflow-hidden shadow-sm">
              <img src={asset(sb.image)} alt={sb.alt} className="w-full h-auto" loading="lazy" />
            </Card>
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-primary-700 mb-2">Storyboard</p>
              <h3 className="font-display text-3xl font-semibold text-ink-900 mb-6">{sb.title}</h3>
              <ol className="space-y-4">
                {sb.frames.map((f, i) => (
                  <li key={f} className="flex items-start gap-3">
                    <span className="h-7 w-7 rounded-full bg-primary-50 border border-primary-100 text-primary-800 text-xs font-bold flex items-center justify-center shrink-0">
                      {i + 1}
                    </span>
                    <span className="text-sm text-ink-600 leading-relaxed pt-1">{f}</span>
                  </li>
                ))}
              </ol>
            </div>
          </article>
        ))}
      </div>
    </Section>
  );
}

/* ------------------------------------------------------------------ */
/* 7 · Usability findings                                             */
/* ------------------------------------------------------------------ */

function Findings() {
  return (
    <Section id="findings" copy="findings" tone="white">
      <ol className="space-y-4">
        {findings.map((f, i) => (
          <li key={i}>
            <Card padding="md" className="grid grid-cols-1 md:grid-cols-[auto_1fr_1fr] gap-5 md:gap-8">
              <span className="h-11 w-11 rounded-xl bg-ink-900 text-white font-display text-lg font-semibold flex items-center justify-center" aria-hidden="true">
                {i + 1}
              </span>
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-ink-400 mb-2">Finding</p>
                <p className="text-ink-700 leading-relaxed">{f.finding}</p>
              </div>
              <div className="bg-primary-50 border border-primary-100 rounded-xl p-4">
                <p className="text-xs font-bold uppercase tracking-widest text-primary-700 mb-2">Design response</p>
                <p className="text-ink-900 font-semibold leading-relaxed">{f.response}</p>
              </div>
            </Card>
          </li>
        ))}
      </ol>
    </Section>
  );
}

/* ------------------------------------------------------------------ */
/* 8 · Screens                                                        */
/* ------------------------------------------------------------------ */

function BrowserFrame() {
  return (
    <figure>
      <div
        className="rounded-2xl border border-ink-100 bg-white shadow-2xl shadow-ink-200/60 overflow-hidden"
        style={{
          maskImage: 'linear-gradient(to bottom, black 65%, transparent)',
          WebkitMaskImage: 'linear-gradient(to bottom, black 65%, transparent)',
        }}
      >
        <div className="flex items-center gap-3 px-4 py-3 bg-ink-50 border-b border-ink-100" aria-hidden="true">
          <span className="flex gap-1.5">
            <span className="h-3 w-3 rounded-full bg-danger-600" />
            <span className="h-3 w-3 rounded-full bg-warning-400" />
            <span className="h-3 w-3 rounded-full bg-success-700" />
          </span>
          <span className="flex-1 max-w-md mx-auto rounded-full bg-white border border-ink-100 px-4 py-1 text-xs text-ink-500 text-center truncate">
            {screens.desktopUrl}
          </span>
        </div>
        <div className="max-h-[38rem] overflow-hidden">
          <img
            src={asset(images.desktopCapture)}
            alt="The Rewake home page at desktop width: hero with booking button, clinic photo and service cards."
            className="w-full h-auto"
            loading="lazy"
          />
        </div>
      </div>
      <figcaption className="-mt-10 relative flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <p className="text-sm text-ink-500">{screens.desktopCaption}</p>
        <Button to="/" variant="secondary" size="sm" iconRight={ExternalLink}>Open live</Button>
      </figcaption>
    </figure>
  );
}

function Screens() {
  const samplePhysio = {
    name: 'Dr. Emily Davis',
    specialization: 'Pediatric Physiotherapy',
    working_days: ['Tuesday', 'Thursday', 'Saturday'],
    working_hours: { start: '09:00', end: '15:00' },
  };
  return (
    <Section id="screens" copy="screens">
      <SubHeading title="Desktop" />
      <BrowserFrame />

      <SubHeading title="Mobile journey" body={screens.mobileIntro} className="mt-20 mb-12" />
      <ScreenFlow items={mobileFlow} />

      <SubHeading title="Component specimens" body={screens.specimensIntro} className="mt-24" />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
        {[
          { path: 'components/ServiceCard.tsx', node: <ServiceCard service={services[1]} /> },
          { path: 'components/PhysioCard.tsx', node: <PhysioCard physio={samplePhysio} /> },
          { path: 'components/TestimonialCard.tsx', node: <TestimonialCard testimonial={testimonials[1]} /> },
        ].map((s) => (
          <figure key={s.path}>
            {s.node}
            <figcaption className="mt-3"><Mono>src/{s.path}</Mono></figcaption>
          </figure>
        ))}
      </div>
      <p className="mt-4 text-xs text-ink-400">The testimonial specimen uses sample copy; production reviews are pending verification from the clinic’s Google profile.</p>
    </Section>
  );
}

/* ------------------------------------------------------------------ */
/* 9 · Design system                                                  */
/* ------------------------------------------------------------------ */

const allColourTokens = colourGroups.flatMap((g) => g.swatches.map((s) => s.token));

function ColourPalette() {
  const live = useCssVars(allColourTokens);
  return (
    <div>
      <SubHeading title="Colour" body="One brand hue, one neutral ramp, three status hues. Hex values below are read from the running stylesheet." />
      <div className="space-y-10">
        {colourGroups.map((g) => (
          <div key={g.name}>
            <div className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-3 mb-4">
              <h4 className="font-extrabold text-ink-900">{g.name}</h4>
              <p className="text-sm text-ink-500">{g.note}</p>
            </div>
            <ul className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7 gap-3">
              {g.swatches.map((s) => {
                const value = (live[s.token] || s.hex).toLowerCase();
                const drift = live[s.token] && live[s.token].toLowerCase() !== s.hex;
                return (
                  <li key={s.token}>
                    <Card padding="none" className="overflow-hidden h-full">
                      <div className="h-20 border-b border-ink-100" style={{ background: `var(${s.token})` }} />
                      <div className="p-3">
                        <p className="text-sm font-extrabold text-ink-900 uppercase">{value}</p>
                        <Mono className="block truncate">{s.token}</Mono>
                        <p className="text-xs text-ink-400 mt-1 leading-snug">{s.usage}</p>
                        {drift && <Badge variant="warning" size="sm" className="mt-2">Data file drift</Badge>}
                      </div>
                    </Card>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-10">
        <div className="relative h-64 rounded-2xl overflow-hidden">
          <img src={asset(images.hero)} alt="" className="absolute inset-0 w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-ink-900/80 via-ink-900/20 to-transparent" />
          <div className="absolute bottom-5 left-5 right-5 text-white">
            <p className="font-extrabold">Hero gradient</p>
            <Mono className="text-ink-100">from-ink-900/80 · via-ink-900/20 · to-transparent</Mono>
          </div>
        </div>
        <div className="relative h-64 rounded-2xl overflow-hidden">
          <img src={asset(images.cta)} alt="" className="absolute inset-0 w-full h-full object-cover" />
          <div className="absolute inset-0 bg-ink-900/30" />
          <div className="absolute inset-5 flex items-end">
            <div className="w-full rounded-2xl bg-white/15 backdrop-blur-md border border-white/30 p-5 text-white">
              <p className="font-extrabold">Frosted glass</p>
              <Mono className="text-ink-50">bg-white/15 · backdrop-blur-md · border-white/30</Mono>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Typography() {
  return (
    <div>
      <SubHeading title="Typography" body="Two families, four weights, eight roles. Every sample below renders with the exact classes the product uses." />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        {[typeface.display, typeface.sans].map((t, i) => (
          <Card key={t.family} padding="lg">
            <p className={cn('text-8xl leading-none text-ink-900 mb-6', i === 0 ? 'font-display font-semibold' : 'font-sans font-extrabold')} aria-hidden="true">Aa</p>
            <p className="text-lg font-extrabold text-ink-900">{t.family}</p>
            <Mono>{t.token}</Mono>
            <p className="text-sm text-ink-500 mt-2 leading-relaxed">{t.note}</p>
          </Card>
        ))}
      </div>
      <ul className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {typeface.weights.map((w) => (
          <li key={w.weight}>
            <Card variant="soft" padding="sm">
              <p className="text-3xl text-ink-900 mb-2" style={{ fontWeight: w.weight }} aria-hidden="true">Ag</p>
              <p className="text-sm font-extrabold text-ink-900">{w.name} · {w.weight}</p>
              <p className="text-xs text-ink-400">{w.usage}</p>
            </Card>
          </li>
        ))}
      </ul>
      <Card padding="none" className="overflow-hidden">
        <div className="hidden md:grid grid-cols-[9rem_15rem_1fr] gap-6 px-6 py-3 bg-ink-50 border-b border-ink-100 text-xs font-bold uppercase tracking-wider text-ink-500">
          <span>Role</span><span>Size · weight · line · tracking</span><span>Sample</span>
        </div>
        <ul className="divide-y divide-ink-100">
          {typeScale.map((t) => (
            <li key={t.role} className="grid grid-cols-1 md:grid-cols-[9rem_15rem_1fr] gap-2 md:gap-6 px-6 py-5 items-center">
              <div>
                <p className="font-extrabold text-ink-900 text-sm">{t.role}</p>
                <Mono>{t.token}</Mono>
              </div>
              <p className="text-xs text-ink-500 leading-relaxed">
                {t.size} · {t.weight} · {t.lineHeight} · {t.tracking}
              </p>
              <p className={cn('text-ink-900 min-w-0 break-words', t.className)}>{t.sample}</p>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}

function Spacing() {
  const live = useCssVars(['--spacing']);
  return (
    <div>
      <SubHeading title="Spacing" body={`Every gap is a multiple of --spacing (${live['--spacing'] || '0.25rem'}). Nine steps cover the whole product.`} />
      <Card padding="md">
        <ul className="space-y-3">
          {spacingScale.map((s) => (
            <li key={s.step} className="grid grid-cols-[4.5rem_1fr] sm:grid-cols-[6rem_1fr_14rem] gap-3 items-center">
              <p className="text-sm font-extrabold text-ink-900">{s.step} <span className="font-normal text-ink-400">· {s.px}px</span></p>
              <span className="h-4 rounded-full bg-primary-600" style={{ width: `calc(var(--spacing) * ${s.step})` }} />
              <p className="col-span-2 sm:col-span-1 text-xs text-ink-500">{s.usage}</p>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}

function RadiusAndElevation() {
  return (
    <div className="grid grid-cols-1 gap-16">
      <div>
        <SubHeading title="Border radius" body="Three radii plus pill. Anything else was folded into these during the redesign." />
        <ul className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {radii.map((r) => (
            <li key={r.token}>
              <Card padding="sm" className="h-full">
                <div className={cn('h-20 bg-primary-50 border-2 border-primary-600 mb-4', r.className)} />
                <p className="text-sm font-extrabold text-ink-900">{r.value}</p>
                <Mono>{r.token}</Mono>
                <p className="text-xs text-ink-400 mt-1">{r.usage}</p>
              </Card>
            </li>
          ))}
        </ul>
      </div>
      <div>
        <SubHeading title="Elevation" body={elevation.philosophy} />
        <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
          {elevation.levels.map((e) => (
            <li key={e.level}>
              <div className={cn('h-28 rounded-2xl bg-white flex items-center justify-center mb-4', e.className)}>
                <span className="font-display text-3xl font-semibold text-ink-900">{e.level}</span>
              </div>
              <p className="text-sm font-extrabold text-ink-900">{e.name}</p>
              <Mono>{e.token}</Mono>
              <p className="text-xs text-ink-400 mt-1">{e.usage}</p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function Buttons() {
  const variants: ButtonVariant[] = ['primary', 'secondary', 'dark', 'ghost', 'inverse'];
  const sizes: ButtonSize[] = ['sm', 'md', 'lg'];
  return (
    <div>
      <SubHeading title="Buttons" body="Six variants, three sizes, plus disabled and loading states — all the production Button component." />
      <Card padding="none" className="overflow-hidden mb-6">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[46rem] text-left">
            <thead className="bg-ink-50 border-b border-ink-100">
              <tr>
                {['Variant', 'Small', 'Medium', 'Large', 'Disabled', 'Loading'].map((h) => (
                  <th key={h} scope="col" className="px-5 py-3 text-xs font-bold uppercase tracking-wider text-ink-500">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-100">
              {variants.map((v) => (
                <tr key={v} className={cn(v === 'inverse' && 'bg-primary-700')}>
                  <th scope="row" className={cn('px-5 py-4 text-sm font-mono font-normal', v === 'inverse' ? 'text-white' : 'text-ink-600')}>{v}</th>
                  {sizes.map((s) => (
                    <td key={s} className="px-5 py-4">
                      <Button variant={v} size={s} iconRight={s === 'lg' ? ArrowRight : undefined}>Book now</Button>
                    </td>
                  ))}
                  <td className="px-5 py-4"><Button variant={v} disabled>Book now</Button></td>
                  <td className="px-5 py-4"><Button variant={v} loading>Saving</Button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-[2fr_3fr] gap-6">
        <div className="relative min-h-56 rounded-2xl overflow-hidden flex items-end p-6">
          <img src={asset(images.cta)} alt="" className="absolute inset-0 w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-primary-900/90 to-primary-900/30" />
          <div className="relative">
            <p className="text-white font-extrabold mb-1">Frosted variant</p>
            <p className="text-primary-50 text-sm mb-4">Secondary action on photography or brand colour.</p>
            <Button variant="frosted" icon={PhoneIcon}>+91 90746 34870</Button>
          </div>
        </div>
        <ul className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {buttonStates.map((s) => (
            <li key={s.name}>
              <Card variant="soft" padding="sm" className="h-full">
                <p className="font-extrabold text-ink-900 mb-1">{s.name}</p>
                <p className="text-sm text-ink-500 leading-relaxed">{s.body}</p>
              </Card>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function Cards() {
  const variants = [
    { v: 'surface', body: 'White with a hairline border — the default for content.' },
    { v: 'soft', body: 'Paper background — cards that sit on white sections.' },
    { v: 'tint', body: 'Brand tint — summaries, insights, selected context.' },
    { v: 'interactive', body: 'Lifts 4px with a tinted shadow on hover. Try it.' },
  ] as const;
  return (
    <div>
      <SubHeading title="Cards" body="Four variants of one component; radius and padding never change between them." />
      <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {variants.map((c) => (
          <li key={c.v}>
            <Card variant={c.v} className={cn('h-full', c.v === 'interactive' && 'cursor-pointer')}>
              {c.v === 'interactive' && <MousePointer2 className="h-5 w-5 text-primary-700 mb-3" aria-hidden="true" />}
              <p className="font-extrabold text-ink-900 mb-1 capitalize">{c.v}</p>
              <p className="text-sm text-ink-500 leading-relaxed">{c.body}</p>
            </Card>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Inputs() {
  const [days, setDays] = useState(['Tuesday', 'Thursday', 'Saturday']);
  const [schedule, setSchedule] = useState<'daily' | 'weekly'>('weekly');
  const week = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  return (
    <div>
      <SubHeading title="Inputs" body="The same TextField, TextArea, ChoiceChip and SegmentedControl used in booking, contact and admin." />
      <Card padding="lg">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <TextField id="ds-name" label="Full Name" placeholder="Your full name" />
          <TextField id="ds-phone" label="Phone Number" icon={PhoneIcon} placeholder="+91 98765 43210" hint="We'll send your confirmation on WhatsApp." />
          <TextField id="ds-phone-error" label="Phone Number (error)" icon={PhoneIcon} defaultValue="98765" error={phoneError('98765')} />
          <TextArea id="ds-notes" label="Additional Notes" optional placeholder="Any specific details you'd like to share..." />
          <div>
            <p className="block text-sm font-bold text-ink-700 mb-2">Choice chips</p>
            <div className="flex flex-wrap gap-2">
              {week.map((d) => (
                <ChoiceChip
                  key={d}
                  selected={days.includes(d)}
                  onClick={() => setDays((prev) => (prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d]))}
                  aria-label={d}
                >
                  {d.slice(0, 3)}
                </ChoiceChip>
              ))}
            </div>
          </div>
          <div>
            <p className="block text-sm font-bold text-ink-700 mb-2">Segmented control</p>
            <SegmentedControl<'daily' | 'weekly'>
              label="Schedule basis"
              options={[{ value: 'daily', label: 'Daily' }, { value: 'weekly', label: 'Weekly' }]}
              value={schedule}
              onChange={setSchedule}
            />
          </div>
        </div>
      </Card>
    </div>
  );
}

function BadgesPillsIcons() {
  return (
    <div>
      <SubHeading title="Badges, pills and icons" body="Badges label things; pills report status; icons come from one library at four sizes." />
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card padding="md">
          <p className="font-extrabold text-ink-900 mb-4">Badge</p>
          <div className="flex flex-wrap gap-2 mb-4">
            <Badge variant="solid">Solid</Badge>
            <Badge variant="soft">Soft</Badge>
            <Badge variant="outline">Outline</Badge>
            <Badge variant="dark">Dark</Badge>
            <Badge variant="warning" icon={Heart}>Warning</Badge>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge size="sm">Small</Badge>
            <Badge size="md">Medium</Badge>
          </div>
        </Card>
        <Card padding="md">
          <p className="font-extrabold text-ink-900 mb-4">Status pill</p>
          <div className="flex flex-wrap gap-2">
            <Pill tone="brand">Confirmed</Pill>
            <Pill tone="success">Completed</Pill>
            <Pill tone="danger">Cancelled</Pill>
            <Pill tone="success" dot>Active</Pill>
            <Pill tone="neutral" dot>Inactive</Pill>
            <Pill tone="brand" dot pulse caps={false}>Now accepting new patients</Pill>
          </div>
        </Card>
        <Card padding="md">
          <p className="font-extrabold text-ink-900 mb-4">Icons · lucide-react</p>
          <ul className="flex items-end gap-5 mb-5">
            {[
              { cls: 'h-4 w-4', px: 16 },
              { cls: 'h-5 w-5', px: 20 },
              { cls: 'h-6 w-6', px: 24 },
              { cls: 'h-8 w-8', px: 32 },
            ].map((s) => (
              <li key={s.px} className="flex flex-col items-center gap-1">
                <CalendarPlus className={cn(s.cls, 'text-primary-700')} aria-hidden="true" />
                <span className="text-xs text-ink-400">{s.px}</span>
              </li>
            ))}
          </ul>
          <div className="flex items-center gap-3">
            <IconBadge icon={CalendarPlus} size="sm" />
            <IconBadge icon={CalendarPlus} size="md" tone="solid" />
            <IconBadge icon={CalendarPlus} size="lg" tone="dark" />
          </div>
        </Card>
      </div>
    </div>
  );
}

function MotionTokens() {
  const [replay, setReplay] = useState(0);
  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
        <SubHeading title="Motion" body="Four tokens. With prefers-reduced-motion set, every one of them collapses to an instant change." className="mb-0" />
        <Button variant="secondary" size="sm" icon={RotateCcw} onClick={() => setReplay((n) => n + 1)}>Replay demos</Button>
      </div>
      <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {motionSpec.map((m) => (
          <li key={m.token}>
            <Card padding="sm" className="h-full flex flex-col">
              <div className="h-24 rounded-xl bg-paper border border-ink-100 flex items-center justify-center mb-4 overflow-hidden">
                {m.demo === 'hover' && (
                  <span className="rounded-full border border-ink-200 bg-white px-4 py-2 text-sm font-bold text-ink-800 transition-colors hover:bg-primary-700 hover:border-primary-700 hover:text-white cursor-pointer">
                    Hover me
                  </span>
                )}
                {m.demo === 'enter' && (
                  <motion.span key={`enter-${replay}`} {...fadeUp} className="rounded-xl bg-primary-700 text-white px-4 py-2 text-sm font-bold">
                    Fade up
                  </motion.span>
                )}
                {m.demo === 'stagger' && (
                  <span className="flex gap-2">
                    {[0, 1, 2, 3].map((i) => (
                      <motion.span
                        key={`stagger-${replay}-${i}`}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ ...motionTokens.enter, delay: i * motionTokens.stagger }}
                        className="h-8 w-8 rounded-xl bg-primary-600"
                      />
                    ))}
                  </span>
                )}
                {m.demo === 'spin' && <Loader2 className="h-8 w-8 text-primary-600 animate-spin" aria-hidden="true" />}
              </div>
              <Mono className="text-ink-900 font-bold">{m.token}</Mono>
              <p className="text-xs text-ink-500 mt-1">{m.value}</p>
              <p className="text-sm text-ink-600 mt-2 leading-relaxed">{m.usage}</p>
              <p className="text-xs text-ink-400 mt-auto pt-2">Source: {m.source}</p>
            </Card>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Patterns() {
  return (
    <div>
      <SubHeading title="Design patterns" body="Six layouts recur across every page; new screens are assembled from these, not invented." />
      <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {patterns.map((p) => (
          <li key={p.name}>
            <Card variant="soft" padding="sm" className="h-full flex items-start gap-4">
              <IconBadge icon={p.icon} tone="outline" />
              <div>
                <p className="font-extrabold text-ink-900 mb-1">{p.name}</p>
                <p className="text-sm text-ink-500 leading-relaxed">{p.body}</p>
              </div>
            </Card>
          </li>
        ))}
      </ul>
    </div>
  );
}

function LayoutBreakpoints() {
  return (
    <div>
      <SubHeading title="Layout and breakpoints" body="Tailwind's default breakpoints, mobile-first. The booking flow is designed at base width and only ever gains columns." />
      <div className="grid grid-cols-1 lg:grid-cols-[3fr_2fr] gap-6">
        <Card padding="none" className="overflow-hidden">
          <table className="w-full text-left text-sm">
            <thead className="bg-ink-50 border-b border-ink-100">
              <tr>
                {['Name', 'Min width', 'What changes'].map((h) => (
                  <th key={h} scope="col" className="px-5 py-3 text-xs font-bold uppercase tracking-wider text-ink-500">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-100">
              {breakpoints.map((b) => (
                <tr key={b.name} className="align-top">
                  <th scope="row" className="px-5 py-4 font-mono font-normal text-ink-900">{b.name}</th>
                  <td className="px-5 py-4 text-ink-600 whitespace-nowrap">{b.min}</td>
                  <td className="px-5 py-4 text-ink-600 leading-relaxed">{b.behaviour}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
        <Card variant="soft" padding="md">
          <p className="font-extrabold text-ink-900 mb-1">Process step · StepItem</p>
          <p className="text-sm text-ink-500 mb-5">Card variant on the home page; inline variant wherever space is tight.</p>
          <StepItem num={bookingSteps[0].num} title={bookingSteps[0].title} desc={bookingSteps[0].desc} className="mb-5" />
          <div className="space-y-4">
            {bookingSteps.slice(1).map((s) => (
              <StepItem key={s.num} variant="inline" num={s.num} title={s.title} desc={s.desc} />
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

function DesignSystem() {
  return (
    <Section id="design-system" copy="designSystem" tone="white">
      <div className="space-y-20">
        <ColourPalette />
        <Typography />
        <Spacing />
        <RadiusAndElevation />
        <Buttons />
        <Cards />
        <Inputs />
        <BadgesPillsIcons />
        <MotionTokens />
        <Patterns />
        <LayoutBreakpoints />
      </div>
    </Section>
  );
}

/* ------------------------------------------------------------------ */
/* 10 · Accessibility                                                 */
/* ------------------------------------------------------------------ */

function Accessibility() {
  const rows = useMemo(() => accessibility.pairs, []);
  const [resolved, setResolved] = useState<{ fg: string; bg: string; ratio: number }[]>([]);

  useEffect(() => {
    setResolved(
      rows.map((r) => {
        const fg = resolveColour(r.fg);
        const bg = resolveColour(r.bg);
        return { fg, bg, ratio: contrastRatio(fg, bg) };
      })
    );
  }, [rows]);

  const levelLabel = { normal: 'Normal text · 4.5:1', large: 'Large text only · 3:1', ui: 'UI component · 3:1' };

  return (
    <Section id="accessibility" copy="accessibility">
      <div className="grid grid-cols-1 lg:grid-cols-[2fr_3fr] gap-6 items-start">
        <Card padding="lg">
          <IconBadge icon={accessibility.icon} size="lg" tone="solid" className="mb-6" />
          <h3 className="text-xl font-extrabold text-ink-900 mb-5">Four commitments the build enforces</h3>
          <ul className="space-y-4 mb-6">
            {accessibility.commitments.map((c) => (
              <li key={c.text} className="flex items-start gap-3">
                <IconBadge icon={c.icon} size="sm" />
                <p className="text-sm text-ink-700 leading-relaxed pt-1.5">{c.text}</p>
              </li>
            ))}
          </ul>
          <p className="text-xs text-ink-400 leading-relaxed border-t border-ink-100 pt-4">{accessibility.footnote}</p>
        </Card>

        <Card padding="none" className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[36rem] text-left text-sm">
              <caption className="sr-only">Contrast ratios computed from live token values</caption>
              <thead className="bg-ink-50 border-b border-ink-100">
                <tr>
                  {['Pair', 'Sample', 'Ratio', 'Result'].map((h) => (
                    <th key={h} scope="col" className="px-5 py-3 text-xs font-bold uppercase tracking-wider text-ink-500">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-ink-100">
                {rows.map((r, i) => {
                  const res = resolved[i];
                  const threshold = wcagThreshold[r.level];
                  const pass = res ? res.ratio >= threshold : undefined;
                  return (
                    <tr key={r.name}>
                      <th scope="row" className="px-5 py-4 font-normal">
                        <p className="font-bold text-ink-900">{r.name}</p>
                        <p className="text-xs text-ink-400">{levelLabel[r.level]}</p>
                      </th>
                      <td className="px-5 py-4">
                        {r.level === 'ui' ? (
                          <span className="inline-block rounded-full bg-white border border-ink-100 px-3 py-1 text-xs font-bold text-ink-800 outline-2 outline-offset-2" style={{ outlineStyle: 'solid', outlineColor: res?.fg }}>
                            {r.sample}
                          </span>
                        ) : (
                          <span
                            className={cn('inline-block rounded-full px-3 py-1 font-bold', r.level === 'large' ? 'font-display text-2xl' : 'text-xs')}
                            style={{ color: res?.fg, background: res?.bg, boxShadow: res?.bg === '#ffffff' ? 'inset 0 0 0 1px var(--color-ink-100)' : undefined }}
                          >
                            {r.sample}
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-4 font-extrabold text-ink-900 tabular-nums whitespace-nowrap">
                        {res ? `${res.ratio.toFixed(2)}:1` : '—'}
                      </td>
                      <td className="px-5 py-4">
                        {pass === undefined ? null : pass ? (
                          <Pill tone="success">Pass</Pill>
                        ) : (
                          <Pill tone="danger">Fail</Pill>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="px-5 py-4 text-xs text-ink-400 border-t border-ink-100">
            “Stats on dark” is only used for 36px+ display numerals, so it is held to the large-text threshold — it clears normal text too. Brand cyan primary-500 (2.8:1 on white) is excluded because it is never used for text.
          </p>
        </Card>
      </div>
    </Section>
  );
}

/* ------------------------------------------------------------------ */
/* 11 · Takeaways, next steps, CTA                                    */
/* ------------------------------------------------------------------ */

function Takeaways() {
  return (
    <Section id="takeaways" copy="takeaways" tone="white">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
        <Card variant="soft" padding="lg">
          <h3 className="text-xl font-extrabold text-ink-900 mb-5">Takeaways</h3>
          <ul className="space-y-4">
            {takeaways.map((t) => (
              <li key={t} className="flex items-start gap-3">
                <CheckCircle2 className="h-5 w-5 text-success-700 shrink-0 mt-0.5" aria-hidden="true" />
                <p className="text-ink-700 leading-relaxed">{t}</p>
              </li>
            ))}
          </ul>
        </Card>
        <Card padding="lg">
          <h3 className="text-xl font-extrabold text-ink-900 mb-5">Next steps</h3>
          <ol className="space-y-4">
            {nextSteps.map((s, i) => (
              <li key={s} className="flex items-start gap-3">
                <span className="h-7 w-7 rounded-full bg-primary-700 text-white text-xs font-bold flex items-center justify-center shrink-0">{i + 1}</span>
                <p className="text-ink-700 leading-relaxed pt-0.5">{s}</p>
              </li>
            ))}
          </ol>
        </Card>
      </div>

      <div className="relative overflow-hidden rounded-4xl bg-primary-800 px-6 py-14 sm:px-12 md:py-20 text-center">
        <img src={asset(images.cta)} alt="" className="absolute inset-0 w-full h-full object-cover grayscale opacity-20 mix-blend-luminosity" />
        <div className="absolute inset-0 bg-gradient-to-t from-primary-900/70 to-transparent" />
        <div className="relative">
          <h2 className="font-display text-3xl md:text-4xl font-semibold text-white mb-4">{cta.title}</h2>
          <p className="text-primary-50 mb-8 max-w-lg mx-auto">{cta.body}</p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button to="/" variant="inverse" size="lg">{cta.primary}</Button>
            <Button to="/book" variant="frosted" size="lg" iconRight={ArrowRight}>{cta.secondary}</Button>
          </div>
        </div>
      </div>
    </Section>
  );
}

/* ------------------------------------------------------------------ */
/* Page                                                               */
/* ------------------------------------------------------------------ */

export default function CaseStudy() {
  useEffect(() => {
    const previous = document.title;
    document.title = `Case study · ${meta.product}`;
    return () => { document.title = previous; };
  }, []);

  return (
    <div className="flex flex-col">
      <Hero />
      <TableOfContents />
      <Overview />
      <Research />
      <Architecture />
      <Storyboards />
      <Findings />
      <Screens />
      <DesignSystem />
      <Accessibility />
      <Takeaways />
    </div>
  );
}
