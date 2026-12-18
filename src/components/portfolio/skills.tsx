"use client";

import { motion } from "framer-motion";
import {
  Globe,
  ShieldHalf,
  Terminal,
  Wrench,
} from "lucide-react";
import { SectionHeading } from "./section-heading";
import { TiltCard } from "./tilt-card";

const CATEGORIES = [
  {
    icon: Globe,
    title: "Web Development",
    accent: "Bikin web yang hidup, bukan cuma jalan",
    skills: [
      { name: "HTML & CSS", level: 80 },
      { name: "JavaScript", level: 68 },
      { name: "Tema & Animasi UI", level: 72 },
      { name: "Deploy & Hosting", level: 85 },
    ],
  },
  {
    icon: Terminal,
    title: "Python",
    accent: "Bahasa andalan buat belajar & eksperimen",
    skills: [
      { name: "Dasar & Logika", level: 65 },
      { name: "Struktur Data", level: 55 },
      { name: "Script Otomasi Kecil", level: 50 },
      { name: "Problem Solving", level: 70 },
    ],
  },
  {
    icon: ShieldHalf,
    title: "Cybersecurity",
    accent: "Fondasi dulu, puncak nyusul",
    skills: [
      { name: "Fundamental Security", level: 50 },
      { name: "Linux & Terminal", level: 60 },
      { name: "Dasar Jaringan", level: 45 },
      { name: "OWASP & CTF (lagi belajar)", level: 40 },
    ],
  },
];

const TOOLBOX = [
  "VS Code",
  "Git & GitHub",
  "Netlify",
  "Linux & Terminal",
  "Kali Linux",
  "Chrome DevTools",
  "Figma",
  "Python",
  "JavaScript",
  "HTML & CSS",
  "Stack Overflow",
  "Notion",
];

function SkillBar({ name, level, delay }: { name: string; level: number; delay: number }) {
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between">
        <span className="text-sm font-medium text-foreground">{name}</span>
        <span className="font-mono text-xs text-primary-text">{level}%</span>
      </div>
      <div
        className="h-1.5 overflow-hidden rounded-full bg-secondary"
        role="progressbar"
        aria-valuenow={level}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={name}
      >
        <motion.div
          initial={{ clipPath: "inset(0 100% 0 0)" }}
          whileInView={{ clipPath: "inset(0 0% 0 0)" }}
          viewport={{ once: true, margin: "0px 0px -80px 0px" }}
          transition={{ duration: 1.1, delay, ease: [0.22, 1, 0.36, 1] }}
          style={{ width: `${level}%` }}
          className="h-full rounded-full bg-gradient-to-r from-spider-dark via-primary to-[#ff5a5f]"
        />
      </div>
    </div>
  );
}

export function Skills() {
  return (
    <section id="keahlian" className="section-anchor relative py-24 md:py-32">
      {/* section backdrop */}
      <div aria-hidden className="absolute inset-0 cyber-grid opacity-30" />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          index="02 // KEAHLIAN"
          title="Arsenal Keahlian"
          subtitle="Ini yang udah kupegang sejauh ini — dan tiap minggu masih nambah."
        />

        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {CATEGORIES.map((cat, i) => (
            <motion.div
              key={cat.title}
              initial={{ opacity: 0, y: 44 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "0px 0px -80px 0px" }}
              transition={{ duration: 0.6, delay: i * 0.14, ease: [0.22, 1, 0.36, 1] }}
            >
              <TiltCard maxTilt={9} className="h-full">
                <div className="group relative h-full overflow-hidden rounded-xl border border-border bg-card/80 p-6 transition-colors hover:border-primary/50 md:p-7">
                  <div
                    aria-hidden
                    className="halftone absolute -right-8 -top-8 h-36 w-36 opacity-30 transition-opacity group-hover:opacity-60"
                  />
                  <div className="relative">
                    <div className="mb-5 flex items-center gap-4">
                      <span className="flex h-13 w-13 items-center justify-center rounded-lg border border-primary/30 bg-primary/10 p-3 text-primary-text transition-ui group-hover:scale-110 group-hover:bg-primary group-hover:text-white">
                        <cat.icon className="h-7 w-7" aria-hidden />
                      </span>
                      <div>
                        <h3 className="font-display text-lg font-bold tracking-wide">
                          {cat.title}
                        </h3>
                        <p className="font-mono text-[11px] text-muted-foreground">
                          {cat.accent}
                        </p>
                      </div>
                    </div>
                    <div className="space-y-4">
                      {cat.skills.map((skill, j) => (
                        <SkillBar
                          key={skill.name}
                          name={skill.name}
                          level={skill.level}
                          delay={0.2 + j * 0.12}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </TiltCard>
            </motion.div>
          ))}
        </div>

        {/* Toolbox */}
        <motion.div
          initial={{ opacity: 0, y: 36 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "0px 0px -80px 0px" }}
          transition={{ duration: 0.6, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className="mt-8 rounded-xl border border-border bg-card/70 p-6 md:p-8"
        >
          <div className="mb-5 flex items-center gap-3">
            <Wrench className="h-5 w-5 text-primary-text" aria-hidden />
            <h3 className="font-display text-base font-bold uppercase tracking-widest md:text-lg">
              Tools of the Trade
            </h3>
          </div>
          <div className="flex flex-wrap gap-2.5">
            {TOOLBOX.map((tool, i) => (
              <motion.span
                key={tool}
                initial={{ opacity: 0, scale: 0.8 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.35, delay: i * 0.05, ease: [0.22, 1, 0.36, 1] }}
                className="cursor-default rounded-md border border-border bg-secondary/70 px-3.5 py-2 font-mono text-xs text-muted-foreground transition-ui hover:-translate-y-0.5 hover:border-primary/50 hover:text-primary-text"
              >
                {tool}
              </motion.span>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
