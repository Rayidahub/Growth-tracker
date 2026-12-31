// emails/streak-reminder.ts
// Evening streak reminder — fires if the user hasn't logged today.

interface StreakReminderEmailData {
  userName: string
  currentStreak: number
  lastLogDate: string | null
  todayDate: string
  avgScore: number
  unsubscribeUrl: string
  appUrl: string
}

export function buildStreakReminderEmail(data: StreakReminderEmailData): { html: string; text: string; subject: string } {
  const firstName = data.userName.split(' ')[0]
  const isStreakAtRisk = data.currentStreak > 0
  const subject = isStreakAtRisk
    ? `⚠️ ${firstName}, your ${data.currentStreak}-day streak ends tonight — log now`
    : `📝 ${firstName}, don't forget to log today's progress`

  const streakMessage = isStreakAtRisk
    ? `You're on a <strong style="color:#fb923c;">${data.currentStreak}-day streak</strong>. Log before midnight to keep it alive.`
    : `Start your streak today — consistency compounds. One log at a time.`

  const urgencyColor  = isStreakAtRisk ? '#fb923c' : '#818cf8'
  const urgencyBg     = isStreakAtRisk ? 'rgba(251,146,60,0.1)' : 'rgba(99,102,241,0.1)'
  const urgencyBorder = isStreakAtRisk ? 'rgba(251,146,60,0.2)' : 'rgba(99,102,241,0.2)'

  const html = `<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0"><title>${subject}</title></head>
<body style="margin:0;padding:0;background:#0a0f1e;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;">
<table width="100%" cellpadding="0" cellspacing="0" style="background:#0a0f1e;padding:32px 16px;">
  <tr><td align="center">
  <table width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;">

    <!-- Brand -->
    <tr><td style="padding-bottom:24px;">
      <div style="background:linear-gradient(135deg,#6366f1,#8b5cf6);display:inline-block;padding:8px 16px;border-radius:12px;">
        <span style="font-size:15px;font-weight:800;color:white;">⚡ ProductivityOS</span>
      </div>
    </td></tr>

    <!-- Urgency card -->
    <tr><td style="background:${urgencyBg};border:1px solid ${urgencyBorder};border-radius:16px;padding:28px;text-align:center;">
      <div style="font-size:48px;margin-bottom:12px;">${isStreakAtRisk ? '🔥' : '📝'}</div>
      <h1 style="margin:0 0 10px;font-size:20px;font-weight:800;color:#f8fafc;letter-spacing:-0.3px;">
        ${isStreakAtRisk ? `Don't break the streak!` : `Log today's progress`}
      </h1>
      <p style="margin:0 0 20px;font-size:14px;color:#94a3b8;line-height:1.6;" 
         dangerouslySetInnerHTML="{}">${streakMessage}</p>

      ${data.currentStreak > 0 ? `
      <div style="display:inline-block;background:rgba(255,255,255,0.05);border-radius:10px;padding:12px 24px;margin-bottom:20px;">
        <div style="font-size:32px;font-weight:900;color:${urgencyColor};">${data.currentStreak}</div>
        <div style="font-size:12px;color:#64748b;">day streak</div>
      </div>` : ''}

      <br>
      <a href="${data.appUrl}/log"
         style="display:inline-block;background:linear-gradient(135deg,#6366f1,#8b5cf6);color:white;text-decoration:none;padding:14px 36px;border-radius:12px;font-size:15px;font-weight:700;margin-top:8px;">
        Log My Progress Now →
      </a>
    </td></tr>

    <tr><td style="height:16px;"></td></tr>

    <!-- Quick stats -->
    <tr><td style="background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.07);border-radius:14px;padding:16px;">
      <p style="margin:0 0 10px;font-size:11px;font-weight:700;color:#64748b;text-transform:uppercase;letter-spacing:0.06em;">Your Stats</p>
      <table width="100%" cellpadding="0" cellspacing="0">
        <tr>
          <td style="font-size:13px;color:#94a3b8;">Today</td>
          <td align="right" style="font-size:13px;color:#f1f5f9;font-weight:500;">${data.todayDate}</td>
        </tr>
        <tr><td style="height:6px;"></td></tr>
        <tr>
          <td style="font-size:13px;color:#94a3b8;">Avg score</td>
          <td align="right" style="font-size:13px;color:#818cf8;font-weight:600;">${data.avgScore}/100</td>
        </tr>
        ${data.lastLogDate ? `
        <tr><td style="height:6px;"></td></tr>
        <tr>
          <td style="font-size:13px;color:#94a3b8;">Last logged</td>
          <td align="right" style="font-size:13px;color:#f1f5f9;font-weight:500;">${data.lastLogDate}</td>
        </tr>` : ''}
      </table>
    </td></tr>

    <tr><td style="height:16px;"></td></tr>

    <!-- Quick log shortcut -->
    <tr><td style="background:rgba(255,255,255,0.02);border:1px solid rgba(255,255,255,0.05);border-radius:12px;padding:16px;text-align:center;">
      <p style="margin:0 0 8px;font-size:13px;color:#64748b;">Want the quick version?</p>
      <a href="${data.appUrl}/dashboard" style="color:#818cf8;text-decoration:none;font-size:13px;font-weight:500;">
        Use the Quick Check-in on your dashboard →
      </a>
    </td></tr>

    <!-- Footer -->
    <tr><td style="padding-top:28px;text-align:center;">
      <p style="margin:0;font-size:11px;color:#334155;">
        Streak reminder from <a href="${data.appUrl}" style="color:#4f46e5;">ProductivityOS</a>.
        <a href="${data.appUrl}/settings" style="color:#334155;">Settings</a> ·
        <a href="${data.unsubscribeUrl}" style="color:#334155;">Unsubscribe</a>
      </p>
    </td></tr>

  </table>
  </td></tr>
</table>
</body></html>`

  const text = [
    isStreakAtRisk
      ? `⚠️ ${firstName}, your ${data.currentStreak}-day streak ends tonight!`
      : `📝 ${firstName}, log today's progress before midnight.`,
    '',
    `Today: ${data.todayDate}`,
    data.currentStreak > 0 ? `Current streak: ${data.currentStreak} days` : '',
    `Avg score: ${data.avgScore}/100`,
    '',
    `Log now: ${data.appUrl}/log`,
    `Quick check-in: ${data.appUrl}/dashboard`,
    '',
    `Unsubscribe: ${data.unsubscribeUrl}`,
  ].filter(Boolean).join('\n')

  return { html, text, subject }
}
