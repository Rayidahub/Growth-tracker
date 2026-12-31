// emails/weekly-recap.ts
// Weekly recap email — sends the AI-generated recap as a polished email.

import type { RecapData } from '@/lib/recap/types'

interface WeeklyRecapEmailData {
  userName: string
  weekStart: string
  weekEnd: string
  recap: RecapData
  currentStreak: number
  unsubscribeUrl: string
  appUrl: string
}

export function buildWeeklyRecapEmail(data: WeeklyRecapEmailData): { html: string; text: string; subject: string } {
  const firstName = data.userName.split(' ')[0]
  const { recap } = data

  const scoreChange = recap.weekSummary.thisWeekAvg - recap.weekSummary.lastWeekAvg
  const scoreArrow  = scoreChange > 0 ? '↑' : scoreChange < 0 ? '↓' : '→'
  const scoreColor  = scoreChange > 0 ? '#34d399' : scoreChange < 0 ? '#f87171' : '#94a3b8'

  const subject = `Your Week ${data.weekStart} recap — avg score ${recap.weekSummary.thisWeekAvg}/100 ${scoreArrow}`

  const winsHtml = recap.wins.map((w, i) => `
    <tr>
      <td style="padding: 12px 16px; border-bottom: 1px solid #1e293b;">
        <div style="display: flex; gap: 12px; align-items: flex-start;">
          <div style="background: rgba(251,191,36,0.15); color: #fbbf24; width: 24px; height: 24px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 700; flex-shrink: 0;">${i + 1}</div>
          <div>
            <p style="margin: 0 0 3px; font-size: 14px; color: #f1f5f9; font-weight: 600;">${w.title}</p>
            <p style="margin: 0; font-size: 13px; color: #94a3b8; line-height: 1.5;">${w.detail}</p>
          </div>
        </div>
      </td>
    </tr>`).join('')

  const gapsHtml = recap.gaps.length > 0
    ? recap.gaps.map(g => `
      <tr>
        <td style="padding: 12px 16px; border-bottom: 1px solid #1e293b;">
          <p style="margin: 0 0 4px; font-size: 13px; font-weight: 600; color: #fb923c;">${g.area}</p>
          <p style="margin: 0 0 6px; font-size: 13px; color: #94a3b8;">${g.observation}</p>
          <p style="margin: 0; font-size: 13px; color: #34d399; font-style: italic;">→ ${g.suggestion}</p>
        </td>
      </tr>`).join('')
    : `<tr><td style="padding: 12px 16px; font-size: 13px; color: #64748b;">No significant gaps this week — great consistency!</td></tr>`

  const actionsHtml = recap.actionItems.map((a, i) => {
    const priorityColor = a.priority === 'high' ? '#f87171' : a.priority === 'medium' ? '#fbbf24' : '#94a3b8'
    const priorityBg    = a.priority === 'high' ? 'rgba(248,113,113,0.1)' : a.priority === 'medium' ? 'rgba(251,191,36,0.1)' : 'rgba(148,163,184,0.1)'
    return `
      <tr>
        <td style="padding: 10px 16px; border-bottom: 1px solid #1e293b;">
          <table width="100%" cellpadding="0" cellspacing="0">
            <tr>
              <td style="vertical-align: middle; padding-right: 10px; font-size: 13px; color: #64748b; width: 20px;">${i + 1}.</td>
              <td style="vertical-align: middle;">
                <p style="margin: 0; font-size: 13px; color: #e2e8f0;">${a.action}</p>
                <span style="font-size: 11px; color: #64748b;">→ ${a.pillar}</span>
              </td>
              <td align="right" style="vertical-align: middle; padding-left: 8px;">
                <span style="background: ${priorityBg}; color: ${priorityColor}; padding: 2px 8px; border-radius: 4px; font-size: 10px; font-weight: 700; text-transform: uppercase; white-space: nowrap;">${a.priority}</span>
              </td>
            </tr>
          </table>
        </td>
      </tr>`
  }).join('')

  const pillarBarsHtml = recap.pillarComparisons.map(p => {
    const thisPct = Math.round((p.thisWeek / p.max) * 100)
    const trendColor = p.trend === 'up' ? '#34d399' : p.trend === 'down' ? '#f87171' : '#64748b'
    const trendArrow = p.trend === 'up' ? '↑' : p.trend === 'down' ? '↓' : '→'
    return `
      <tr>
        <td style="padding: 8px 16px; border-bottom: 1px solid #0f172a;">
          <table width="100%" cellpadding="0" cellspacing="0">
            <tr>
              <td style="width: 90px; font-size: 12px; color: #94a3b8; font-weight: 500;">${p.label}</td>
              <td style="padding: 0 12px;">
                <div style="background: rgba(255,255,255,0.08); border-radius: 4px; height: 6px; overflow: hidden;">
                  <div style="background: #6366f1; width: ${thisPct}%; height: 100%; border-radius: 4px;"></div>
                </div>
              </td>
              <td align="right" style="width: 80px; font-size: 12px; color: #e2e8f0; font-family: monospace; white-space: nowrap;">
                ${p.thisWeek.toFixed(1)}/${p.max} <span style="color: ${trendColor};">${trendArrow}</span>
              </td>
            </tr>
          </table>
        </td>
      </tr>`
  }).join('')

  const html = `<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><title>${subject}</title></head>
<body style="margin:0;padding:0;background:#0a0f1e;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;">
<table width="100%" cellpadding="0" cellspacing="0" style="background:#0a0f1e;padding:32px 16px;">
  <tr><td align="center">
  <table width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;">

    <!-- Brand -->
    <tr><td style="padding-bottom:20px;">
      <div style="background:linear-gradient(135deg,#6366f1,#8b5cf6);display:inline-block;padding:8px 16px;border-radius:12px;">
        <span style="font-size:15px;font-weight:800;color:white;">⚡ ProductivityOS</span>
      </div>
    </td></tr>

    <!-- Hero -->
    <tr><td style="background:linear-gradient(135deg,rgba(99,102,241,0.15),rgba(139,92,246,0.08));border:1px solid rgba(99,102,241,0.2);border-radius:16px;padding:24px;margin-bottom:16px;">
      <p style="margin:0 0 4px;font-size:12px;color:#818cf8;font-weight:600;text-transform:uppercase;letter-spacing:0.06em;">Weekly Recap</p>
      <h1 style="margin:0 0 6px;font-size:22px;font-weight:800;color:#f8fafc;">${data.weekStart} – ${data.weekEnd}</h1>
      <p style="margin:0 0 16px;font-size:14px;color:#94a3b8;">${firstName}'s engineer progress report</p>
      <!-- Score row -->
      <table width="100%" cellpadding="0" cellspacing="0">
        <tr>
          <td style="background:rgba(255,255,255,0.05);border-radius:10px;padding:14px;text-align:center;">
            <div style="font-size:28px;font-weight:900;color:${scoreColor};">${recap.weekSummary.thisWeekAvg}<span style="font-size:14px;font-weight:400;color:#64748b;">/100</span></div>
            <div style="font-size:12px;color:#64748b;">This week avg</div>
            <div style="font-size:12px;color:${scoreColor};margin-top:4px;">${scoreArrow} ${Math.abs(scoreChange)} vs last week</div>
          </td>
          <td style="width:12px;"></td>
          <td style="background:rgba(255,255,255,0.05);border-radius:10px;padding:14px;text-align:center;">
            <div style="font-size:22px;font-weight:800;color:#34d399;">${recap.weekSummary.totalHours}<span style="font-size:12px;font-weight:400;color:#64748b;">h</span></div>
            <div style="font-size:12px;color:#64748b;">Focus hours</div>
          </td>
          <td style="width:12px;"></td>
          <td style="background:rgba(255,255,255,0.05);border-radius:10px;padding:14px;text-align:center;">
            <div style="font-size:22px;font-weight:800;color:#a78bfa;">${recap.weekSummary.logCount}<span style="font-size:12px;font-weight:400;color:#64748b;">/7</span></div>
            <div style="font-size:12px;color:#64748b;">Days logged</div>
          </td>
        </tr>
      </table>
    </td></tr>

    <tr><td style="height:16px;"></td></tr>

    <!-- Intro -->
    <tr><td style="background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.07);border-radius:14px;padding:20px;">
      <p style="margin:0;font-size:14px;color:#e2e8f0;line-height:1.7;">${recap.intro}</p>
    </td></tr>

    <tr><td style="height:16px;"></td></tr>

    <!-- Wins -->
    <tr><td>
      <p style="margin:0 0 10px;font-size:12px;font-weight:700;color:#fbbf24;text-transform:uppercase;letter-spacing:0.06em;">🏆 Wins (${recap.wins.length})</p>
      <table width="100%" cellpadding="0" cellspacing="0" style="background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.07);border-radius:14px;overflow:hidden;">
        ${winsHtml}
      </table>
    </td></tr>

    <tr><td style="height:16px;"></td></tr>

    <!-- Gaps -->
    <tr><td>
      <p style="margin:0 0 10px;font-size:12px;font-weight:700;color:#fb923c;text-transform:uppercase;letter-spacing:0.06em;">🔍 Gaps to Address</p>
      <table width="100%" cellpadding="0" cellspacing="0" style="background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.07);border-radius:14px;overflow:hidden;">
        ${gapsHtml}
      </table>
    </td></tr>

    <tr><td style="height:16px;"></td></tr>

    <!-- Action items -->
    <tr><td>
      <p style="margin:0 0 10px;font-size:12px;font-weight:700;color:#818cf8;text-transform:uppercase;letter-spacing:0.06em;">✅ Action Items for Next Week</p>
      <table width="100%" cellpadding="0" cellspacing="0" style="background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.07);border-radius:14px;overflow:hidden;">
        ${actionsHtml}
      </table>
    </td></tr>

    <tr><td style="height:16px;"></td></tr>

    <!-- Pillar comparison -->
    <tr><td>
      <p style="margin:0 0 10px;font-size:12px;font-weight:700;color:#94a3b8;text-transform:uppercase;letter-spacing:0.06em;">📊 Score Pillars</p>
      <table width="100%" cellpadding="0" cellspacing="0" style="background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.07);border-radius:14px;overflow:hidden;">
        ${pillarBarsHtml}
      </table>
    </td></tr>

    <tr><td style="height:16px;"></td></tr>

    <!-- Next week focus -->
    <tr><td style="background:linear-gradient(135deg,rgba(52,211,153,0.1),rgba(20,184,166,0.05));border:1px solid rgba(52,211,153,0.2);border-radius:14px;padding:20px;">
      <p style="margin:0 0 6px;font-size:11px;font-weight:700;color:#34d399;text-transform:uppercase;letter-spacing:0.06em;">🎯 Next Week Focus</p>
      <p style="margin:0;font-size:14px;color:#e2e8f0;line-height:1.6;">${recap.nextWeekFocus}</p>
    </td></tr>

    <tr><td style="height:24px;"></td></tr>

    <!-- CTA -->
    <tr><td align="center">
      <a href="${data.appUrl}/recap" style="display:inline-block;background:linear-gradient(135deg,#6366f1,#8b5cf6);color:white;text-decoration:none;padding:14px 32px;border-radius:12px;font-size:15px;font-weight:700;">
        View Full Recap →
      </a>
    </td></tr>

    <!-- Footer -->
    <tr><td style="padding-top:32px;text-align:center;">
      <p style="margin:0;font-size:11px;color:#334155;">
        Weekly recap emails from <a href="${data.appUrl}" style="color:#4f46e5;">ProductivityOS</a>.
        <a href="${data.appUrl}/settings" style="color:#334155;">Settings</a> ·
        <a href="${data.unsubscribeUrl}" style="color:#334155;">Unsubscribe</a>
      </p>
    </td></tr>

  </table>
  </td></tr>
</table>
</body></html>`

  const text = [
    `Weekly Recap — ${data.weekStart} to ${data.weekEnd}`,
    `${firstName}'s ProductivityOS Report`,
    '',
    `Avg Score: ${recap.weekSummary.thisWeekAvg}/100 (${scoreArrow}${Math.abs(scoreChange)} vs last week)`,
    `Focus Hours: ${recap.weekSummary.totalHours}h | Logs: ${recap.weekSummary.logCount}/7`,
    '',
    recap.intro,
    '',
    'WINS:',
    ...recap.wins.map((w, i) => `${i + 1}. ${w.title} — ${w.detail}`),
    '',
    'ACTION ITEMS:',
    ...recap.actionItems.map((a, i) => `${i + 1}. [${a.priority.toUpperCase()}] ${a.action}`),
    '',
    `NEXT WEEK FOCUS: ${recap.nextWeekFocus}`,
    '',
    `View full recap: ${data.appUrl}/recap`,
    `Unsubscribe: ${data.unsubscribeUrl}`,
  ].join('\n')

  return { html, text, subject }
}
