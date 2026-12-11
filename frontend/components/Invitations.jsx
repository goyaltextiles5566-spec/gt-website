import { MapPin } from 'lucide-react'
import { Photo } from './Photo.jsx'
import { SiteLink } from './SiteLink.jsx'
import { WhatsApp } from './WhatsApp.jsx'
import { useI18n } from '../lib/i18n.jsx'

export function VisitInvitation({ store }) {
  const { t } = useI18n()
  return (
    <section className="visit-invitation" aria-labelledby="visit-invitation-heading" data-reveal>
      <div className="container invitation-inner">
        <div>
          <p className="eyebrow">{t('Visit the shop', 'दुकान पर आएँ')}</p>
          <h2 id="visit-invitation-heading">{t('Some things are best felt in person.', 'कपड़े को छूकर देखने की बात ही अलग है।')}</h2>
          <p>{t('See the colours in daylight, compare textures and find the right fabric at the shop.', 'दुकान पर दिन की रोशनी में रंग देखें, अलग-अलग कपड़े छूकर देखें और अपने लिए सही कपड़ा चुनें।')}</p>
        </div>
        <div className="button-row">
          <SiteLink className="button button-light" href="/visit/"><MapPin size={17} />{t('Plan your visit', 'दुकान आने की जानकारी')}</SiteLink>
          <WhatsApp store={store} className="button button-light-outline" message={t(`Hello ${store.name}, I’d like to ask about visiting the shop.`, `नमस्ते ${store.name}, मुझे आपकी दुकान आने के बारे में जानकारी चाहिए।`)} />
        </div>
      </div>
    </section>
  )
}

export function FestivalInvitation({ photo }) {
  const { t } = useI18n()
  return (
    <section className="container festival-invitation" aria-labelledby="festival-invitation-heading" data-reveal>
      <div className="festival-banner">
        <div className="festival-banner-copy">
          <p className="eyebrow">{t('Festival collection', 'त्योहारों का कलेक्शन')}</p>
          <h2 id="festival-invitation-heading">{t('Dress for the occasion.', 'त्योहारों के लिए कुछ खास।')}</h2>
          <p>{t('Explore fabrics for festive outfits and gifting boxes for the people you’re celebrating with.', 'त्योहार पर पहनने के लिए कपड़ा और अपनों को देने के लिए गिफ्ट बॉक्स देखें।')}</p>
          <SiteLink className="button button-light" href="/festivals/">{t('Explore the festival collection', 'त्योहारों का कलेक्शन देखें')}</SiteLink>
        </div>
        {photo && <Photo photo={photo} variant="festival" decorative />}
      </div>
    </section>
  )
}
