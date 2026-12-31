// emails/morning-tasks.ts
// Morning task digest email template.
// Returns HTML string — no React Email needed, works in any Node context.

import type { DailyTask } from '@/lib/roadmap/data'

interface MorningTasksEmailData {
  userName: string
  phase: string
  weekNumber: number
  theme: string
  focusAreas: string[]
  tasks: DailyTask[]
  dayName: string
  date: string
  currentStreak: number
  unsubscribeUrl: string
  appUrl: string
}

const CATEGORY_EMOJI: Record<string, string> = {
  engineering:   '⚙️',
  frontend:      '🖥️',
  design:        '🎨',
  ai:            '🤖',
  documentation: '📝',
  portfolio:     '💼',
  branding:      '🏷️',
  health:        '💪',
  learning:      '📚',
}

const CATEGORY_COLOR: Record<string, string> = {
  engineering:   '#818cf8',
  frontend:      '#a78bfa',
  design:        '#f472b6',
  ai:            '#22d3ee',
  documentation: '#fbbf24',
  portfolio:     '#34d399',
  branding:      '#fb923c',
  health:        '#2dd4bf',
  learning:      '#60a5fa',
}

export function buildMorningTasksEmail(data: MorningTasksEmailData): { html: string; text: string; subject: string } {
  const totalMinutes = data.tasks.reduce((s, t) => s + t.estimated_minutes, 0)
  const hours = Math.floor(totalMinutes / 60)
  const mins = totalMinutes % 60
  const timeEstimate = hours > 0 ? `${hours}h ${mins}m` : `${mins}m`
  const firstName = data.userName.split(' ')[0]

  const taskRows = data.tasks.map((task) => {
    const emoji = CATEGORY_EMOJI[task.category] ?? '📌'
    const color = CATEGORY_COLOR[task.category] ?? '#818cf8'
    return `
      <tr>
        <td style="padding: 12px 16px; border-bottom: 1px solid #1e293b;">
          <table width="100%" cellpadding="0" cellspacing="0">
            <tr>
              <td width="32" style="vertical-align: top; padding-top: 2px; font-size: 18px;">${emoji}</td>
              <td style="vertical-align: top;">
                <p style="margin: 0 0 4px; font-size: 14px; color: #f1f5f9; font-weight: 500; line-height: 1.5;">${task.task}</p>
                <div style="display: flex; gap: 8px;">
                  <span style="font-size: 11px; color: ${color}; background: ${color}22; padding: 2px 8px; border-radius: 4px; font-weight: 500;">${task.category}</span>
                  <span style="font-size: 11px; color: #64748b;">⏱ ${task.estimated_minutes}m</span>
                  <span style="font-size: 11px; color: #64748b;">→ ${task.pillar}</span>
                </div>
              </td>
            </tr>
          </table>
        </td>
      </tr>`
  }).join('')

  const streakBadge = data.currentStreak > 0
    ? `<span style="background: #451a03; color: #fb923c; padding: 4px 12px; border-radius: 99px; font-size: 12px; font-weight: 600;">🔥 ${data.currentStreak}-day streak</span>`
    : ''

  const subject = `Good morning ${firstName} — ${data.tasks.length} tasks for ${data.dayName} · Week ${data.weekNumber}`

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${subject}</title>
</head>
<body style="margin: 0; padding: 0; background-color: #0a0f1e; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #0a0f1e; padding: 32px 16px;">
    <tr>
      <td align="center">
        <table width="100%" cellpadding="0" cellspacing="0" style="max-width: 560px;">

          <!-- Header -->
          <tr>
            <td style="padding-bottom: 24px;">
              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td>
                    <div style="display: inline-flex; align-items: center; gap: 8px; background: linear-gradient(135deg, #6366f1, #8b5cf6); padding: 8px 16px; border-radius: 12px;">
                      <span style="font-size: 16px; font-weight: 800; color: white; letter-spacing: -0.3px;">⚡ ProductivityOS</span>
                    </div>
                  </td>
                  <td align="right" style="vertical-align: middle;">
                    ${streakBadge}
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Greeting card -->
          <tr>
            <td style="background: linear-gradient(135deg, rgba(99,102,241,0.15), rgba(139,92,246,0.08)); border: 1px solid rgba(99,102,241,0.2); border-radius: 16px; padding: 24px; margin-bottom: 16px;">
              <p style="margin: 0 0 4px; font-size: 13px; color: #818cf8; font-weight: 500;">Good morning, ${firstName} 👋</p>
              <h1 style="margin: 0 0 8px; font-size: 22px; font-weight: 800; color: #f8fafc; letter-spacing: -0.5px;">${data.dayName}, ${data.date}</h1>
              <p style="margin: 0 0 16px; font-size: 14px; color: #94a3b8;">
                <strong style="color: #c7d2fe;">${data.phase}</strong> · Week ${data.weekNumber}
              </p>
              <div style="background: rgba(255,255,255,0.05); border-radius: 10px; padding: 12px 16px;">
                <p style="margin: 0 0 4px; font-size: 11px; color: #64748b; text-transform: uppercase; letter-spacing: 0.05em; font-weight: 600;">This week's theme</p>
                <p style="margin: 0; font-size: 14px; color: #e2e8f0; font-weight: 500;">${data.theme}</p>
              </div>
              <div style="margin-top: 12px; display: flex; flex-wrap: wrap; gap: 6px;">
                ${data.focusAreas.map(a => `<span style="background: rgba(255,255,255,0.08); color: #94a3b8; padding: 3px 10px; border-radius: 6px; font-size: 12px;">${a}</span>`).join('')}
              </div>
            </td>
          </tr>

          <tr><td style="height: 16px;"></td></tr>

          <!-- Task count summary -->
          <tr>
            <td>
              <table width="100%" cellpadding="0" cellspacing="0" style="border-collapse: separate; border-spacing: 8px;">
                <tr>
                  ${[
                    { label: 'Tasks today', value: data.tasks.length.toString(), color: '#818cf8' },
                    { label: 'Est. time', value: timeEstimate, color: '#34d399' },
                    { label: 'Week', value: `${data.weekNumber}/96`, color: '#a78bfa' },
                  ].map(s => `
                    <td style="background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.08); border-radius: 12px; padding: 12px; text-align: center;">
                      <div style="font-size: 20px; font-weight: 800; color: ${s.color};">${s.value}</div>
                      <div style="font-size: 11px; color: #64748b; margin-top: 2px;">${s.label}</div>
                    </td>`).join('')}
                </tr>
              </table>
            </td>
          </tr>

          <tr><td style="height: 20px;"></td></tr>

          <!-- Task list -->
          <tr>
            <td>
              <p style="margin: 0 0 12px; font-size: 13px; font-weight: 700; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.06em;">Today's Tasks</p>
              <table width="100%" cellpadding="0" cellspacing="0" style="background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.08); border-radius: 14px; overflow: hidden;">
                ${taskRows}
              </table>
            </td>
          </tr>

          <tr><td style="height: 24px;"></td></tr>

          <!-- CTA -->
          <tr>
            <td align="center">
              <a href="${data.appUrl}/tasks"
                 style="display: inline-block; background: linear-gradient(135deg, #6366f1, #8b5cf6); color: white; text-decoration: none; padding: 14px 32px; border-radius: 12px; font-size: 15px; font-weight: 700; letter-spacing: -0.2px;">
                Open Task Checklist →
              </a>
            </td>
          </tr>

          <tr><td style="height: 16px;"></td></tr>

          <!-- Log reminder -->
          <tr>
            <td style="background: rgba(255,255,255,0.02); border: 1px solid rgba(255,255,255,0.06); border-radius: 12px; padding: 16px; text-align: center;">
              <p style="margin: 0; font-size: 13px; color: #64748b;">
                Remember to log your progress tonight →
                <a href="${data.appUrl}/log" style="color: #818cf8; text-decoration: none; font-weight: 500;">Daily Log</a>
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="padding-top: 32px; text-align: center;">
              <p style="margin: 0; font-size: 11px; color: #334155;">
                You're receiving this because you enabled morning task emails in
                <a href="${data.appUrl}/settings" style="color: #4f46e5;">Settings</a>.
                <br>
                <a href="${data.unsubscribeUrl}" style="color: #334155;">Unsubscribe</a>
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`

  // Plain-text fallback
  const text = [
    `Good morning ${firstName} — ${data.dayName}, ${data.date}`,
    `${data.phase} · Week ${data.weekNumber}`,
    `Theme: ${data.theme}`,
    '',
    `YOUR ${data.tasks.length} TASKS TODAY (est. ${timeEstimate}):`,
    ...data.tasks.map((t, i) => `${i + 1}. ${t.task} (${t.estimated_minutes}m)`),
    '',
    `Open your checklist: ${data.appUrl}/tasks`,
    `Log your day tonight: ${data.appUrl}/log`,
    '',
    `Unsubscribe: ${data.unsubscribeUrl}`,
  ].join('\n')

  return { html, text, subject }
}
