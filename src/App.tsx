import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Github, 
  Linkedin, 
  Twitter, 
  Mail, 
  ExternalLink, 
  ChevronRight, 
  MessageSquare, 
  X, 
  Send,
  Code2,
  Cpu,
  Globe,
  ArrowUpRight,
  Terminal,
  User,
  Briefcase,
  Layers,
  MessageCircle,
  Sun,
  Moon
} from 'lucide-react';
import { resumeData } from './resumeData';
import { askAboutResume } from './services/geminiService';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const SectionHeading = ({ children, number }: { children: React.ReactNode; number: string }) => (
  <div className="flex items-baseline gap-4 mb-12">
    <span className="font-mono text-sm text-accent/60">{number}</span>
    <h2 className="text-4xl md:text-5xl font-display font-medium tracking-tight">{children}</h2>
  </div>
);

const ThemeToggle = () => {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const theme = localStorage.getItem('theme');
    if (theme === 'dark') {
      setIsDark(true);
      document.documentElement.classList.add('dark');
    }
  }, []);

  const toggle = () => {
    const next = !isDark;
    setIsDark(next);
    if (next) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  };

  return (
    <button
      onClick={toggle}
      className="p-2 rounded-full bg-paper border border-black/5 hover:bg-black/5 transition-colors"
      aria-label="Toggle theme"
    >
      {isDark ? <Sun size={20} className="text-amber-400" /> : <Moon size={20} className="text-indigo-600" />}
    </button>
  );
};

const ChatWidget = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<{ role: 'user' | 'ai'; text: string }[]>([
    { role: 'ai', text: `Hi! I'm ${resumeData.name}'s AI assistant. Ask me anything about their experience!` }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;
    
    const userMsg = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setIsLoading(true);

    const aiResponse = await askAboutResume(userMsg);
    setMessages(prev => [...prev, { role: 'ai', text: aiResponse }]);
    setIsLoading(false);
  };

  return (
    <div className="fixed bottom-8 right-8 z-50">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="absolute bottom-20 right-0 w-[350px] h-[500px] bg-white rounded-2xl shadow-2xl border border-black/5 flex flex-col overflow-hidden"
          >
            <div className="p-4 bg-ink text-white flex justify-between items-center">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
                <span className="font-medium text-sm">AI Assistant</span>
              </div>
              <button onClick={() => setIsOpen(false)} className="hover:opacity-70 transition-opacity">
                <X size={18} />
              </button>
            </div>
            
            <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4 bg-paper/50">
              {messages.map((msg, i) => (
                <div key={i} className={cn("flex", msg.role === 'user' ? "justify-end" : "justify-start")}>
                  <div className={cn(
                    "max-w-[80%] p-3 rounded-2xl text-sm",
                    msg.role === 'user' ? "bg-accent text-white rounded-tr-none" : "bg-white border border-black/5 rounded-tl-none"
                  )}>
                    {msg.text}
                  </div>
                </div>
              ))}
              {isLoading && (
                <div className="flex justify-start">
                  <div className="bg-white border border-black/5 p-3 rounded-2xl rounded-tl-none flex gap-1">
                    <div className="w-1 h-1 bg-ink/30 rounded-full animate-bounce" />
                    <div className="w-1 h-1 bg-ink/30 rounded-full animate-bounce [animation-delay:0.2s]" />
                    <div className="w-1 h-1 bg-ink/30 rounded-full animate-bounce [animation-delay:0.4s]" />
                  </div>
                </div>
              )}
            </div>

            <div className="p-4 bg-white border-t border-black/5 flex gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                placeholder="Ask a question..."
                className="flex-1 bg-paper border-none rounded-full px-4 py-2 text-sm focus:ring-2 focus:ring-accent/20 outline-none"
              />
              <button 
                onClick={handleSend}
                disabled={isLoading}
                className="w-10 h-10 bg-ink text-white rounded-full flex items-center justify-center hover:scale-105 transition-transform disabled:opacity-50"
              >
                <Send size={16} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(!isOpen)}
        className="w-14 h-14 bg-ink text-white rounded-full shadow-xl flex items-center justify-center hover:bg-ink/90 transition-colors"
      >
        {isOpen ? <X size={24} /> : <MessageSquare size={24} />}
      </motion.button>
    </div>
  );
};

const CommentSection = () => {
  const [comments, setComments] = useState<{ id: number; name: string; content: string; created_at: string }[]>([]);
  const [name, setName] = useState('');
  const [content, setContent] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchComments();
  }, []);

  const fetchComments = async () => {
    try {
      const res = await fetch('/api/comments');
      const data = await res.json();
      setComments(data);
    } catch (err) {
      console.error("Failed to fetch comments", err);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !content) return;
    setIsSubmitting(true);
    try {
      const res = await fetch('/api/comments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, content })
      });
      if (res.ok) {
        setName('');
        setContent('');
        fetchComments();
      }
    } catch (err) {
      console.error("Failed to post comment", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      <form onSubmit={handleSubmit} className="space-y-4 bg-white p-6 rounded-3xl border border-black/5 shadow-sm">
        <h3 className="text-xl font-bold flex items-center gap-2">
          <MessageCircle size={20} className="text-accent" />
          Leave a Comment
        </h3>
        <div className="space-y-4">
          <input
            type="text"
            placeholder="Your Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full bg-paper border-none rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-accent/20 outline-none"
            required
          />
          <textarea
            placeholder="Share your thoughts..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="w-full bg-paper border-none rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-accent/20 outline-none min-h-[100px]"
            required
          />
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3 bg-ink text-white rounded-xl font-bold hover:bg-ink/90 transition-colors disabled:opacity-50"
          >
            {isSubmitting ? 'Posting...' : 'Post Comment'}
          </button>
        </div>
      </form>

      <div className="space-y-4">
        {comments.map((comment) => (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            key={comment.id}
            className="p-6 bg-white rounded-3xl border border-black/5 shadow-sm"
          >
            <div className="flex justify-between items-start mb-2">
              <span className="font-bold text-ink">{comment.name}</span>
              <span className="text-xs text-ink/40 font-mono">
                {new Date(comment.created_at).toLocaleDateString()}
              </span>
            </div>
            <p className="text-ink/70 text-sm leading-relaxed">{comment.content}</p>
          </motion.div>
        ))}
        {comments.length === 0 && (
          <p className="text-center text-ink/40 py-8 italic">No comments yet. Be the first to say something!</p>
        )}
      </div>
    </div>
  );
};

export default function App() {
  return (
    <div className="min-h-screen font-sans selection:bg-accent/20">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 w-full z-40 bg-paper/80 backdrop-blur-md border-b border-black/5">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <span className="font-display text-xl font-bold tracking-tight flex items-center gap-2">
            <div className="w-8 h-8 bg-ink text-white rounded-lg flex items-center justify-center text-xs">SA</div>
            {resumeData.name}
          </span>
          <div className="hidden md:flex items-center gap-8 text-sm font-medium uppercase tracking-widest opacity-60">
            <a href="#about" className="hover:text-accent transition-colors">About</a>
            <a href="#experience" className="hover:text-accent transition-colors">Experience</a>
            <a href="#skills" className="hover:text-accent transition-colors">Expertise</a>
            <a href="#projects" className="hover:text-accent transition-colors">Projects</a>
            <a href="#comments" className="hover:text-accent transition-colors">Comments</a>
            <a href="#contact" className="hover:text-accent transition-colors">Contact</a>
          </div>
          <div className="flex items-center gap-4">
            <ThemeToggle />
            <a 
              href="#contact"
              className="px-5 py-2 bg-ink text-white rounded-full text-sm font-medium hover:scale-105 transition-transform"
            >
              Connect
            </a>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-6 pt-32 pb-20">
        {/* Hero Section */}
        <section id="about" className="min-h-[70vh] flex flex-col justify-center mb-32">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          >
            <span className="font-mono text-accent text-sm uppercase tracking-widest mb-6 block">
              Associate Web Developer @ Infotact
            </span>
            <h1 className="text-[12vw] md:text-[8vw] font-display font-medium leading-[0.9] tracking-tighter mb-8">
              {resumeData.name.split(' ')[0]}<br />
              <span className="italic text-accent">{resumeData.name.split(' ')[1]}</span>
            </h1>
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-8">
              <div className="flex flex-col md:flex-row items-center gap-8">
                <motion.div 
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.2 }}
                  className="w-32 h-32 md:w-40 md:h-40 rounded-full overflow-hidden border-4 border-white shadow-2xl flex-shrink-0"
                >
                  <img 
                    src={(resumeData as any).profileImage} 
                    alt={resumeData.name}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                </motion.div>
                <p className="max-w-xl text-xl md:text-2xl text-ink/60 font-light leading-relaxed text-balance">
                  {resumeData.summary}
                </p>
              </div>
              <div className="flex gap-4">
                <a href={resumeData.social.github} className="w-12 h-12 rounded-full border border-black/10 flex items-center justify-center hover:bg-ink hover:text-white transition-all">
                  <Github size={20} />
                </a>
                <a href={resumeData.social.linkedin} className="w-12 h-12 rounded-full border border-black/10 flex items-center justify-center hover:bg-ink hover:text-white transition-all">
                  <Linkedin size={20} />
                </a>
                <a href={resumeData.social.twitter} className="w-12 h-12 rounded-full border border-black/10 flex items-center justify-center hover:bg-ink hover:text-white transition-all">
                  <Twitter size={20} />
                </a>
              </div>
            </div>
          </motion.div>
        </section>

        {/* Experience Section */}
        <section id="experience" className="mb-40">
          <SectionHeading number="01">Experience</SectionHeading>
          <div className="space-y-12">
            {resumeData.experience.map((exp, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                className="group grid grid-cols-1 md:grid-cols-[1fr_2fr] gap-4 md:gap-12 pb-12 border-b border-black/5 last:border-0"
              >
                <div className="space-y-1">
                  <span className="font-mono text-sm text-ink/40">{exp.period}</span>
                  <h3 className="text-xl font-bold">{exp.company}</h3>
                  <p className="text-accent font-medium">{exp.role}</p>
                </div>
                <div className="space-y-6">
                  <p className="text-lg text-ink/70 leading-relaxed">
                    {exp.description}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {exp.technologies.map((tech, j) => (
                      <span key={j} className="px-3 py-1 bg-paper border border-black/5 rounded-full text-xs font-medium text-ink/60">
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Skills Section */}
        <section id="skills" className="mb-40">
          <SectionHeading number="02">Expertise</SectionHeading>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-8 bg-white rounded-3xl border border-black/5 space-y-6 shadow-sm">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center">
                  <Globe size={24} />
                </div>
                <h3 className="text-xl font-bold">Frontend</h3>
              </div>
              <div className="flex flex-wrap gap-2">
                {resumeData.skills.frontend.map((s: any) => (
                  <span key={s.name} className="px-4 py-2 bg-paper border border-black/5 rounded-xl text-sm font-medium text-ink/70">
                    {s.name}
                  </span>
                ))}
              </div>
            </div>
            <div className="p-8 bg-white rounded-3xl border border-black/5 space-y-6 shadow-sm">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center">
                  <Cpu size={24} />
                </div>
                <h3 className="text-xl font-bold">Backend</h3>
              </div>
              <div className="flex flex-wrap gap-2">
                {resumeData.skills.backend.map((s: any) => (
                  <span key={s.name} className="px-4 py-2 bg-paper border border-black/5 rounded-xl text-sm font-medium text-ink/70">
                    {s.name}
                  </span>
                ))}
              </div>
            </div>
            <div className="p-8 bg-white rounded-3xl border border-black/5 space-y-6 shadow-sm">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-purple-50 text-purple-600 rounded-2xl flex items-center justify-center">
                  <Code2 size={24} />
                </div>
                <h3 className="text-xl font-bold">Tools</h3>
              </div>
              <div className="flex flex-wrap gap-2">
                {resumeData.skills.tools.map((s: any) => (
                  <span key={s.name} className="px-4 py-2 bg-paper border border-black/5 rounded-xl text-sm font-medium text-ink/70">
                    {s.name}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Projects Section */}
        <section id="projects" className="mb-40">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          >
            <SectionHeading number="03">Selected Works</SectionHeading>
          </motion.div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            {resumeData.projects.map((project, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: i * 0.1 }}
                className="group cursor-pointer"
              >
                <div className="relative aspect-[4/3] overflow-hidden rounded-3xl mb-6 bg-paper border border-black/5">
                  <img 
                    src={project.image} 
                    alt={project.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-ink/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center transform translate-y-4 group-hover:translate-y-0 transition-transform">
                      <ArrowUpRight size={24} />
                    </div>
                  </div>
                </div>
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-2xl font-display font-medium mb-2 group-hover:text-accent transition-colors">
                      {project.title}
                    </h3>
                    <p className="text-ink/60 text-sm mb-4 max-w-sm">{project.description}</p>
                    <div className="flex gap-2">
                      {project.tags.map(tag => (
                        <span key={tag} className="text-[10px] uppercase tracking-widest font-bold text-ink/40">{tag}</span>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Comments Section */}
        <section id="comments" className="mb-40">
          <SectionHeading number="04">Guestbook</SectionHeading>
          <div className="max-w-3xl mx-auto">
            <CommentSection />
          </div>
        </section>

        {/* Contact Section */}
        <section id="contact" className="mb-40">
          <SectionHeading number="05">Get in Touch</SectionHeading>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            <div className="space-y-8">
              <h2 className="text-4xl md:text-5xl font-display font-medium leading-tight">
                Have a project in mind? <br />
                <span className="italic text-accent">Let's talk.</span>
              </h2>
              <p className="text-ink/60 text-lg leading-relaxed">
                I'm always open to discussing new projects, creative ideas or opportunities to be part of your visions.
              </p>
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-paper rounded-full flex items-center justify-center text-accent">
                    <Mail size={18} />
                  </div>
                  <span className="font-medium">{resumeData.email}</span>
                </div>
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-paper rounded-full flex items-center justify-center text-accent">
                    <Globe size={18} />
                  </div>
                  <span className="font-medium">{resumeData.location}</span>
                </div>
              </div>
            </div>

            <form 
              name="contact" 
              method="POST" 
              data-netlify="true" 
              className="space-y-4 bg-white p-8 rounded-[2rem] border border-black/5 shadow-lg"
            >
              <input type="hidden" name="form-name" value="contact" />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-ink/40 ml-2">Name</label>
                  <input
                    type="text"
                    name="name"
                    placeholder="Your Name"
                    className="w-full bg-paper border-none rounded-2xl px-4 py-4 text-sm focus:ring-2 focus:ring-accent/20 outline-none"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-ink/40 ml-2">Email</label>
                  <input
                    type="email"
                    name="email"
                    placeholder="Your Email"
                    className="w-full bg-paper border-none rounded-2xl px-4 py-4 text-sm focus:ring-2 focus:ring-accent/20 outline-none"
                    required
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-widest text-ink/40 ml-2">Message</label>
                <textarea
                  name="message"
                  placeholder="Tell me about your project..."
                  className="w-full bg-paper border-none rounded-2xl px-4 py-4 text-sm focus:ring-2 focus:ring-accent/20 outline-none min-h-[150px]"
                  required
                />
              </div>
              <button
                type="submit"
                className="w-full py-4 bg-ink text-white rounded-2xl font-bold hover:bg-ink/90 transition-all hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-2"
              >
                <Send size={18} />
                Send Message
              </button>
            </form>
          </div>
        </section>

        {/* Deployment Instructions */}
        <section id="deployment" className="mb-20">
          <div className="bg-blue-50 border border-blue-100 rounded-[2rem] p-8 md:p-12">
            <h3 className="text-2xl font-bold mb-6 flex items-center gap-3 text-blue-900">
              <Terminal size={24} />
              Deployment & Setup Guide
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-4">
                <h4 className="font-bold text-blue-800 flex items-center gap-2">
                  <div className="w-6 h-6 bg-blue-200 rounded-full flex items-center justify-center text-xs">1</div>
                  Local Setup & Dependencies
                </h4>
                <div className="space-y-4">
                  <p className="text-xs text-blue-900/60">To install all required packages, run the following command in your terminal:</p>
                  <ul className="space-y-2 text-sm text-blue-900/70 font-mono bg-white/50 p-4 rounded-xl">
                    <li># Install all dependencies</li>
                    <li>npm install</li>
                    <li></li>
                    <li># If you need to add a new package:</li>
                    <li>npm install [package-name]</li>
                  </ul>
                  <p className="text-xs text-blue-900/60">Then start the development server:</p>
                  <ul className="space-y-2 text-sm text-blue-900/70 font-mono bg-white/50 p-4 rounded-xl">
                    <li>npm run dev</li>
                  </ul>
                </div>
              </div>
              <div className="space-y-4">
                <h4 className="font-bold text-blue-800 flex items-center gap-2">
                  <div className="w-6 h-6 bg-blue-200 rounded-full flex items-center justify-center text-xs">2</div>
                  Push to GitHub
                </h4>
                <ul className="space-y-2 text-sm text-blue-900/70 font-mono bg-white/50 p-4 rounded-xl">
                  <li>git init</li>
                  <li>git add .</li>
                  <li>git commit -m "Initial commit"</li>
                  <li>git remote add origin YOUR_URL</li>
                  <li>git push -u origin main</li>
                </ul>
              </div>
            </div>
            <div className="mt-8 p-4 bg-white/50 rounded-xl border border-blue-100">
              <p className="text-sm text-blue-900/70">
                <strong>Note:</strong> For Netlify email to work, simply drag the <code>dist</code> folder (after running <code>npm run build</code>) into Netlify or connect your GitHub repo. Netlify will automatically detect the <code>data-netlify="true"</code> form.
              </p>
            </div>
          </div>
        </section>
      </main>

      <footer className="max-w-7xl mx-auto px-6 py-12 border-t border-black/5 flex flex-col md:flex-row justify-between items-center gap-6 text-sm text-ink/40 font-mono">
        <p>© 2026 {resumeData.name}. Built with React & Node.js.</p>
        <div className="flex gap-8">
          <a href={resumeData.social.github} className="hover:text-ink transition-colors">GitHub</a>
          <a href={resumeData.social.linkedin} className="hover:text-ink transition-colors">LinkedIn</a>
          <a href={resumeData.social.twitter} className="hover:text-ink transition-colors">Twitter</a>
        </div>
      </footer>

      <ChatWidget />
    </div>
  );
}
