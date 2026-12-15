import { useEffect, useState } from 'react'
import { useI18n } from '../lib/i18n.jsx'

const hindiWeekdays = {
  Monday: 'सोमवार', Tuesday: 'मंगलवार', Wednesday: 'बुधवार', Thursday: 'गुरुवार',
  Friday: 'शुक्रवार', Saturday: 'शनिवार', Sunday: 'रविवार',
}

export function HoursRange({ opens, closes }) {
  const { language, t } = useI18n()
  const timeFormat = new Intl.DateTimeFormat(language === 'hi' ? 'hi-IN' : 'en-IN', {
    hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'UTC',
    ...(language === 'hi' ? { dayPeriod: 'long' } : {}),
  })

  function formatTime(time) {
    const [hour, minute] = time.split(':').map(Number)
    return timeFormat.format(Date.UTC(2000, 0, 1, hour, minute))
  }

  return (
    <>
      <time dateTime={opens}>{formatTime(opens)}</time>{t('–', ' बजे से ')}<time dateTime={closes}>{formatTime(closes)}</time>{t('', ' बजे तक')}
    </>
  )
}

export function OpeningHours({ hours }) {
  const { t } = useI18n()
  if (!hours?.length) {
    return <p>{t('Contact us to confirm opening hours.', 'दुकान का समय जानने के लिए हमें फ़ोन करें।')}</p>
  }

  return (
    <ul>
      {hours.map(({ days, opens, closes }) => (
        <li key={`${days.join(',')}-${opens}-${closes}`}>
          <strong>{new Set(days).size === 7 ? t('Every day', 'हर दिन') : days.map((day) => t(day, hindiWeekdays[day])).join(', ')}</strong>
          {' · '}<HoursRange opens={opens} closes={closes} />
        </li>
      ))}
    </ul>
  )
}

export function ShopStatus({ hours }) {
  const { t } = useI18n()
  const [open, setOpen] = useState(null)

  // The static pages must never contain a status calculated at build time.
  useEffect(() => {
    if (!hours?.length) return
    const clock = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Kolkata', weekday: 'long', hourCycle: 'h23', hour: '2-digit', minute: '2-digit',
    })
    let timer
    function refresh() {
      window.clearTimeout(timer)
      if (document.hidden) return
      const now = new Date()
      const { weekday, hour, minute } = Object.fromEntries(clock.formatToParts(now).map(({ type, value }) => [type, value]))
      const time = `${hour}:${minute}`
      setOpen(hours.some(({ days, opens, closes }) => days.includes(weekday) && opens <= time && time < closes))
      timer = window.setTimeout(refresh, 60000 - now.getTime() % 60000)
    }
    refresh()
    document.addEventListener('visibilitychange', refresh)
    return () => {
      window.clearTimeout(timer)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [hours])

  if (!hours?.length) return null
  return (
    <span className="shop-status" data-open={open} role="status">
      {open !== null && (open ? t('Open now', 'अभी दुकान खुली है') : t('Closed now', 'अभी दुकान बंद है'))}
    </span>
  )
}
