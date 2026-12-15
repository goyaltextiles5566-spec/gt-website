import { useState } from 'react'
import { Phone, Ruler } from 'lucide-react'
import { useI18n } from '../lib/i18n.jsx'
import { SiteLink } from './SiteLink.jsx'
import { WhatsApp } from './WhatsApp.jsx'

const garments = [
  { name: 'Shirt', hi: 'शर्ट', length: '2.25–2.5', width: '90' },
  { name: 'Pants', hi: 'पैंट', length: '1.2–1.3', width: '147–150' },
  { name: 'Two-piece suit', hi: 'कोट-पैंट', length: '3–3.25', width: '150' },
  { name: 'Kurta', hi: 'कुर्ता', length: '2.5–3', width: '112' },
]

export function BuyingGuide({ store }) {
  const { t } = useI18n()
  const [garment, setGarment] = useState(garments[0])
  const { name, hi, width, length } = garment
  return (
    <section className="container section buying-guide" aria-labelledby="buying-title" data-reveal>
      <div>
        <p className="eyebrow">{t('At the shop', 'दुकान पर')}</p>
        <h2 id="buying-title">{t('How to buy', 'कैसे खरीदें')}</h2>
        <p>{t('Choosing fabric for yourself or buying in bulk? Visit us to compare shades and feel the cloth, or add your favourites to an enquiry list and share it on WhatsApp.',
          'अपने लिए कपड़ा लेना हो या थोक में, दुकान पर आकर रंग मिलाएँ और कपड़ा छूकर देखें। आप अपनी पसंद के कपड़ों की सूची बनाकर हमें WhatsApp पर भी भेज सकते हैं।')}</p>
        <p>{t('Tell us how much you need. Ask us to confirm stock, minimum quantities, GST invoices and delivery before you buy.',
          'हमें बताएँ कि कितना कपड़ा चाहिए। हमसे पूछें कि कितना स्टॉक है और कम से कम कितना लेना होगा। GST बिल और डिलीवरी की जानकारी भी ले लें।')}</p>
        <div className="button-row">
          <SiteLink className="button" href="/visit/">{t('Visit the shop', 'दुकान पर आएँ')}</SiteLink>
          {store.phone && <a className="button button-outline" href={`tel:${store.phone}`}><Phone size={16} aria-hidden="true" />{t('Call us', 'फ़ोन करें')}</a>}
        </div>
      </div>
      <div className="fabric-guide">
        <h3><Ruler size={22} aria-hidden="true" />{t('How much fabric?', 'कितना कपड़ा चाहिए?')}</h3>
        <div className="garment-picker" role="group" aria-label={t('Choose a garment', 'क्या सिलवाना है?')}>
          {garments.map((item) => <button type="button" key={item.name} aria-pressed={item === garment}
            onClick={() => setGarment(item)}>{t(item.name, item.hi)}</button>)}
        </div>
        <p className="fabric-estimate" aria-live="polite" aria-atomic="true">
          <strong className="num">{length} {t('m', 'मीटर')}</strong>
          {t(`at ${width} cm wide`, `${width} सेमी चौड़े कपड़े के लिए`)}
        </p>
        <p>{t('An estimate for one adult. Check the length with your tailor for your size and style.',
          'यह एक वयस्क के लिए अंदाज़ा है। अपने नाप और डिज़ाइन के हिसाब से दर्ज़ी से लंबाई पूछ लें।')}</p>
        <WhatsApp store={store} className="text-link guide-ask" message={t(
          `Hello ${store.name}, how much fabric should I buy for this garment? ${name} (${width} cm wide fabric).`,
          `नमस्ते ${store.name}, ${hi} सिलवाने के लिए ${width} सेमी चौड़ा कपड़ा कितने मीटर लूँ?`,
        )}>{t('Ask us on WhatsApp', 'WhatsApp पर पूछें')}</WhatsApp>
      </div>
    </section>
  )
}
