'use client'

// components/tasks/TasksPageTabs.tsx — AeuxGlobal Design System
import { useState } from 'react'
import { CheckSquare, Users, BookOpen } from 'lucide-react'
import { DailyTaskList } from './DailyTaskList'
import { TeamAssignedTaskList } from './TeamAssignedTaskList'
import { cn } from '@/lib/utils'

interface TasksPageTabsProps {
  date: string
}

export function TasksPageTabs({ date }: TasksPageTabsProps) {
  const [activeTab, setActiveTab] = useState<'curriculum' | 'teams'>('curriculum')

  return (
    <div className="space-y-5">
      {/* Tab Switcher */}
      <div className="flex items-center gap-2 border-b border-[#E6EEEA] pb-3">
        <button
          onClick={() => setActiveTab('curriculum')}
          className={cn(
            'inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all',
            activeTab === 'curriculum'
              ? 'bg-[#0A4144] text-[#2CCB78] shadow-xs'
              : 'bg-white text-[#7B8985] hover:text-[#172827] border border-[#E6EEEA]'
          )}
        >
          <BookOpen className="h-4 w-4" />
          <span>Curriculum Phase Tasks</span>
        </button>

        <button
          onClick={() => setActiveTab('teams')}
          className={cn(
            'inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all',
            activeTab === 'teams'
              ? 'bg-[#0A4144] text-[#2CCB78] shadow-xs'
              : 'bg-white text-[#7B8985] hover:text-[#172827] border border-[#E6EEEA]'
          )}
        >
          <Users className="h-4 w-4" />
          <span>Squad Assigned Tasks</span>
        </button>
      </div>

      {/* Tab Content */}
      {activeTab === 'curriculum' ? (
        <DailyTaskList date={date} compact={false} />
      ) : (
        <TeamAssignedTaskList />
      )}
    </div>
  )
}
