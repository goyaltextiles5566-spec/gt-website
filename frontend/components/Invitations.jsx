import { SiteLink } from './SiteLink.jsx'
import { HoursRange } from './OpeningHours.jsx'
import { localizeStore } from '../catalogue.js'
import { useI18n } from '../lib/i18n.jsx'

export function VisitInvitation({ store }) {
  const { language, t } = useI18n()
  const { locality, history, hours } = localizeStore(store, language)
  return (
    <section className="visit-invitation" aria-labelledby="visit-invitation-heading" data-reveal>
      <div className="container invitation-inner">
        <div>
          <h2 id="visit-invitation-heading">{t(`Visit us in ${locality}`, `${locality} में हमारी दुकान`)}</h2>
          <p>{t(
            `Our family has been selling fabric since ${history.familyTradeSince}. Come in, feel the cloth and compare colours side by side.`,
            `हमारा परिवार ${history.familyTradeSince} से कपड़े का काम कर रहा है। दुकान पर आकर कपड़ा छूकर देखें और रंग मिलाएँ।`,
          )}</p>
        </div>
        {hours?.length === 1 && hours[0].days.length === 7 && (
          <div className="invitation-hours">{t('Open daily ', 'रोज़ ')}<HoursRange {...hours[0]} /></div>
        )}
        <SiteLink className="button button-light" href="/visit/">{t('Address & opening hours', 'पता और समय देखें')}</SiteLink>
      </div>
    </section>
  )
}
