// components/auth/AuthLayout.tsx — AeuxGlobal Design System Redesign
import { type ReactNode } from 'react'
import { Code2, LineChart, Brain, Trophy, Leaf } from 'lucide-react'

interface AuthLayoutProps {
  children: ReactNode
}

const FEATURES = [
  {
    icon: Code2,
    title: 'Daily Engineering Logs',
    description: 'Track deep work hours, commits, and technical breakthroughs every day.',
  },
  {
    icon: LineChart,
    title: '100-Point Scoring System',
    description: 'Seven balanced pillars quantify your real productivity and career velocity.',
  },
  {
    icon: Brain,
    title: 'AI Retrospective Synthesis',
    description: 'Automated weekly synthesis analyzing your wins, bottlenecks, and next priorities.',
  },
  {
    icon: Trophy,
    title: 'Curriculum Phase Milestones',
    description: 'Advance step-by-step through engineering phases as your mastery compounds.',
  },
]

export function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <div className="min-h-screen w-full bg-[#F3F7F6] text-[#172827] flex flex-col lg:flex-row antialiased">
      {/* Left: Marketing panel (Dark Teal #0A4144) */}
      <div className="hidden lg:flex lg:w-[45%] xl:w-[42%] lg:flex-col lg:justify-between lg:p-12 xl:p-16 bg-[#0A4144] text-white relative overflow-hidden border-r border-[#0A373C]">
        {/* Subtle decorative glow */}
        <div className="pointer-events-none absolute -top-24 -left-24 h-96 w-96 rounded-full bg-[#2CCB78]/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -right-24 h-96 w-96 rounded-full bg-[#0A373C] blur-3xl" />

        {/* Brand Header */}
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-10">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#2CCB78] text-[#0A373C] font-bold shadow-sm">
              <Leaf className="h-5 w-5 fill-[#0A373C]" />
            </div>
            <div>
              <p className="text-xl font-extrabold tracking-tight text-white">GrowthOS</p>
              <p className="text-[11px] text-[#A5B3AF] font-medium tracking-wide">Enterprise Tracker</p>
            </div>
          </div>

          <div className="max-w-md">
            <span className="inline-block rounded-full bg-[#E5F4EB] text-[#0A4144] px-3 py-1 text-xs font-bold mb-4">
              AI-Aware Developer System
            </span>
            <h1 className="text-3xl xl:text-4xl font-extrabold tracking-tight text-white leading-tight">
              Master your craft through systematic daily compounding.
            </h1>
            <p className="mt-3 text-sm text-[#CBDAD6] leading-relaxed font-medium">
              Join focused software engineers tracking deep work, GitHub velocity, and career growth milestones.
            </p>
          </div>
        </div>

        {/* Feature Cards Grid */}
        <div className="relative z-10 grid grid-cols-1 gap-3.5 my-10">
          {FEATURES.map(({ icon: Icon, title, description }) => (
            <div
              key={title}
              className="rounded-xl border border-white/[0.08] bg-[#0A373C]/70 p-4 transition-all"
            >
              <div className="flex items-center gap-3 mb-1">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#2CCB78]/20 text-[#2CCB78]">
                  <Icon className="h-4 w-4" />
                </div>
                <p className="text-xs font-bold text-white">{title}</p>
              </div>
              <p className="text-[11px] text-[#A5B3AF] leading-relaxed pl-10 font-medium">
                {description}
              </p>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="relative z-10 pt-4 border-t border-white/[0.08] flex items-center justify-between text-xs text-[#8EA8A3]">
          <span>© 2026 GrowthOS Inc.</span>
          <span>Security & RLS Protected</span>
        </div>
      </div>

      {/* Right: Auth form surface */}
      <div className="flex flex-1 flex-col items-center justify-center p-6 sm:p-12 lg:p-16 min-h-screen">
        <div className="w-full max-w-md">
          {children}
        </div>
      </div>
    </div>
  )
}
