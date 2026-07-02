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
      year: "2024–2025",
      title: "Knowrithm",
      shortDesc: "Enterprise multi-tenant AI agent platform, with type-safe Python & TypeScript SDKs and an admin CLI — cutting developer integration time by 60%.",
      longDesc: "Enterprise architecture built with Flask, PostgreSQL, and Redis. Features a multi-tenant data isolation model and a 5-tier Celery priority queue for handling massive jobs like website crawling and OCR document parsing without blocking the main event loop.",
      url: "knowrithm.org",
      tags: ["Python", "TypeScript", "Next.js"]
    },
    {
      year: "2024",
      title: "Prompt2DB",
      shortDesc: "Converts natural-language instructions into compiled database schemas and mock data, via a multi-agent architecture with HITL checkpoints and SSE streaming.",
      longDesc: "Backend orchestrated with FastAPI, Celery, and Redis for async LLM generation. Utilizes a multi-agent design with Human-in-the-Loop checkpoints and real-time Server-Sent Events (SSE) streaming back to a React frontend.",
      url: "api.prompt2db.com",
      tags: ["FastAPI", "Celery", "Redis"]
    },
    {
      year: "2025",
      title: "AI Auto-Responder",
      shortDesc: "Production auto-responder for Facebook & Instagram DMs, wired through Meta's webhook system and Gemini 2.0 Flash for the SteFee Podcast page.",
      longDesc: "Built to handle strict Meta Graph API timeout windows. Uses FastAPI to instantly ack webhooks, then pushes tasks to Celery. Gemini 2.0 Flash generation and conversation state run entirely out of Redis to prevent DB bottlenecks.",
      url: "auto-reply.knowrithm.org",
      tags: ["FastAPI", "Gemini", "PostgreSQL"]
    },
    {
      year: "2025",
      title: "Social Media Middleware",
      shortDesc: "Cross-platform post publishing & scheduling for Facebook, Instagram, YouTube, and TikTok, built on a clean platform-adapter pattern.",
      longDesc: "Engineered using an Adapter Pattern to unify YouTube, TikTok, Facebook, and Instagram APIs. Complex media downloads, OAuth token refreshes, and delayed scheduling are orchestrated automatically via Celery ETA tasks.",
      url: "middleware.knowrithm.org",
      tags: ["Celery", "Python", "Adapters"]
    },
    {
      year: "2025",
      title: "Visionary",
      shortDesc: "Frontend UI for AI video/image generation workflows with badge, spinner, and progress step pipelines.",
      longDesc: "React and TypeScript frontend that gracefully handles long-running generation tasks via active polling pipelines. Features custom UI components like Job Drawers and Step Pipelines.",
      url: "visionary.orihist.com",
      tags: ["React", "TypeScript", "Tailwind"]
    },
    {
      year: "Ongoing",
      title: "Speak English with SteFee",
      shortDesc: "Co-hosted English-learning podcast with an automated content pipeline — Veo/Google Flow video prompts and platform-tuned copy for every episode.",
      longDesc: "An automated pipeline that dramatically reduces content production time. Utilizes LLMs and Veo/Google Flow to procedurally generate video scripts, visual prompts, and platform-specific social media copy.",
      url: "orihist.com",
      tags: ["Content Automation", "Veo"]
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
        <div className="eyebrow">Abu Dhabi, UAE · AI &amp; LLM Engineer</div>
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
              <p><strong>Three-plus years</strong> turning language models into things that actually run in production — not demos. My days split between LLM orchestration (LangChain, GPT-4, Gemini), the RAG and vector-search layers underneath, and the FastAPI/Django backbones that keep it all fast under real traffic.</p>
              <p>At <strong>Aqary International Group</strong> I architect the conversational AI and semantic search that power real-estate lead handling across WhatsApp — agents that remember context, retrieve the right property documents, and hand off cleanly when they should.</p>
              <p>Outside the day job, I freelance on backend and AI systems, and co-host <strong>Speak English with SteFee</strong>, an English-learning podcast — which is exactly why I've also automated most of its content pipeline.</p>
              <div style={{ marginTop: '24px' }}>
                <a href="/Steven_Saad_AI_Engineer_Resume.pdf" target="_blank" className="btn btn-ghost" style={{ padding: "8px 16px", fontSize: "13px" }}>📄 View AI Engineer CV</a>
              </div>
            </div>
            <div className="fact-list">
              <div className="fact">
                <span className="fact-k">location</span>
                <span className="fact-v">Abu Dhabi, UAE</span>
              </div>
              <div className="fact">
                <span className="fact-k">role</span>
                <span className="fact-v">AI/LLM Engineer &amp; Backend Developer</span>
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
                <span className="fact-k">contact</span>
                <span className="fact-v">stevesaad35@gmail.com</span>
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
              <h3>Generative AI &amp; LLMs</h3>
              <div className="tag-row">
                <span className="tag">LangChain</span>
                <span className="tag">GPT-4</span>
                <span className="tag">Gemini</span>
                <span className="tag">LlamaIndex</span>
                <span className="tag">RAG</span>
                <span className="tag">Prompt Engineering</span>
              </div>
            </div>
            <div className="skill-card">
              <h3>NLP &amp; Machine Learning</h3>
              <div className="tag-row">
                <span className="tag">HF Transformers</span>
                <span className="tag">Sentiment Analysis</span>
                <span className="tag">Text Classification</span>
                <span className="tag">Recommenders</span>
              </div>
            </div>
            <div className="skill-card">
              <h3>Vector Search</h3>
              <div className="tag-row">
                <span className="tag">pgvector</span>
                <span className="tag">ChromaDB</span>
                <span className="tag">Pinecone</span>
                <span className="tag">text-embedding-3</span>
              </div>
            </div>
            <div className="skill-card">
              <h3>Core Backend</h3>
              <div className="tag-row">
                <span className="tag">Python</span>
                <span className="tag">FastAPI</span>
                <span className="tag">Django</span>
                <span className="tag">Flask</span>
                <span className="tag">Celery</span>
                <span className="tag">Redis</span>
                <span className="tag">PostgreSQL</span>
              </div>
            </div>
            <div className="skill-card">
              <h3>Cloud &amp; DevOps</h3>
              <div className="tag-row">
                <span className="tag">AWS</span>
                <span className="tag">Azure</span>
                <span className="tag">Docker</span>
                <span className="tag">Kubernetes</span>
                <span className="tag">CI/CD</span>
              </div>
            </div>
            <div className="skill-card">
              <h3>Auth &amp; Security</h3>
              <div className="tag-row">
                <span className="tag">JWT</span>
                <span className="tag">OAuth 2.0</span>
                <span className="tag">RBAC</span>
                <span className="tag">Rate Limiting</span>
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
                  <div className="job-meta">Jan 2024 — Present · Abu Dhabi</div>
                </div>
                <ul>
                  <li>Built conversational agents in LangChain handling multi-turn WhatsApp lead conversations with tool-calling and memory.</li>
                  <li>Shipped RAG pipelines over pgvector for property-document retrieval, cutting hallucinations.</li>
                  <li>Deployed Hugging Face pipelines for sentiment analysis and multi-label listing classification.</li>
                  <li>Replaced keyword search with OpenAI-embedding semantic search for property matching.</li>
                  <li>Optimized FastAPI/Django services and Redis caching — 35% faster response times at scale.</li>
                </ul>
              </div>
              <div className="job">
                <div className="job-head">
                  <div className="job-role">
                    <span className="prompt">$</span> Freelance AI &amp; Backend Developer · Self-employed
                  </div>
                  <div className="job-meta">Dec 2024 — Present · Remote</div>
                </div>
                <ul>
                  <li>Built Prompt2DB — natural language to production database schema, migrations, and seed data.</li>
                  <li>Ran provider-agnostic prompt chains over OpenRouter for model-flexible orchestration.</li>
                  <li>Offloaded LLM generation to async Celery/Redis queues, keeping endpoints under 300ms.</li>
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

      <footer>© 2026 Steven Waheed Saad · Abu Dhabi, UAE · built with an AI agent, naturally</footer>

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
