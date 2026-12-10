import "./PremiumUSHome.css";
import { Link } from "wouter";
import {
  ArrowRight,
  Brain,
  CalendarDays,
  Check,
  Clock3,
  Compass,
  FileText,
  Heart,
  MapPin,
  Sparkles,
  Star,
  Users,
  Menu,
  Zap,
} from "lucide-react";

// Decorative nine-center illustration only, not a calculated or personal chart.
function BodygraphPreview({ compact = false }: { compact?: boolean }) {
  return (
    <svg viewBox="0 0 280 420" className={compact ? "hd-editorial-chart hd-editorial-chart--compact" : "hd-editorial-chart"} role="img" aria-label="Illustrative Human Design nine-center diagram">
      <g fill="none" stroke="#c6a272" strokeWidth="1" opacity=".65">
        <circle cx="140" cy="210" r="118"/><circle cx="140" cy="210" r="106" strokeDasharray="2 7"/>
        <ellipse cx="140" cy="210" rx="72" ry="172"/><path d="M140 18V402M12 210H268"/>
        <path d="M140 63V96M140 125V156M140 186V219M140 250V289M140 320V355M140 180 65 270 140 370 215 270 140 180M65 270 140 305 215 270M140 235 194 221 215 270" strokeWidth="2"/>
      </g>
      <g stroke="#fff4e3" strokeWidth="2">
        <path d="M140 34 121 66H159Z" fill="#e1c49b"/>
        <path d="M120 96H160L140 128Z" fill="#cfa77e"/>
        <rect x="121" y="156" width="38" height="31" rx="3" fill="#c59762"/>
        <path d="M140 217 162 239 140 261 118 239Z" fill="#d9a09b"/>
        <path d="M193 207 213 233H178Z" fill="#a96c55"/>
        <path d="M43 248 83 272 43 294Z" fill="#77856d"/>
        <path d="M237 248 197 272 237 294Z" fill="#bd8073"/>
        <rect x="120" y="288" width="40" height="32" rx="3" fill="#c18d54"/>
        <rect x="120" y="354" width="40" height="32" rx="3" fill="#d3b17f"/>
      </g>
      <g fill="#e0b779"><circle cx="100" cy="25" r="3"/><circle cx="120" cy="19" r="5"/><circle cx="140" cy="17" r="8"/><circle cx="160" cy="19" r="5"/><circle cx="180" cy="25" r="3"/></g>
    </svg>
  );
}

export default function PremiumUSHome({ localePath }: { localePath: (path: string) => string }) {
  const discovery = [
    { icon: Compass, title: "Your Energy Type", text: "How your energy naturally works." },
    { icon: Brain, title: "Decision Strategy", text: "A practical framework for choices." },
    { icon: Zap, title: "Inner Authority", text: "Your personal decision signal." },
    { icon: Star, title: "Profile & Life Theme", text: "The role you tend to grow through." },
    { icon: Users, title: "Relationships", text: "Explore patterns with other people." },
  ];

  return (
    <div className="hd-editorial min-h-screen">
      {/* The navigation belongs to the page, not the overflow-clipped hero:
          sticky inside that section stops at the section boundary. */}
      <header data-testid="hd-en-premium-header" className="hd-editorial-header sticky top-0 z-[100] w-full border-b border-[#D8C49A]/20 bg-[#071426]/95 text-white shadow-[0_8px_30px_rgba(0,0,0,.18)] backdrop-blur-xl supports-[backdrop-filter]:bg-[#071426]/85">
        <div className="mx-auto flex w-full max-w-[1600px] items-center justify-between gap-2 px-3 py-3 sm:gap-3 sm:px-5 sm:py-4 md:px-8 lg:px-12">
          <Link href={localePath("/")} className="flex min-w-0 shrink-0 items-center gap-2 no-underline sm:gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#F4C762]/60 bg-[#F4C762]/10 text-[#F4C762]">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="text-sm font-semibold tracking-[-0.02em] text-white min-[420px]:hidden">
              HD Chart
            </span>
            <span className="hidden font-semibold tracking-[-0.02em] text-white min-[420px]:inline min-[420px]:text-[15px] sm:text-lg">
              <span className="hd-editorial-wordmark">HUMAN DESIGN<small>HumanDesignChart.app</small></span>
            </span>
          </Link>

          <nav className="hidden items-center gap-7 text-sm text-white/72 lg:flex">
            <Link href={localePath("/calculate")} className="transition hover:text-white">Get Your Chart</Link>
            <Link href={localePath("/encyclopedia")} className="transition hover:text-white">Learn</Link>
            <Link href={localePath("/ai-guide")} className="transition hover:text-white">Insights</Link>
            <Link href={localePath("/honorace")} className="transition hover:text-white">Pricing</Link>
            <Link href={localePath("/blog")} className="transition hover:text-white">Journal</Link>
          </nav>

          {/* Pure native <details> navigation: keyboard accessible, no extra JS or state.
              Keep the menu inside the sticky header but outside clipped hero. */}
          <details className="group relative ml-auto shrink-0 lg:hidden" data-testid="hd-en-mobile-navigation">
            <summary className="flex h-11 w-11 cursor-pointer list-none items-center justify-center rounded-xl border border-[#D8C49A]/30 bg-white/5 text-[#F6E6C6] marker:hidden hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8899FF] [&::-webkit-details-marker]:hidden">
              <span className="sr-only">Open navigation menu</span>
              <Menu className="h-5 w-5" aria-hidden="true" />
            </summary>
            <nav aria-label="Mobile navigation" className="absolute right-0 top-[calc(100%+10px)] z-[110] flex w-[min(280px,calc(100vw-24px))] flex-col gap-1 rounded-2xl border border-[#D8C49A]/30 bg-[#09172B] p-3 text-sm text-white shadow-2xl">
              <Link href={localePath("/calculate")} className="rounded-xl px-4 py-3 hover:bg-white/10 focus-visible:outline-2">Get Your Chart</Link>
              <Link href={localePath("/encyclopedia")} className="rounded-xl px-4 py-3 hover:bg-white/10 focus-visible:outline-2">Learn</Link>
              <Link href={localePath("/ai-guide")} className="rounded-xl px-4 py-3 hover:bg-white/10 focus-visible:outline-2">Insights</Link>
              <Link href={localePath("/honorace")} className="rounded-xl px-4 py-3 hover:bg-white/10 focus-visible:outline-2">Pricing</Link>
              <Link href={localePath("/blog")} className="rounded-xl px-4 py-3 hover:bg-white/10 focus-visible:outline-2">Journal</Link>
            </nav>
          </details>

          <Link
            href={localePath("/calculate")}
            aria-label="Get My Free Chart"
            className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#F4C762] px-3 text-xs font-bold text-[#071426] shadow-[0_10px_34px_rgba(244,199,98,.25)] transition hover:bg-[#FFE09A] sm:px-4 sm:text-sm"
          >
            <span className="sm:hidden">Free Chart</span>
            <span className="hidden sm:inline">Get My Free Chart</span>
            <ArrowRight className="hidden h-4 w-4 sm:block" aria-hidden="true" />
          </Link>
        </div>
      </header>

      <section data-testid="hd-en-premium-hero" className="hd-editorial-hero" aria-labelledby="hd-editorial-title">
        <div className="hd-editorial-hero-inner">
          <div className="hd-editorial-intro">
            <p className="hd-editorial-kicker">Personal Bodygraph · Design · Self-discovery</p>
            <h1 id="hd-editorial-title">You are not meant to be like <em>everyone else.</em></h1>
            <p className="hd-editorial-subtitle">Discover your unique design.</p>
            <p className="hd-editorial-description">Explore your personal Bodygraph, energy type, strategy, authority and profile. A space for self-reflection, at your own pace.</p>
            <div className="hd-editorial-actions">
              <Link href={localePath("/calculate")} className="hd-editorial-button">Get My Free Bodygraph <ArrowRight aria-hidden="true" size={18}/></Link>
              <a href="#hd-editorial-how" className="hd-editorial-secondary">See How It Works <ArrowRight aria-hidden="true" size={16}/></a>
            </div>
            <p className="hd-editorial-note">Free basic chart · No credit card · Optional deeper reading</p>
          </div>
          <div className="hd-editorial-art">
            <img src="/images/brand/marie-landing-v1.webp" alt="" fetchPriority="high" loading="eager" decoding="async" className="hd-editorial-portrait"/>
            <div className="hd-editorial-veil" aria-hidden="true"/>
            <figure className="hd-editorial-figure">
              <BodygraphPreview />
              <figcaption>Illustrative Bodygraph</figcaption>
            </figure>
          </div>
        </div>
      </section>

      <section className="hd-editorial-discovery" aria-label="Explore the foundations">
        <div className="hd-editorial-discovery-inner">
          {discovery.map(({ icon: Icon, title, text }) => (
            <div key={title} className="hd-editorial-concept">
              <Icon size={28} strokeWidth={1.15} aria-hidden="true"/>
              <h2>{title}</h2><p>{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="hd-editorial-types" aria-labelledby="hd-editorial-types-title">
        <p className="hd-editorial-kicker">The five energy types</p>
        <h2 id="hd-editorial-types-title">Meet the Five Human Design Energy Types</h2>
        <p className="hd-editorial-types-intro">Explore the five types described by Human Design and discover your own chart.</p>
        <div className="hd-editorial-gallery">
          {[
            {slug:"generator",name:"Generator",color:"amber",line:"Sustained energy"},
            {slug:"manifestor",name:"Manifestor",color:"copper",line:"New beginnings"},
            {slug:"projector",name:"Projector",color:"sage",line:"A guiding presence"},
            {slug:"manifesting-generator",name:"Manifesting Generator",color:"rose",line:"Many creative paths"},
            {slug:"reflector",name:"Reflector",color:"pearl",line:"A reflective perspective"},
          ].map(type => (
            <Link key={type.slug} href={localePath("/types/"+type.slug)} className={"hd-editorial-tile hd-editorial-tile--"+type.color}>
              <img src={"/images/types/"+type.slug+".webp"} alt="" loading="lazy" decoding="async"/>
              <span className="hd-editorial-tile-copy"><strong>{type.name}</strong><small>{type.line}</small><span className="hd-editorial-tile-arrow"><ArrowRight aria-hidden="true" size={16}/></span></span>
            </Link>
          ))}
        </div>
      </section>


      <section className="bg-[#FBF8F1] px-5 py-16 md:px-8 md:py-24">
        <div className="mx-auto max-w-[1280px]">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-[#8c552f]">Your personal chart</p>
            <h2 className="mt-3 font-serif text-4xl font-semibold tracking-[-0.035em] text-[#30231d] md:text-5xl">
              Discover what makes your design unique
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-[#6d5b50]">
              Start with the free chart. Then explore deeper layers only when they are useful to you.
            </p>
          </div>

          <div className="mt-12 grid gap-6 lg:grid-cols-[1.05fr_.95fr]">
            <div className="overflow-hidden rounded-[28px] border border-[#DDD6C8] bg-[#30231d] shadow-xl">
              <div className="grid min-h-[520px] md:grid-cols-[.9fr_1.1fr]">
                <div className="flex items-center justify-center bg-[radial-gradient(circle_at_center,rgba(190,138,88,.18),transparent_66%)] p-8">
                  <BodygraphPreview />
                </div>
                <div className="flex flex-col justify-center border-t border-white/10 p-7 md:border-l md:border-t-0 md:p-10">
                  <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#e7c89b]">What you receive</p>
                  <h3 className="mt-3 font-serif text-3xl text-white">A chart you can actually use.</h3>
                  <div className="mt-6 space-y-4">
                    {[
                      "Type, strategy, authority and profile",
                      "Defined centers, channels and gates",
                      "Clear explanations without jargon overload",
                      "Optional AI guidance grounded in your chart",
                    ].map(item => (
                      <div key={item} className="flex gap-3 text-sm leading-6 text-white/72">
                        <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#e7c89b]/12 text-[#e7c89b]">
                          <Check className="h-3 w-3" />
                        </span>
                        {item}
                      </div>
                    ))}
                  </div>
                  <Link
                    href={localePath("/calculate")}
                    className="mt-8 inline-flex items-center gap-2 text-sm font-bold text-[#e7c89b]"
                  >
                    Calculate my chart <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-1">
              {[
                {
                  image: "/images/how-gifts.avif",
                  eyebrow: "Understand your energy",
                  title: "See your natural operating pattern.",
                },
                {
                  image: "/images/how-relationships.avif",
                  eyebrow: "Relationships",
                  title: "Explore where two designs meet.",
                },
                {
                  image: "/images/how-purpose.avif",
                  eyebrow: "Direction",
                  title: "Turn abstract insights into reflection prompts.",
                },
              ].map(card => (
                <div key={card.title} className="group relative min-h-[180px] overflow-hidden rounded-[24px] border border-[#DDD6C8] bg-[#493127] shadow-sm">
                  <img src={card.image} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover opacity-70 transition duration-700 group-hover:scale-105" />
                  <div className="absolute inset-0 bg-gradient-to-r from-[#30231d]/92 via-[#30231d]/68 to-[#30231d]/15" />
                  <div className="relative z-10 flex h-full min-h-[180px] max-w-sm flex-col justify-end p-6">
                    <p className="text-[10px] font-bold uppercase tracking-[0.23em] text-[#e7c89b]">{card.eyebrow}</p>
                    <p className="mt-2 font-serif text-2xl leading-tight text-white">{card.title}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="hd-editorial-how" className="bg-[#30231d] px-5 py-16 text-white md:px-8 md:py-24">
        <div className="mx-auto max-w-[1280px]">
          <div className="mb-12 max-w-2xl">
            <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-[#e7c89b]">How it works</p>
            <h2 className="mt-3 font-serif text-4xl font-semibold tracking-[-0.035em] md:text-5xl">
              Three steps from birth data to your chart
            </h2>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {[
              {
                n: "01",
                icon: CalendarDays,
                title: "Enter your birth data",
                text: "Date, exact time and place of birth.",
              },
              {
                n: "02",
                icon: Sparkles,
                title: "Generate your chart",
                text: "The calculation produces your unique bodygraph.",
              },
              {
                n: "03",
                icon: Brain,
                title: "Explore your reading",
                text: "Start free, then unlock deeper interpretation if you want it.",
              },
            ].map(step => {
              const Icon = step.icon;
              return (
                <div key={step.n} className="rounded-[24px] border border-white/10 bg-white/[0.045] p-6 md:p-7">
                  <div className="flex items-center justify-between">
                    <span className="font-serif text-3xl text-[#e7c89b]">{step.n}</span>
                    <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#e7c89b]/10 text-[#e7c89b]">
                      <Icon className="h-5 w-5" />
                    </span>
                  </div>
                  <h3 className="mt-7 font-serif text-2xl">{step.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-white/62">{step.text}</p>
                </div>
              );
            })}
          </div>

          <div className="mt-8 grid gap-3 rounded-[24px] border border-white/10 bg-white/[0.035] p-4 sm:grid-cols-3 sm:p-5">
            {[
              [CalendarDays, "Date of birth", "May 14, 1990"],
              [Clock3, "Time of birth", "14:37"],
              [MapPin, "Place of birth", "Austin, Texas"],
            ].map(([Icon, label, value]) => {
              const FieldIcon = Icon as typeof CalendarDays;
              return (
                <div key={String(label)} className="flex items-center gap-3 rounded-2xl border border-white/8 bg-[#493127] px-4 py-4">
                  <FieldIcon className="h-4 w-4 text-[#e7c89b]" />
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.16em] text-white/42">{String(label)}</p>
                    <p className="mt-1 text-sm font-semibold text-white">{String(value)}</p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-8 text-center">
            <Link
              href={localePath("/calculate")}
              className="inline-flex min-h-14 items-center justify-center gap-2 rounded-xl bg-[#e7c89b] px-8 py-4 font-extrabold text-[#30231d] transition hover:bg-[#f6dfbd]"
            >
              Get My Free Chart <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <section className="bg-[#F7F3EA] px-5 py-16 md:px-8 md:py-24">
        <div className="mx-auto grid max-w-[1280px] gap-8 lg:grid-cols-2">
          <div className="rounded-[28px] border border-[#DDD6C8] bg-white p-7 shadow-sm md:p-9">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#30231d] text-[#e7c89b]">
                <FileText className="h-5 w-5" />
              </span>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#8c552f]">Deep Reading</p>
                <h3 className="font-serif text-3xl text-[#30231d]">A premium report built from your chart.</h3>
              </div>
            </div>
            <p className="mt-5 text-sm leading-7 text-[#6d5b50]">
              Go beyond the free overview with a structured, personalized report focused on your type,
              authority, profile, relationships and practical reflection.
            </p>
            <Link href={localePath("/honorace") + "#blueprint"} className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-[#804e2d]">
              Explore the Deep Reading <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="rounded-[28px] border border-[#76513e] bg-[#493127] p-7 text-white shadow-sm md:p-9">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#e7c89b]/10 text-[#e7c89b]">
                <Heart className="h-5 w-5" />
              </span>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#e7c89b]">Ongoing guidance</p>
                <h3 className="font-serif text-3xl">Keep exploring with your chart over time.</h3>
              </div>
            </div>
            <p className="mt-5 text-sm leading-7 text-white/62">
              Daily transits, saved charts, relationship tools and optional AI guidance turn a one-time
              calculation into an ongoing self-reflection workspace.
            </p>
            <Link href={localePath("/honorace")} className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-[#e7c89b]">
              See premium options <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-white/10 bg-[#30231d] px-5 py-10 text-white md:px-8">
        <div className="mx-auto flex max-w-[1280px] flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-semibold">HumanDesignChart.app</p>
            <p className="mt-1 text-xs text-white/46">A self-discovery and reflection tool. Not medical or financial advice.</p>
          </div>
          <div className="flex flex-wrap gap-5 text-xs text-white/56">
            <Link href={localePath("/blog")}>Journal</Link>
            <Link href={localePath("/honorace")}>Pricing</Link>
            <Link href={localePath("/calculate")}>Free Chart</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
