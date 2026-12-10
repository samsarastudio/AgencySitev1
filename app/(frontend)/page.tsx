import Image from "next/image";
import Link from "next/link";
import { Button, SectionHead, WorkCard, Cta, Arrow } from "@/components/ui";
import { Signal } from "@/components/signal";
import { publishedStudies } from "@/content/work";
import { meta } from "@/lib/seo";
export const metadata = meta(
  "AI photobooths & interactive event experiences",
  "AI photobooths, custom photo experiences, connected event journeys and interactive technology for brands, agencies and event producers.",
  "/",
);
export default function Home() {
  return (
    <>
      <section className="home-hero wrap">
        <div className="hero-topline">
          <p className="eyebrow">
            AI PHOTOBOOTHS / INTERACTIVE EVENT EXPERIENCES
          </p>
          <span className="hero-note">FOR BRANDS, AGENCIES & CELEBRATIONS</span>
        </div>
        <h1>
          Their photo.
          <br />
          Your <em>brand experience.</em>
        </h1>
        <div className="hero-bottom">
          <p>
            We build AI photobooths, live photo walls and interactive
            installations around your event. Guests take part, make something
            personal, and leave with a photo to share or keep.
          </p>
          <div className="button-row">
            <Button href="/contact" event="start_project">
              Plan your experience
            </Button>
            <Link className="text-link" href="#selected-work">
              See what we build <span aria-hidden="true">↓</span>
            </Link>
          </div>
        </div>
        <p className="hero-reassurance">
          A rough idea is enough. No account needed. Custom projects are quoted
          to your brief.
        </p>
        <div className="experience-paths" aria-label="Find your experience">
          <Link href="/work/ai-portrait-experience">
            <span className="eyebrow">01 / BRANDED PHOTOS</span>
            <h2>
              Put guests in your world. <Arrow />
            </h2>
            <p>AI portraits, custom backdrops and photos to share or print.</p>
          </Link>
          <Link href="/services">
            <span className="eyebrow">02 / CUSTOM TECHNOLOGY</span>
            <h2>
              Make your idea interactive. <Arrow />
            </h2>
            <p>
              Photo walls, responsive installations and connected event
              software.
            </p>
          </Link>
          <Link href="/photo-experiences">
            <span className="eyebrow">03 / CELEBRATIONS</span>
            <h2>
              Give them a keepsake. <Arrow />
            </h2>
            <p>
              FrameFlix booths, instant prints and photo magnets for local
              events.
            </p>
          </Link>
        </div>
        <div className="hero-visual hero-illustration">
          <Image
            src="/images/booth-editorial-branded.webp"
            alt="Three-quarter illustration of a guest facing an InMoment camera kiosk with a separate portrait print station"
            fill
            loading="eager"
            fetchPriority="high"
            sizes="100vw"
          />
          <div className="visual-title">
            <span>FROM CAPTURE TO KEEPSAKE</span>
            <p>
              Their photo.
              <br />
              Your world.
            </p>
          </div>
          <Link
            href="/work/ai-portrait-experience"
            className="visual-link"
            aria-label="Explore the AI photobooth experience"
          >
            <Arrow />
          </Link>
          <span className="media-caption">The InMoment photo experience</span>
        </div>
      </section>
      <div className="wrap">
        <Signal />
      </div>
      <section id="selected-work" className="section wrap">
        <SectionHead
          label="01 / SELECTED EXPERIENCE DESIGNS"
          title="Made to be part of."
          href="/work"
          link="View all experiences"
        />
        <p className="section-intro">
          From custom photo experiences to interactive installations, we connect
          software and hardware around your idea. Individual selfies become one
          shared picture. A screen opens onto another world. Here’s how those
          ideas come together.
        </p>
        <div className="work-grid">
          {[
            publishedStudies.find((s) => s.slug === "ai-portrait-experience")!,
            publishedStudies.find((s) => s.slug === "live-photo-mosaic")!,
            publishedStudies.find((s) => s.slug === "environmental-ar-mirror")!,
          ].map((s, i) => (
            <WorkCard key={s.slug} study={s} index={i} />
          ))}
        </div>
      </section>
      <section className="photo-feature">
        <div className="photo-feature-image">
          <Image
            src="/images/setup-magnet-booth.webp"
            alt="Existing FrameFlix product image of a cream magnet held beside the ring-light booth"
            fill
            sizes="(max-width: 720px) 100vw, 50vw"
          />
          <span className="media-caption">FrameFlix product imagery</span>
        </div>
        <div className="photo-feature-copy">
          <p className="eyebrow">FRAMEFLIX / BY INMOMENT</p>
          <h2>
            A moment
            <br />
            they take home.
          </h2>
          <p>
            A favourite photo deserves a spot on the fridge. FrameFlix brings
            the booth, instant prints and custom magnets or stickers to your
            celebration. We run the station so you can enjoy it, too.
          </p>
          <Button href="/photo-experiences" secondary>
            Explore photo experiences
          </Button>
          <a
            className="text-link"
            style={{ marginTop: 20 }}
            href="https://frameflix.inmomentservices.com"
          >
            Visit the FrameFlix website ↗
          </a>
          <span className="small-note">
            Kitchener · Waterloo · Cambridge · Guelph
          </span>
        </div>
      </section>
      <section className="light-section">
        <div className="wrap section">
          <SectionHead
            label="02 / WHAT WE BUILD"
            title="The idea is just the beginning."
            href="/services"
            link="Our capabilities"
          />
          <div className="capability-list">
            {[
              [
                "Experiential AI",
                "Turn a guest’s photo into a portrait made for your event, ready to share or print.",
                "experiential-ai",
              ],
              [
                "Interactive experiences",
                "Real-time scenes, gesture-driven games and displays that respond to people.",
                "interactive-experiences",
              ],
              [
                "Event software",
                "Help guests sign in, take part and find their photos without getting lost along the way.",
                "event-software",
              ],
              [
                "Hardware + software",
                "Cameras, sensors, displays and printers working as one experience.",
                "hardware-software-integration",
              ],
            ].map(([title, body, slug], i) => (
              <Link href={`/services/${slug}`} key={slug}>
                <span className="row-number">0{i + 1}</span>
                <h3>{title}</h3>
                <p>{body}</p>
                <Arrow />
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section wrap">
        <SectionHead
          label="03 / HOW WE GET THERE"
          title="Good ideas deserve a good build."
        />
        <div className="process-grid">
          {[
            [
              "Understand",
              "Tell us who’s coming, what you have in mind and where it needs to happen.",
            ],
            [
              "Prototype",
              "Try the part we need to get right before committing to the full build.",
            ],
            [
              "Build",
              "Connect the photos, software and equipment into one experience.",
            ],
            [
              "Test",
              "Walk through it as a guest, then check what happens when something goes wrong.",
            ],
            [
              "Launch",
              "Get the team ready to run it, with the handoff and support we’ve agreed together.",
            ],
          ].map(([h, p], i) => (
            <div key={h}>
              <span>0{i + 1}</span>
              <h3>{h}</h3>
              <p>{p}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="agency-strip wrap">
        <p className="eyebrow">
          FOR BRANDS. FOR AGENCIES. FOR THE PEOPLE MAKING IT HAPPEN.
        </p>
        <h2>
          Already have the campaign?
          <br />
          Bring us in for the technology.
        </h2>
        <Link className="text-link" href="/for-agencies">
          Working together <Arrow />
        </Link>
      </section>
      <section className="section wrap planning-answers">
        <div>
          <p className="eyebrow">THE HARD PART IS OUR KIND OF PART.</p>
          <h2>
            “Can this even
            <br />
            be <em>done?</em>”
          </h2>
          <p>
            That’s a good place to start. Bring the idea. We’ll help you work
            through the technology and find a practical way to build it.
          </p>
          <Button href="/contact" event="start_project">
            Talk through your idea
          </Button>
        </div>
        <div className="planning-faq">
          <details open>
            <summary>What will it cost?</summary>
            <p>
              Custom experiences are quoted around the creative work, equipment,
              venue and support needed. Share your idea and event details so we
              can scope it with you. For local photo booths,{" "}
              <Link href="/packages">explore FrameFlix packages</Link>.
            </p>
          </details>
          <details>
            <summary>What can be included?</summary>
            <p>
              Experience design, branded photo treatments, software, connected
              equipment, digital delivery and print workflows. We agree the
              deliverables and event support in your proposal.
            </p>
          </details>
          <details>
            <summary>What happens after I get in touch?</summary>
            <p>
              We review your idea, clarify the event and technical needs, then
              work through the scope and quote with you. You don’t need a
              finished brief to start.
            </p>
          </details>
          <details>
            <summary>Where do you work?</summary>
            <p>
              FrameFlix serves Kitchener, Waterloo, Cambridge and Guelph. For
              custom technology or an event elsewhere, tell us the location and
              we’ll confirm what’s possible.
            </p>
          </details>
        </div>
      </section>
      <div className="wrap">
        <Cta />
      </div>
    </>
  );
}
