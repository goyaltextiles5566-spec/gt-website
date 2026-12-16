import { SiteLink } from '../components/SiteLink.jsx'
import { Breadcrumb } from '../components/Breadcrumb.jsx'
import { displayPhone } from '../lib/format.jsx'
import { useI18n } from '../lib/i18n.jsx'

export function PrivacyAndTerms({ store }) {
  const { t } = useI18n()
  const title = t('Privacy & terms', 'गोपनीयता और शर्तें')

  return (
    <>
      <section className="page-intro">
        <div className="container">
          <Breadcrumb><span aria-current="page">{title}</span></Breadcrumb>
          <h1>{title}</h1>
        </div>
      </section>
      <div className="section container">
        <div className="policy-content">
          <section>
            <h2>{t('Catalogue', 'कैटलॉग')}</h2>
            <p>{t(
              'Items marked “Sample” are examples. Please confirm the price, shade and availability before buying.',
              '“नमूना” का मतलब है कि कपड़ा सिर्फ़ उदाहरण के लिए दिखाया गया है। खरीदने से पहले दाम और अपनी पसंद के रंग की उपलब्धता पूछ लें।',
            )}</p>
          </section>
          <section>
            <h2>{t('Your browser', 'आपका ब्राउज़र')}</h2>
            <p>{t(
              'Searches run in your browser. It may save your language and enquiry list. You can clear the list at any time.',
              'खोज आपके ब्राउज़र में होती है। इसमें आपकी भाषा और पूछताछ की सूची सेव हो सकती है। सूची आप कभी भी खाली कर सकते हैं।',
            )}</p>
            <p>{t(
              'Our hosting provider may use your IP address, browser details and pages visited to run and protect the site.',
              'वेबसाइट चलाने और सुरक्षित रखने के लिए होस्टिंग कंपनी आपके IP पते, ब्राउज़र और खोले गए पेजों की जानकारी इस्तेमाल कर सकती है।',
            )}</p>
          </section>
          <section>
            <h2>{t('Calls and WhatsApp', 'फ़ोन और WhatsApp')}</h2>
            <p>{t(
              'Opening WhatsApp shares the draft with WhatsApp. We receive it only when you send it. We use your number and the details you share to reply.',
              'WhatsApp खोलते ही तैयार संदेश वहाँ पहुँच जाता है। हमें वह तभी मिलता है जब आप उसे भेजते हैं। जवाब देने के लिए हम आपके नंबर और आपकी दी हुई जानकारी का इस्तेमाल करते हैं।',
            )}</p>
            <p className="policy-links">
              <SiteLink className="text-link" href="https://www.whatsapp.com/legal/privacy-policy">{t('WhatsApp privacy policy', 'WhatsApp की गोपनीयता नीति')}</SiteLink>
            </p>
          </section>
          {store.mapEmbed && (
            <section>
              <h2>Google Maps</h2>
              <p>{t(
                'Loading the shop map connects your browser to Google, which may use cookies depending on your settings.',
                'दुकान का नक्शा खुलने पर आपका ब्राउज़र Google से जुड़ता है। आपकी सेटिंग के हिसाब से Google कुकीज़ इस्तेमाल कर सकता है।',
              )}</p>
              <p className="policy-links">
                <SiteLink className="text-link" href="https://www.google.com/help/terms_maps/">{t('Google Maps terms', 'Google Maps की शर्तें')}</SiteLink>
                <SiteLink className="text-link" href="https://policies.google.com/privacy">{t('Google privacy policy', 'Google की गोपनीयता नीति')}</SiteLink>
              </p>
            </section>
          )}
          <section>
            <h2>{t('Your personal details', 'आपकी निजी जानकारी')}</h2>
            <p>{t(
              'You can ask us to correct or delete details you shared with us. Call us for any information.',
              'आप हमें दी हुई जानकारी ठीक करवा सकते हैं या हटाने के लिए कह सकते हैं। किसी भी जानकारी के लिए फ़ोन करें।',
            )}</p>
            <p className="policy-links">
              {store.phone && <SiteLink className="text-link" href={`tel:${store.phone}`}>{displayPhone(store.phone)}</SiteLink>}
              <SiteLink className="text-link" href="/visit/">{t('Shop details', 'दुकान की जानकारी')}</SiteLink>
            </p>
          </section>
        </div>
      </div>
    </>
  )
}
