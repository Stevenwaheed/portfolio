"use client";

import React, { useState, useEffect, useRef, FormEvent } from "react";

// Types
interface Message {
  role: "user" | "bot";
  content: string;
}

export default function Home() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  // Chat State
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [hasGreeted, setHasGreeted] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState("");
  const [orbState, setOrbState] = useState<"idle" | "thinking" | "talking">("idle");
  const [isTyping, setIsTyping] = useState(false);
  
  // Projects State
  const [expandedProject, setExpandedProject] = useState<number | null>(null);

  const chatBodyRef = useRef<HTMLDivElement>(null);
  const orbRef = useRef<HTMLDivElement>(null);

  // Auto-scroll chat
  useEffect(() => {
    if (chatBodyRef.current) {
      chatBodyRef.current.scrollTop = chatBodyRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  // Orb parallax
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!orbRef.current) return;
      const x = (e.clientX / window.innerWidth - 0.5) * 14;
      const y = (e.clientY / window.innerHeight - 0.5) * 14;
      orbRef.current.style.transform = `rotateY(${x}deg) rotateX(${-y}deg)`;
    };
    document.addEventListener("mousemove", handleMouseMove);
    return () => document.removeEventListener("mousemove", handleMouseMove);
  }, []);

  // Background stars
  const [stars, setStars] = useState<{ left: string; top: string; delay: string; opacity: number }[]>([]);
  useEffect(() => {
    const count = window.innerWidth < 700 ? 40 : 90;
    const generated = Array.from({ length: count }).map(() => ({
      left: Math.random() * 100 + "%",
      top: Math.random() * 100 + "%",
      delay: Math.random() * 4 + "s",
      opacity: Math.random() * 0.6 + 0.1,
    }));
    setStars(generated);
  }, []);

  // Scroll Reveal
  useEffect(() => {
    const revealEls = document.querySelectorAll(".reveal");
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.15 }
    );
    revealEls.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  const openChat = () => {
    setIsChatOpen(true);
    if (!hasGreeted) {
      setHasGreeted(true);
      setMessages([
        {
          role: "bot",
          content: "Hey! I'm Byte 👋 — I live inside Steven's portfolio and I know his whole resume, projects, and stack. Type a question or hit the mic to talk to me.",
        },
      ]);
    }
  };

  const closeChat = () => {
    setIsChatOpen(false);
  };

  const sendMessage = async (text?: string) => {
    const msgText = text || inputText.trim();
    if (!msgText) return;

    setInputText("");
    setMessages((prev) => [...prev, { role: "user", content: msgText }]);
    
    setIsTyping(true);
    setOrbState("thinking");

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: msgText }),
      });
      const data = await res.json();
      const reply = data.reply || "Hmm, I lost my train of thought — mind asking that again?";
      
      setMessages((prev) => [...prev, { role: "bot", content: reply }]);
      speak(reply);
    } catch (err) {
      console.error(err);
      setMessages((prev) => [
        ...prev,
        { role: "bot", content: "My connection glitched. Try asking again, or email Steven directly." },
      ]);
      setOrbState("idle");
    } finally {
      setIsTyping(false);
    }
  };

  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    sendMessage();
  };

  const speak = (text: string) => {
    if (!("speechSynthesis" in window)) {
      setOrbState("idle");
      return;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.rate = 1.02;
    utter.pitch = 1.05;
    utter.onstart = () => setOrbState("talking");
    utter.onend = () => setOrbState("idle");
    utter.onerror = () => setOrbState("idle");
    window.speechSynthesis.speak(utter);
  };

  const projects = [
    {
      year: "Sep 2025–Present",
      title: "Knowrithm",
      shortDesc: "A multi-LLM AI agent platform allowing businesses to connect OpenAI, Anthropic, Gemini, or Mistral keys to grounded conversational agents.",
      longDesc: "Independently built the full stack: data ingestion/RAG layer, PostgreSQL/pgvector semantic search, model-routing layer, and native Python & TypeScript SDKs. Self-hosted on personal infrastructure via Docker, MinIO, and Grafana/Loki.",
      url: "knowrithm.org",
      tags: ["FastAPI", "LangChain", "pgvector"]
    },
    {
      year: "Jan 2026–Present",
      title: "Prompt2DB",
      shortDesc: "Co-building an AI system that converts natural-language instructions into database schemas, migrations, and mock data.",
      longDesc: "Owning the FastAPI backend and async processing layer, offloading schema generation and multi-table evaluation to Celery/Redis task queues to keep API responses under 300ms. Containerized the system with Docker Compose.",
      url: "api.prompt2db.com",
      tags: ["FastAPI", "Celery", "Redis"]
    },
    {
      year: "Feb 2026–Present",
      title: "Orihist Pipeline",
      shortDesc: "Building the podcast-generation pipeline for Orihist, an AI video and podcast creation platform.",
      longDesc: "Developing the backend service that turns generated scripts into multi-speaker audio output, utilizing Python and various audio/script processing pipelines.",
      url: "orihist.com",
      tags: ["Python", "Audio Processing"]
    },
    {
      year: "2025",
      title: "AI Auto-Responder",
      shortDesc: "Production auto-responder for Facebook & Instagram DMs, wired through Meta's webhook system and Gemini 2.0 Flash.",
      longDesc: "Built to handle strict Meta Graph API timeout windows. Uses FastAPI to instantly ack webhooks, then pushes tasks to Celery. Gemini 2.0 Flash generation and conversation state run out of Redis to prevent DB bottlenecks.",
      url: "auto-reply.knowrithm.org",
      tags: ["FastAPI", "Gemini", "Redis"]
    },
    {
      year: "2025",
      title: "Social Media Middleware",
      shortDesc: "Cross-platform post publishing & scheduling for Facebook, Instagram, YouTube, and TikTok, built on a clean platform-adapter pattern.",
      longDesc: "Engineered using an Adapter Pattern to unify YouTube, TikTok, Facebook, and Instagram APIs. Complex media downloads, OAuth token refreshes, and delayed scheduling are orchestrated automatically via Celery ETA tasks.",
      url: "middleware.knowrithm.org",
      tags: ["Celery", "Python", "Adapters"]
    }
  ];

  return (
    <>
      <div className="stars" id="stars">
        {stars.map((s, i) => (
          <span key={i} style={{ left: s.left, top: s.top, animationDelay: s.delay, opacity: s.opacity }}></span>
        ))}
      </div>

      <nav>
        <div className="nav-mark">STEVEN.SAAD</div>
        
        {/* Desktop Links */}
        <div className="nav-links">
          <a href="#about">About</a>
          <a href="#skills">Skills</a>
          <a href="#experience">Experience</a>
          <a href="#projects">Projects</a>
          <a href="#achievements">Achievements</a>
          <a href="#contact">Contact</a>
        </div>
        
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <button className="btn btn-ghost hidden-mobile" style={{ padding: "9px 18px", fontSize: "13px" }} onClick={openChat}>
            Chat with Byte
          </button>
          {/* Hamburger Menu */}
          <button className="nav-hamburger" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
            {isMobileMenuOpen ? "✕" : "☰"}
          </button>
        </div>
      </nav>

      {/* Mobile Menu Overlay */}
      <div className={`nav-links-mobile ${isMobileMenuOpen ? "open" : ""}`}>
        <a href="#about" onClick={() => setIsMobileMenuOpen(false)}>About</a>
        <a href="#skills" onClick={() => setIsMobileMenuOpen(false)}>Skills</a>
        <a href="#experience" onClick={() => setIsMobileMenuOpen(false)}>Experience</a>
        <a href="#projects" onClick={() => setIsMobileMenuOpen(false)}>Projects</a>
        <a href="#achievements" onClick={() => setIsMobileMenuOpen(false)}>Achievements</a>
        <a href="#contact" onClick={() => setIsMobileMenuOpen(false)}>Contact</a>
        <button className="btn btn-ghost" style={{ marginTop: "16px" }} onClick={() => { setIsMobileMenuOpen(false); openChat(); }}>
          Chat with Byte
        </button>
      </div>

      {/* HERO */}
      <header className="hero">
        <div className="eyebrow">Assiut, Egypt · BACKEND ENGINEER — AI &amp; LLM SYSTEMS</div>
        <div className="orb-stage">
          <div className="ring"></div>
          <div className="ring r2"></div>
          <div id="byte-orb" className={`byte-orb ${orbState}`} onClick={openChat} ref={orbRef}>
            <div className="eyes">
              <div className="eye"></div>
              <div className="eye"></div>
            </div>
            <div className="mouth"></div>
          </div>
        </div>
        <h1 className="title">
          Steven Waheed Saad<br />
          <span className="accent">builds AI that talks back.</span>
        </h1>
        <p className="subtitle">
          I design and ship conversational agents, RAG pipelines, and the backend systems that carry them — currently at Aqary International Group, and on a handful of ventures of my own.
        </p>
        <div className="hero-cta">
          <button className="btn btn-primary" onClick={openChat}>
            💬 Talk to Byte, my AI
          </button>
          <a href="#projects" className="btn btn-ghost">
            See the work
          </a>
        </div>
        <div className="scroll-hint">
          <span>SCROLL</span>
          <span className="line"></span>
        </div>
      </header>

      <main className="wrap">
        {/* ABOUT */}
        <section id="about">
          <div className="section-head reveal">
            <div className="eyebrow-sm">01 · About</div>
            <h2 className="section-title">The short version</h2>
          </div>
          <div className="about-grid reveal">
            <div className="about-text">
              <p><strong>Three-plus years</strong> turning language models into things that actually run in production — not demos. My days split between LLM orchestration (LangChain, GPT-4, Gemini), the RAG and vector-search layers underneath, and the FastAPI/Flask backbones that keep it all fast under real traffic.</p>
              <p>At <strong>Aqary International Group</strong> I contribute to the core internal CRM and HR platforms, and own the company's AI-driven lead automation — building LangChain conversational agents and pgvector RAG pipelines.</p>
              <p>Outside the day job, I independently designed, built, and operate <strong>Knowrithm</strong> (a multi-LLM AI agent platform) and freelance on backend systems like e-banking platforms and podcast-generation pipelines for <strong>Orihist</strong>.</p>
              <div style={{ marginTop: '24px' }}>
                <a href="/Steven_Saad_Resume.pdf" target="_blank" className="btn btn-ghost" style={{ padding: "8px 16px", fontSize: "13px" }}>📄 View Resume</a>
              </div>
            </div>
            <div className="fact-list">
              <div className="fact">
                <span className="fact-k">location</span>
                <span className="fact-v">Assiut, Egypt</span>
              </div>
              <div className="fact">
                <span className="fact-k">role</span>
                <span className="fact-v">Backend Engineer — AI &amp; LLM Systems</span>
              </div>
              <div className="fact">
                <span className="fact-k">current</span>
                <span className="fact-v">Aqary International Group</span>
              </div>
              <div className="fact">
                <span className="fact-k">education</span>
                <span className="fact-v">B.Sc. CS, Assiut University</span>
              </div>
              <div className="fact">
                <span className="fact-k">honors</span>
                <span className="fact-v">Summa Cum Laude · 3.5/4.0</span>
              </div>
              <div className="fact">
                <span className="fact-k">languages</span>
                <span className="fact-v">English, Arabic (native)</span>
              </div>
              <div className="fact">
                <span className="fact-k">email</span>
                <span className="fact-v">stevesaad35@gmail.com</span>
              </div>
              <div className="fact">
                <span className="fact-k">phone</span>
                <span className="fact-v">+201278033567</span>
              </div>
            </div>
          </div>
        </section>

        {/* SKILLS */}
        <section id="skills">
          <div className="section-head reveal">
            <div className="eyebrow-sm">02 · Skills</div>
            <h2 className="section-title">The stack behind the agents</h2>
          </div>
          <div className="skills-wrap reveal">
            <div className="skill-card">
              <h3>Backend &amp; APIs</h3>
              <div className="tag-row">
                <span className="tag">Python</span>
                <span className="tag">FastAPI</span>
                <span className="tag">Flask</span>
                <span className="tag">Celery</span>
                <span className="tag">RESTful APIs</span>
                <span className="tag">Pydantic</span>
              </div>
            </div>
            <div className="skill-card">
              <h3>Databases &amp; Caching</h3>
              <div className="tag-row">
                <span className="tag">PostgreSQL</span>
                <span className="tag">MySQL</span>
                <span className="tag">Redis</span>
                <span className="tag">SQLAlchemy</span>
                <span className="tag">Query Optimization</span>
              </div>
            </div>
            <div className="skill-card">
              <h3>AI &amp; LLM Systems</h3>
              <div className="tag-row">
                <span className="tag">LangChain</span>
                <span className="tag">GPT-4 / Gemini</span>
                <span className="tag">RAG &amp; Memory</span>
                <span className="tag">Prompt Engineering</span>
              </div>
            </div>
            <div className="skill-card">
              <h3>NLP &amp; Search</h3>
              <div className="tag-row">
                <span className="tag">pgvector</span>
                <span className="tag">HF Transformers</span>
                <span className="tag">Semantic Search</span>
                <span className="tag">Text Classification</span>
              </div>
            </div>
            <div className="skill-card">
              <h3>Infrastructure</h3>
              <div className="tag-row">
                <span className="tag">Docker / Compose</span>
                <span className="tag">Linux Admin</span>
                <span className="tag">MinIO (S3)</span>
                <span className="tag">Grafana + Loki</span>
                <span className="tag">GitHub Actions</span>
              </div>
            </div>
            <div className="skill-card">
              <h3>Integrations &amp; Auth</h3>
              <div className="tag-row">
                <span className="tag">Zoho CRM API</span>
                <span className="tag">XML Feeds</span>
                <span className="tag">Meta Graph API</span>
                <span className="tag">JWT / OAuth 2.0</span>
                <span className="tag">RBAC</span>
              </div>
            </div>
          </div>
        </section>

        {/* EXPERIENCE */}
        <section id="experience">
          <div className="section-head reveal">
            <div className="eyebrow-sm">03 · Experience</div>
            <h2 className="section-title">Where the work happened</h2>
          </div>
          <div className="terminal reveal">
            <div className="terminal-bar">
              <span></span>
              <span></span>
              <span></span>
              <span className="path">~/steven/career-log</span>
            </div>
            <div className="terminal-body">
              <div className="job">
                <div className="job-head">
                  <div className="job-role">
                    <span className="prompt">$</span> Backend &amp; AI Engineer · Aqary International Group
                  </div>
                  <div className="job-meta">Jan 2024 — Present · Hybrid — Abu Dhabi, UAE</div>
                </div>
                <ul>
                  <li>Contribute to the backend team building ListCRM and List HRMS, developing REST APIs and data models.</li>
                  <li>Optimized PostgreSQL/MySQL queries by eliminating N+1 patterns through SQLAlchemy eager loading, reducing API response times by ~35%.</li>
                  <li>Built Zoho CRM integrations and bi-directional data sync pipelines for large-scale XML/REST property feeds (Bayut, Property Finder).</li>
                  <li>Implemented JWT-based authentication with refresh token rotation, OAuth 2.0, and RBAC across clients.</li>
                  <li>Designed a LangChain conversational agent for WhatsApp lead handling with multi-turn memory and tool-calling.</li>
                  <li>Built a RAG pipeline using pgvector for chunking and embedding property documents to reduce hallucinations.</li>
                  <li>Deployed Hugging Face Transformer inference pipelines for sentiment analysis and listing classification.</li>
                </ul>
              </div>
              <div className="job">
                <div className="job-head">
                  <div className="job-role">
                    <span className="prompt">$</span> Freelance Backend Developer · Self-Employed
                  </div>
                  <div className="job-meta">Jun 2025 — Present · Remote (Egypt)</div>
                </div>
                <ul>
                  <li>Built a production-style e-banking backend with Flask and PostgreSQL handling account transfers and 1,000+ daily telemetry operations.</li>
                  <li>Designed an asynchronous task-processing layer with Celery and Redis to isolate report generation, keeping API responses under 200ms.</li>
                  <li>Built a B2B purchase-order management platform with hierarchical approval workflows via REST APIs.</li>
                  <li>Wrote automated test suites with pytest and set up GitHub Actions CI pipelines for continuous testing.</li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* PROJECTS */}
        <section id="projects">
          <div className="section-head reveal">
            <div className="eyebrow-sm">04 · Projects</div>
            <h2 className="section-title">Things I&apos;ve built end to end</h2>
          </div>
          <div className="project-grid reveal">
            {projects.map((p, i) => (
              <div key={i} className="pcard" onClick={() => setExpandedProject(expandedProject === i ? null : i)}>
                <div className="pnum">{p.year}</div>
                <h3>{p.title}</h3>
                <p>{p.shortDesc}</p>
                
                {expandedProject === i && (
                  <div className="pcard-expanded">
                    <p>{p.longDesc}</p>
                    <a href={`https://${p.url}`} target="_blank" rel="noopener noreferrer" className="pcard-link" onClick={e => e.stopPropagation()}>
                      🔗 {p.url}
                    </a>
                  </div>
                )}
                
                <div className="tag-row">
                  {p.tags.map(t => <span key={t} className="tag">{t}</span>)}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ACHIEVEMENTS */}
        <section id="achievements">
          <div className="section-head reveal">
            <div className="eyebrow-sm">05 · Achievements</div>
            <h2 className="section-title">Hackathons &amp; competitions</h2>
          </div>
          <div className="badge-row reveal">
            <div className="badge">
              <div className="medal">1st</div>
              <p><strong>Smart Identity Hackathon</strong>Smart Identity Track</p>
            </div>
            <div className="badge">
              <div className="medal">2nd</div>
              <p><strong>Google Solution Challenge</strong>Global hackathon</p>
            </div>
            <div className="badge">
              <div className="medal">3rd</div>
              <p><strong>Solve X Hackathon</strong>Biological Science Track</p>
            </div>
            <div className="badge">
              <div className="medal">T15</div>
              <p><strong>ISEIC</strong>International Software Competition, Finalist</p>
            </div>
          </div>
        </section>

        {/* CONTACT */}
        <section id="contact">
          <div className="contact-box reveal">
            <h2>Building something with LLMs?</h2>
            <p>I&apos;m always up for interesting AI/backend problems — or just talk to Byte below, he knows my whole resume.</p>
            <div className="contact-links">
              <a className="btn btn-primary" href="mailto:stevesaad35@gmail.com">
                Email me
              </a>
              <a className="btn btn-ghost" href="https://linkedin.com/in/stevensaad11" target="_blank" rel="noopener noreferrer">
                LinkedIn
              </a>
              <a className="btn btn-ghost" href="https://github.com/Stevenwaheed" target="_blank" rel="noopener noreferrer">
                GitHub
              </a>
            </div>
          </div>
        </section>
      </main>

      <footer>© 2026 Steven Waheed Saad · Assiut, Egypt · built with an AI agent, naturally</footer>

      {/* CHAT WIDGET */}
      <button className="chat-toggle" onClick={openChat} aria-label="Chat with Byte" style={{ display: isChatOpen ? "none" : "flex" }}>
        <div className="chat-dot"></div>
        <div className="mini-eyes">
          <span></span>
          <span></span>
        </div>
      </button>

      <div className={`chat-panel ${isChatOpen ? "open" : ""}`} role="dialog" aria-label="Chat with Byte">
        <div className="chat-head">
          <div className="mini-orb"></div>
          <div className="who">
            <strong>Byte</strong>
            <span>Steven&apos;s AI guide · online</span>
          </div>
          <button onClick={closeChat} aria-label="Close chat">✕</button>
        </div>
        
        <div className="chat-body" ref={chatBodyRef}>
          {messages.map((m, i) => (
            <div key={i} className={`msg ${m.role}`}>
              {m.content}
            </div>
          ))}
          {isTyping && (
            <div className="msg bot typing">
              <span></span>
              <span></span>
              <span></span>
            </div>
          )}
        </div>

        {messages.length <= 1 && (
          <div className="chat-suggest">
            <button className="chip" onClick={() => sendMessage("What does Steven do at Aqary?")}>What does Steven do at Aqary?</button>
            <button className="chip" onClick={() => sendMessage("Tell me about Knowrithm")}>Tell me about Knowrithm</button>
            <button className="chip" onClick={() => sendMessage("What's his tech stack?")}>What&apos;s his tech stack?</button>
          </div>
        )}

        <form className="chat-input-row" onSubmit={handleFormSubmit}>
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Ask Byte about Steven…"
          />
          <button type="submit" className="icon-btn send" aria-label="Send message">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="22" y1="2" x2="11" y2="13" />
              <polygon points="22 2 15 22 11 13 2 9 22 2" />
            </svg>
          </button>
        </form>
      </div>
    </>
  );
}
