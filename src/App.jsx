import { useState, useRef, useEffect } from "react";
import { Link } from "react-router-dom";
import { specialEvents, allEvents, isPast, isSeasonOver, SEASON, NEXT_SCHEDULE_NOTE } from "./events.js";

// useEffect never runs during renderToString, so leaflet (browser-only) never loads server-side
function RegionMap() {
  const [Map, setMap] = useState(null);
  useEffect(() => { import("./RegionMap.jsx").then(m => setMap(() => m.default)); }, []);
  if (!Map) return <div style={{ height: "400px", borderRadius: "12px" }} />;
  return <Map />;
}

const API = "https://iaatvn44bj.execute-api.us-east-1.amazonaws.com";
const UNKNOWN_GOLF = "https://league.unknowngolf.com/index.jsp";

const C = {
  cream: "#F5F0E8", green: "#004C54", orange: "#D4691C",
  sand: "#EDE6DA", silver: "#5C5955", deep: "#002B30",
  // AA-contrast shade of Phactory Orange: filled buttons + small orange text on cream/sand.
  // Plain orange is only ~3.2:1 on cream, which fails for small text.
  orangeDk: "#A8500F",
};

const NAV_LINKS = [["Schedule", "schedule"], ["About", "about"], ["Join", "join"], ["FAQ", "faq"], ["Contact", "contact"]];

const Container = ({ children }) => (
  <div style={{ maxWidth: "1100px", margin: "0 auto", width: "100%" }}>
    {children}
  </div>
);

const Section = ({ children, bg, id }) => (
  <div id={id} style={{ background: bg || C.cream, padding: "64px 32px" }}>
    <Container>{children}</Container>
  </div>
);

const SectionLabel = ({ children, light }) => (
  <div style={{
    fontFamily: "'Outfit'", fontSize: "12px", fontWeight: 600,
    letterSpacing: "0.14em", textTransform: "uppercase",
    color: light ? C.orange : C.orangeDk, marginBottom: "10px",
  }}>{children}</div>
);

const H2 = ({ children, light }) => (
  <h2 style={{
    fontFamily: "'Outfit'", fontSize: "clamp(24px, 3vw, 32px)", fontWeight: 800,
    lineHeight: 1.1, letterSpacing: "-0.03em",
    margin: "0 0 16px", color: light ? C.cream : C.green,
  }}>{children}</h2>
);

const Body = ({ children, light }) => (
  <p style={{
    fontFamily: "'DM Sans'", fontSize: "16px", lineHeight: 1.75,
    color: light ? `${C.cream}cc` : C.silver,
    margin: "0 0 16px",
  }}>{children}</p>
);

const EventCard = ({ event, past, isNext }) => (
  <div style={{
    background: C.sand, borderRadius: "10px", padding: "16px",
    display: "flex", gap: "14px", alignItems: "flex-start",
    borderLeft: `3px solid ${event.tag === "Individual" ? C.green : C.orange}${past ? "30" : "80"}`,
    marginBottom: "8px",
    ...(isNext ? { outline: `2px solid ${C.orange}`, outlineOffset: "-2px", background: C.cream } : {}),
  }}>
    <div style={{
      background: C.green, borderRadius: "6px", padding: "8px 10px",
      textAlign: "center", flexShrink: 0, minWidth: "50px", opacity: past ? 0.55 : 1,
    }}>
      <div style={{ fontFamily: "'Outfit'", fontSize: "12px", fontWeight: 600, color: C.orange, letterSpacing: "0.06em" }}>
        {event.date.split(" ")[0]}
      </div>
      <div style={{ fontFamily: "'Outfit'", fontSize: "18px", fontWeight: 800, color: C.cream, lineHeight: 1.1 }}>
        {event.date.split(" ")[1]}
      </div>
    </div>
    <div style={{ flex: 1, minWidth: 0 }}>
      <div style={{ fontFamily: "'Outfit'", fontSize: "16px", fontWeight: 700, color: C.green, marginBottom: "3px" }}>
        {event.name}
      </div>
      <div style={{ fontFamily: "'DM Sans'", fontSize: "14px", color: C.silver, marginBottom: "6px" }}>
        {event.format}
      </div>
      <div style={{ display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap" }}>
        {isNext && (
          <span style={{
            fontFamily: "'Outfit'", fontSize: "12px", fontWeight: 700, background: C.orangeDk, color: C.cream,
            padding: "3px 8px", borderRadius: "4px", textTransform: "uppercase", letterSpacing: "0.04em",
          }}>Next up</span>
        )}
        <span style={{
          fontFamily: "'Outfit'", fontSize: "12px", fontWeight: 600,
          background: event.tag === "Individual" ? `${C.green}15` : `${C.orange}18`,
          color: event.tag === "Individual" ? C.green : C.orangeDk,
          padding: "3px 8px", borderRadius: "4px", textTransform: "uppercase", letterSpacing: "0.04em",
          whiteSpace: "nowrap",
        }}>{event.tag}</span>
        {event.hang !== "TBD" ? (
          <span style={{ fontFamily: "'DM Sans'", fontSize: "13px", color: C.silver }}>
            🍺 {event.hang}
          </span>
        ) : !past && (
          <span style={{ fontFamily: "'DM Sans'", fontSize: "13px", color: C.silver }}>
            🍺 Hang TBD
          </span>
        )}
      </div>
    </div>
  </div>
);

const Field = ({ id, label, children }) => (
  <div style={{ marginBottom: "16px" }}>
    <label htmlFor={id} style={{ fontFamily: "'Outfit'", fontSize: "14px", fontWeight: 600, color: C.green, display: "block", marginBottom: "6px" }}>
      {label}
    </label>
    {children}
  </div>
);

const inputStyle = {
  width: "100%", padding: "12px 16px", boxSizing: "border-box",
  fontFamily: "'DM Sans'", fontSize: "16px", color: C.green,
  background: C.sand, border: `1.5px solid ${C.green}40`,
  borderRadius: "8px",
};

const JOIN_STEPS = [
  { n: "1", t: "Find us on Unknown Golf", d: "That's where we post events and take registrations." },
  { n: "2", t: "Sign up for an event", d: "$5 entry, and registration opens a month ahead. No dues, no season-long commitment." },
  { n: "3", t: "Show up", d: "Play your round, then stay for the hang. That's where the group happens." },
];

const FAQS = [
  {
    q: "How do I join a golf league in Philadelphia?",
    a: "Find the Electric Phactory on Unknown Golf and sign up for any event. There are no dues, just $5 entry per event. Questions first? Use the contact form and we'll point you in the right direction.",
  },
  {
    q: "What areas of Philadelphia does the Electric Phactory cover?",
    a: "We draw members from across Greater Philadelphia, Delaware, and South Jersey. Our courses run from Wyncote and Paxon Hollow in the western suburbs to Makefield in Bucks County and Town & Country in Delaware. If you can make the drive, you're in range.",
  },
  {
    q: "Do I need to be a good golfer to join?",
    a: "No. We use net scoring with GHIN handicaps, so all skill levels compete on a level playing field. Over 60% of our members joined specifically to meet new golfers — not to win.",
  },
  {
    q: "How much does it cost to join a Philadelphia golf group?",
    a: "There are no annual dues or membership fees. Entry is $5 per event through Unknown Golf, and 50% of every entry fee is donated to Philabundance.",
  },
  {
    q: "What kind of golf events and tournaments does the Electric Phactory run?",
    a: "We run 8 scored events per season across the best public and semi-private courses in the greater Philly area — team scrambles, alternate shot, best ball, and individual quota formats. Every event includes a post-round hang: watch parties, brewery visits, or dinner at the course.",
  },
  {
    q: "What's a Roost?",
    a: "A Roost is a local golf group that belongs to a national network of groups like ours. Roosts run their own events all year, and the best players from each one compete against other Roosts at regional and national tournaments. The EP is a Roost.",
  },
];

export default function App() {
  const [eventsTab, setEventsTab] = useState("all");
  const [menuOpen, setMenuOpen] = useState(false);
  const [contactForm, setContactForm] = useState({ name: "", email: "", message: "", company: "" });
  const [contactStatus, setContactStatus] = useState("idle"); // idle | sending | sent | error
  const contactMountedAt = useRef(Date.now());

  const now = new Date();
  const seasonOver = isSeasonOver(now);
  const visible = allEvents.filter(e => eventsTab === "all" || e.tag.toLowerCase().startsWith(eventsTab));
  const upcoming = visible.filter(e => !isPast(e.date, now));
  const past = visible.filter(e => isPast(e.date, now));
  const nextUp = upcoming[0];

  return (
    <div style={{ fontFamily: "'Outfit', sans-serif", background: C.cream, color: C.green }}>
      {/* NAV */}
      <nav aria-label="Main" style={{
        borderBottom: `1px solid ${C.sand}`,
        position: "sticky", top: 0, background: `${C.cream}ee`, zIndex: 100,
        backdropFilter: "blur(12px)", WebkitBackdropFilter: "blur(12px)",
      }}>
        <div style={{
          maxWidth: "1100px", margin: "0 auto",
          display: "flex", justifyContent: "space-between", alignItems: "center",
          padding: "16px 32px",
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <img src="/logo.png" alt="Electric Phactory" style={{ width: "34px", height: "34px", objectFit: "contain" }} />
            <span style={{ fontFamily: "'Outfit'", fontWeight: 700, fontSize: "14px", letterSpacing: "0.04em" }}>
              ELECTRIC PHACTORY
            </span>
          </div>
          <div className="ep-nav-links">
            {NAV_LINKS.map(([n, id]) => (
              <a key={n} href={`#${id}`} style={{
                fontFamily: "'DM Sans'", fontSize: "14px", color: C.silver,
                textDecoration: "none", fontWeight: 500,
              }}>{n}</a>
            ))}
            <Link to="/matchplay" className="ep-pill">Match Play</Link>
          </div>
          <button className="ep-hamburger" onClick={() => setMenuOpen(m => !m)}
            aria-label="Toggle menu" aria-expanded={menuOpen} aria-controls="ep-mobile-menu">
            <span className="ep-hamburger-line" style={{ background: C.green }} />
            <span className="ep-hamburger-line" style={{ background: C.green }} />
            <span className="ep-hamburger-line" style={{ background: C.green }} />
          </button>
        </div>
        {menuOpen && (
          <div id="ep-mobile-menu" style={{
            borderTop: `1px solid ${C.sand}`, padding: "16px 32px",
            display: "flex", flexDirection: "column", gap: "18px",
            background: C.cream,
          }}>
            {NAV_LINKS.map(([label, id]) => (
              <a key={label} href={`#${id}`} onClick={() => setMenuOpen(false)} style={{
                fontFamily: "'DM Sans'", fontSize: "16px", color: C.silver,
                textDecoration: "none", fontWeight: 500,
              }}>{label}</a>
            ))}
            <Link to="/matchplay" onClick={() => setMenuOpen(false)} style={{
              fontFamily: "'DM Sans'", fontSize: "16px", color: C.orangeDk,
              textDecoration: "none", fontWeight: 700,
            }}>Match Play →</Link>
          </div>
        )}
      </nav>

      <main>
      {/* HERO */}
      <Section>
        <div className="ep-hero-grid">
          {/* Left: headline + CTA */}
          <div>
            <div style={{
              display: "inline-block", fontFamily: "'Outfit'", fontSize: "12px", fontWeight: 600,
              letterSpacing: "0.12em", textTransform: "uppercase",
              color: C.orangeDk, background: `${C.orange}12`,
              padding: "6px 12px", borderRadius: "4px", marginBottom: "20px",
            }}>
              Philadelphia Golf Group · Est. 2021
            </div>
            <h1 style={{
              fontFamily: "'Outfit'", fontSize: "clamp(40px, 5vw, 64px)", fontWeight: 800,
              lineHeight: 1.02, letterSpacing: "-0.04em",
              margin: "0 0 20px", color: C.green,
            }}>
              Golf is better<br />with your people.<br />
              <span style={{ color: C.orange }}>Find yours here.</span>
            </h1>
            <p style={{
              fontFamily: "'DM Sans'", fontSize: "17px", lineHeight: 1.7,
              color: C.silver, margin: "0 0 28px", maxWidth: "480px",
            }}>
              335+ golfers across Philadelphia, Delaware, and South Jersey. Rounds, post-round hangs, and a group that makes Saturday tee times worth protecting.
            </p>
            <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
              <a href="#join" className="ep-btn ep-btn-primary">Join the EP</a>
              <a href="#schedule" className="ep-btn ep-btn-secondary">
                {seasonOver ? "2027 schedule: January" : `${SEASON} Schedule`}
              </a>
            </div>
            <p style={{ fontFamily: "'DM Sans'", fontSize: "14px", color: C.silver, margin: "16px 0 0" }}>
              No dues · $5 per event · All skill levels welcome
            </p>
          </div>

          {/* Right: logo + stats */}
          <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
            <div style={{
              background: C.green, borderRadius: "16px", padding: "32px",
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>
              <img src="/logo.png" alt="EP Logo" style={{ width: "140px", height: "140px", objectFit: "contain" }} />
            </div>
            <div style={{ display: "flex", background: C.green, borderRadius: "12px", overflow: "hidden" }}>
              {[
                { num: "335", label: "Members" },
                { num: "5th", label: "Season" },
                { num: "93%", label: "10+ Rounds/yr" },
                { num: "2022", label: "Roost Club Champs" },
              ].map((s, i) => (
                <div key={i} style={{
                  flex: 1, padding: "16px 8px", textAlign: "center",
                  borderRight: i < 3 ? `1px solid ${C.deep}` : "none",
                }}>
                  <div style={{
                    fontFamily: "'Outfit'", fontSize: "clamp(16px, 2.5vw, 22px)", fontWeight: 800,
                    color: C.orange, letterSpacing: "-0.02em",
                  }}>{s.num}</div>
                  <div style={{
                    fontFamily: "'DM Sans'", fontSize: "12px",
                    color: `${C.cream}b0`, marginTop: "3px",
                    textTransform: "uppercase", letterSpacing: "0.06em",
                  }}>{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Match play is live for members: surface it */}
        <Link to="/matchplay" className="ep-banner">
          <span>
            <strong>Match Play is underway.</strong> North vs. South, August 2026 – July 2027.
          </span>
          <span className="ep-banner-cta">View standings →</span>
        </Link>
      </Section>

      {/* EVENTS */}
      <Section bg={C.sand} id="schedule">
        <SectionLabel>{seasonOver ? `${SEASON} Season` : `${SEASON} Schedule`}</SectionLabel>
        <H2>{seasonOver ? `The ${SEASON} season is in the books.` : "8 events. Every one has a hang."}</H2>
        <Body>
          {seasonOver
            ? "Eight scored events, plus the Roost Majors, Regionals, and the Ryder Cup. Here's what we played. Come out next season and see how it goes."
            : "We trimmed from 12 to 8 events to keep energy high all season. Every event has a defined post-round plan — watch parties, brewery visits, or dinner at the course."}
        </Body>

        {upcoming.length === 0 && (
          <div style={{
            background: C.green, borderRadius: "12px", padding: "24px 28px", marginBottom: "28px",
          }}>
            <div style={{ fontFamily: "'Outfit'", fontSize: "20px", fontWeight: 800, color: C.cream, marginBottom: "6px" }}>
              {NEXT_SCHEDULE_NOTE}
            </div>
            <p style={{ fontFamily: "'DM Sans'", fontSize: "16px", lineHeight: 1.7, color: `${C.cream}cc`, margin: "0 0 18px" }}>
              Follow along on Unknown Golf, or send us a note and we'll point you to the details when they're posted.
            </p>
            <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
              <a href={UNKNOWN_GOLF} target="_blank" rel="noopener noreferrer" className="ep-btn ep-btn-primary">Find Us on Unknown Golf</a>
              <a href="#contact" className="ep-btn ep-btn-light">Send a note</a>
            </div>
          </div>
        )}

        <div role="tablist" aria-label="Filter events" style={{ display: "flex", marginBottom: "20px", borderBottom: `1px solid ${C.cream}` }}>
          {[
            { id: "all", label: "All Events" },
            { id: "team", label: "Team" },
            { id: "indiv", label: "Individual" },
          ].map((t) => (
            <button key={t.id} role="tab" aria-selected={eventsTab === t.id} onClick={() => setEventsTab(t.id)} style={{
              fontFamily: "'Outfit'", fontSize: "14px",
              fontWeight: eventsTab === t.id ? 700 : 500,
              color: eventsTab === t.id ? C.orangeDk : C.silver,
              background: "none", border: "none",
              borderBottom: eventsTab === t.id ? `2px solid ${C.orangeDk}` : "2px solid transparent",
              padding: "10px 16px", cursor: "pointer",
            }}>{t.label}</button>
          ))}
        </div>

        {upcoming.map((e) => <EventCard key={e.name} event={e} isNext={e === nextUp} />)}

        {past.length > 0 && (
          <>
            <div style={{
              fontFamily: "'Outfit'", fontSize: "12px", fontWeight: 600, letterSpacing: "0.12em",
              textTransform: "uppercase", color: C.silver, margin: upcoming.length ? "24px 0 10px" : "0 0 10px",
            }}>
              Completed · {SEASON}
            </div>
            {past.map((e) => <EventCard key={e.name} event={e} past />)}
          </>
        )}

        <div style={{
          marginTop: "20px", padding: "16px 18px",
          background: `${C.green}08`, borderRadius: "10px",
          borderLeft: `3px solid ${C.green}30`,
        }}>
          <p style={{ fontFamily: "'DM Sans'", fontSize: "14px", color: C.green, margin: 0, lineHeight: 1.6 }}>
            <strong>$5 entry per event</strong> via Unknown Golf. Registration opens one month prior. 50% donated to Philabundance, 50% to event winners. Can't make the date? Play the same format within the calendar month with a fellow member for make-up points (90% handicap).
          </p>
        </div>
      </Section>

      {/* ABOUT */}
      <Section bg={C.cream} id="about">
        <div className="ep-about-grid">
          {/* Left: text */}
          <div>
            <SectionLabel>About the EP</SectionLabel>
            <H2>A Philadelphia golf group that actually shows up.</H2>
            <Body>
              The Electric Phactory started in 2021 as a crew of Philly-area golfers who wanted something more than just random tee times — a real group with real events and real people to grab a beer with after. We've grown to 335+ members across Philadelphia, Delaware, and South Jersey.
            </Body>
            <Body>
              We run 8 scored events per season across courses from Wyncote to Makefield to Town &amp; Country. Every event has a defined post-round plan — watch parties, brewery visits, dinner at the course. No dues. $5 per event, and half of that goes to Philabundance.
            </Body>
          </div>
          {/* Right: feature grid */}
          <div className="ep-feature-grid">
            {[
              { icon: "🏌️", title: "Great Courses", desc: "8 events per season across the best public and semi-private courses in the greater Philly area." },
              { icon: "🍺", title: "Post-Round Hangs", desc: "Watch parties, brewery outings, and always a plan for after. The hang is the product." },
              { icon: "🤝", title: "All Skill Levels", desc: "Net scoring levels the playing field. 60% join to meet new golfers. No gatekeeping." },
              { icon: "📍", title: "Rooted in Philly", desc: "Members from across Philadelphia, Delaware, and South Jersey. If you can make the drive, you're in range." },
            ].map((item, i) => (
              <div key={i} style={{ background: C.sand, borderRadius: "12px", padding: "18px" }}>
                <div aria-hidden="true" style={{ fontSize: "22px", marginBottom: "8px" }}>{item.icon}</div>
                <div style={{ fontFamily: "'Outfit'", fontSize: "15px", fontWeight: 700, color: C.green, marginBottom: "5px" }}>
                  {item.title}
                </div>
                <div style={{ fontFamily: "'DM Sans'", fontSize: "14px", color: C.silver, lineHeight: 1.6 }}>
                  {item.desc}
                </div>
              </div>
            ))}
          </div>
        </div>
      </Section>

      {/* JOIN */}
      <Section bg={C.sand} id="join">
        <SectionLabel>Get Involved</SectionLabel>
        <H2>Join the Electric Phactory.</H2>
        <Body>
          No dues. $5 per event entry. That's it. Here's how it works:
        </Body>
        <ol className="ep-steps">
          {JOIN_STEPS.map((s) => (
            <li key={s.n} style={{ background: C.cream, borderRadius: "12px", padding: "18px 20px" }}>
              <div aria-hidden="true" style={{
                fontFamily: "'Outfit'", fontSize: "14px", fontWeight: 800, color: C.cream, background: C.green,
                width: "28px", height: "28px", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: "10px",
              }}>{s.n}</div>
              <div style={{ fontFamily: "'Outfit'", fontSize: "16px", fontWeight: 700, color: C.green, marginBottom: "4px" }}>{s.t}</div>
              <div style={{ fontFamily: "'DM Sans'", fontSize: "14px", lineHeight: 1.6, color: C.silver }}>{s.d}</div>
            </li>
          ))}
        </ol>
        <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", marginTop: "24px" }}>
          <a href={UNKNOWN_GOLF} target="_blank" rel="noopener noreferrer" className="ep-btn ep-btn-primary">Find Us on Unknown Golf</a>
          <a href="#contact" className="ep-btn ep-btn-secondary">Ask a Question</a>
        </div>
      </Section>

      {/* THE COMPETITIVE SIDE / ROOST */}
      <Section bg={C.green}>
        <SectionLabel light>The Competitive Side</SectionLabel>
        <H2 light>A Roost since 2021.</H2>
        <Body light>
          A Roost is a local golf group that belongs to a national network of groups like ours. Each Roost runs its own events all year, and the best players from each compete against other Roosts at regional and national tournaments. We won the inaugural Roost Club Championship in 2022 and are three-time Northeast Regional winners. Our season-long points race, match play bracket, and marquee events give members something to chase all year.
        </Body>

        <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginTop: "8px", marginBottom: "24px" }}>
          {[
            { path: "Season Points Leader", reward: "Regional Team spot" },
            { path: "Match Play Champion", reward: "Regional Team spot" },
            { path: "Top performers at The Steeplechase", reward: "Final 2 Regional Team spots" },
            { path: "Regional Team wins", reward: "Roost Club Championship at Sweetens Cove" },
          ].map((p, i) => (
            <div key={i} className="ep-path-row" style={{ background: `${C.cream}10` }}>
              <span style={{ fontFamily: "'Outfit'", fontSize: "15px", fontWeight: 600, color: C.cream }}>
                {p.path}
              </span>
              <span style={{ fontFamily: "'DM Sans'", fontSize: "14px", color: C.cream }}>
                <span style={{ color: C.orange }}>→</span> {p.reward}
              </span>
            </div>
          ))}
        </div>

        {seasonOver && (
          <p style={{ fontFamily: "'DM Sans'", fontSize: "14px", color: `${C.cream}cc`, margin: "0 0 12px" }}>
            Marquee events from {SEASON}. 2027 dates will be posted with the schedule.
          </p>
        )}
        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          {specialEvents.map((e, i) => (
            <div key={i} style={{
              background: `${C.cream}10`, borderRadius: "12px", padding: "18px 20px",
              display: "flex", gap: "16px", alignItems: "flex-start",
              borderLeft: i === 0 ? `3px solid ${C.orange}` : `3px solid ${C.cream}30`,
            }}>
              <div style={{
                fontFamily: "'Outfit'", fontSize: "12px", fontWeight: 700,
                color: i === 0 ? C.orange : `${C.cream}b0`,
                minWidth: "64px", paddingTop: "2px", flexShrink: 0,
              }}>{e.date}</div>
              <div>
                <div style={{ fontFamily: "'Outfit'", fontSize: "16px", fontWeight: 700, color: C.cream, marginBottom: "4px" }}>
                  {e.name}
                </div>
                <div style={{ fontFamily: "'DM Sans'", fontSize: "14px", color: `${C.cream}cc`, lineHeight: 1.6 }}>
                  {e.sub}
                </div>
              </div>
            </div>
          ))}
        </div>

        <div style={{ marginTop: "20px" }}>
          <Link to="/matchplay" style={{
            fontFamily: "'Outfit'", fontWeight: 600, fontSize: "15px",
            color: C.orange, textDecoration: "none",
          }}>View Match Play bracket →</Link>
        </div>
      </Section>

      {/* REGION MAP */}
      <Section bg={C.sand}>
        <SectionLabel>Our Region</SectionLabel>
        <H2>Philadelphia, Delaware &amp; South Jersey.</H2>
        <Body>
          If you can make the drive and stay for a beer, you're in range.
        </Body>
        <div role="group" aria-label="Map of the Greater Philadelphia, Delaware, and South Jersey area where EP members live" style={{ borderRadius: "12px", overflow: "hidden", boxShadow: `0 2px 12px ${C.green}18` }}>
          <RegionMap />
        </div>
        <p style={{ fontFamily: "'DM Sans'", fontSize: "12px", color: C.silver, marginTop: "10px", textAlign: "center" }}>
          Green markers show where our crew is
        </p>
      </Section>

      {/* CONTACT */}
      <Section bg={C.cream} id="contact">
        <SectionLabel>Get in Touch</SectionLabel>
        <H2>Drop us a line.</H2>
        <Body>Questions about joining, events, or anything else? We read every message and reply by email.</Body>
        {contactStatus === "sent" ? (
          <div role="status" style={{
            background: `${C.green}12`, border: `1.5px solid ${C.green}25`,
            borderRadius: "12px", padding: "24px 28px",
            fontFamily: "'DM Sans'", fontSize: "16px", lineHeight: 1.75, color: C.green,
          }}>
            Thanks — we got your message and will reply by email.
          </div>
        ) : (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setContactStatus("sending");
              try {
                const res = await fetch(`${API}/contact`, {
                  method: "POST",
                  headers: { "content-type": "application/json" },
                  body: JSON.stringify({
                    ...contactForm,
                    elapsed: (Date.now() - contactMountedAt.current) / 1000,
                  }),
                });
                const data = await res.json();
                if (res.ok && data.success) {
                  setContactStatus("sent");
                } else {
                  setContactStatus("error");
                }
              } catch {
                setContactStatus("error");
              }
            }}
            style={{ maxWidth: "520px" }}
          >
            {/* Honeypot — hidden from real users */}
            <div style={{ position: "absolute", left: "-9999px" }} aria-hidden="true">
              <input
                type="text"
                name="company"
                value={contactForm.company}
                onChange={(e) => setContactForm(f => ({ ...f, company: e.target.value }))}
                tabIndex={-1}
                autoComplete="off"
              />
            </div>

            <Field id="contact-name" label="Name">
              <input
                id="contact-name"
                type="text"
                required
                maxLength={100}
                autoComplete="name"
                value={contactForm.name}
                onChange={(e) => setContactForm(f => ({ ...f, name: e.target.value }))}
                placeholder="Your name"
                style={inputStyle}
              />
            </Field>

            <Field id="contact-email" label="Email">
              <input
                id="contact-email"
                type="email"
                required
                maxLength={200}
                autoComplete="email"
                value={contactForm.email}
                onChange={(e) => setContactForm(f => ({ ...f, email: e.target.value }))}
                placeholder="you@example.com"
                style={inputStyle}
              />
            </Field>

            <Field id="contact-message" label="Message">
              <textarea
                id="contact-message"
                required
                minLength={10}
                maxLength={5000}
                rows={4}
                value={contactForm.message}
                onChange={(e) => setContactForm(f => ({ ...f, message: e.target.value }))}
                placeholder="What's on your mind?"
                style={{ ...inputStyle, lineHeight: 1.6, resize: "vertical" }}
              />
            </Field>

            {contactStatus === "error" && (
              <p role="alert" style={{ fontFamily: "'DM Sans'", fontSize: "14px", color: C.orangeDk, fontWeight: 600, margin: "0 0 16px" }}>
                Something went wrong — your message is still here, so please try again.
              </p>
            )}

            <button
              type="submit"
              disabled={contactStatus === "sending"}
              className="ep-btn ep-btn-primary"
            >
              {contactStatus === "sending" ? "Sending…" : "Send Message"}
            </button>
          </form>
        )}
      </Section>

      {/* FAQ */}
      <Section bg={C.sand} id="faq">
        <SectionLabel>Common Questions</SectionLabel>
        <H2>Frequently asked about the EP.</H2>
        <div style={{ display: "flex", flexDirection: "column", gap: "0" }}>
          {FAQS.map((item, i, arr) => (
            <div key={i} style={{
              borderBottom: i < arr.length - 1 ? `1px solid ${C.cream}` : "none",
              padding: "20px 0",
            }}>
              <h3 style={{
                fontFamily: "'Outfit'", fontSize: "16px", fontWeight: 700,
                color: C.green, margin: "0 0 8px",
              }}>{item.q}</h3>
              <div style={{
                fontFamily: "'DM Sans'", fontSize: "15px", lineHeight: 1.7,
                color: C.silver,
              }}>{item.a}</div>
            </div>
          ))}
        </div>
      </Section>

      </main>

      {/* FOOTER */}
      <footer style={{ background: C.deep, padding: "40px 32px 28px" }}>
        <div style={{ maxWidth: "1100px", margin: "0 auto" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "6px" }}>
            <img src="/logo.png" alt="" style={{ width: "26px", height: "26px", objectFit: "contain", opacity: 0.8 }} />
            <div style={{
              fontFamily: "'Outfit'", fontWeight: 800, fontSize: "15px",
              color: C.cream, letterSpacing: "0.04em",
            }}>ELECTRIC PHACTORY</div>
          </div>
          <div style={{
            fontFamily: "'Outfit'", fontSize: "12px", fontWeight: 500,
            color: C.orange, letterSpacing: "0.06em", marginBottom: "16px",
          }}>EST. 2021 · PHILADELPHIA, PA · DELAWARE · SOUTH JERSEY</div>
          <p style={{
            fontFamily: "'DM Sans'", fontSize: "14px", lineHeight: 1.7,
            color: `${C.cream}b0`, margin: "0 0 20px", maxWidth: "460px",
          }}>
            A Philadelphia golf group built on great courses, great people, and great post-round hangs. 335+ members across Philadelphia, Delaware, and South Jersey. A Roost — inaugural Roost Club Champions and three-time Northeast Regional winners.
          </p>
          <div style={{ display: "flex", gap: "24px", marginBottom: "20px", flexWrap: "wrap" }}>
            {[["Schedule", "#schedule"], ["Join", "#join"], ["FAQ", "#faq"], ["Contact", "#contact"]].map(([label, href]) => (
              <a key={label} href={href} style={{
                fontFamily: "'Outfit'", fontSize: "14px", fontWeight: 600,
                color: C.orange, textDecoration: "none",
              }}>{label}</a>
            ))}
            <Link to="/matchplay" style={{
              fontFamily: "'Outfit'", fontSize: "14px", fontWeight: 600,
              color: C.orange, textDecoration: "none",
            }}>Match Play</Link>
          </div>
          <div style={{ borderTop: `1px solid ${C.cream}20`, paddingTop: "14px" }}>
            <span style={{ fontFamily: "'DM Sans'", fontSize: "12px", color: `${C.cream}90` }}>
              © {SEASON} Electric Phactory · 50% of entry fees donated to Philabundance
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
