import { SiteLink } from '../components/SiteLink.jsx'
import { Breadcrumb } from '../components/Breadcrumb.jsx'
import { displayPhone } from '../lib/format.jsx'
import { useI18n } from '../lib/i18n.jsx'

export function PrivacyAndTerms({ store }) {
  const { t } = useI18n()

  return (
    <>
      <section className="page-intro">
        <div className="container">
          <Breadcrumb><span aria-current="page">{t('Privacy & terms', 'निजता और शर्तें')}</span></Breadcrumb>
          <h1>{t('Privacy & terms', 'निजता और शर्तें')}</h1>
          <p>{t(`Using the ${store.name} catalogue and getting in touch with our shop.`, `${store.name} का कैटलॉग इस्तेमाल करने और दुकान से संपर्क करने की जानकारी।`)}</p>
        </div>
      </section>
      <div className="section container">
        <div className="policy-content">
          <section>
            <h2>{t('Using the catalogue', 'कैटलॉग का इस्तेमाल')}</h2>
            <p>{t('The catalogue helps you browse fabrics and plan a shop visit. Contact us to confirm current prices, colours and stock, or to discuss bulk orders. Items marked Sample are illustrative.', 'कैटलॉग में आप कपड़े देख सकते हैं और दुकान आने की तैयारी कर सकते हैं। मौजूदा दाम, रंग और स्टॉक की जानकारी या थोक ऑर्डर के लिए हमसे संपर्क करें। जिन चीज़ों पर “नमूना” लिखा है, वे उदाहरण के तौर पर दिखाई गई हैं।')}</p>
          </section>
          <section>
            <h2>{t('Website privacy', 'वेबसाइट पर आपकी निजता')}</h2>
            <p>{t(
              'Catalogue searches run in your browser. The website saves your chosen language in your browser. Our hosting provider may process technical details such as your IP address, browser information and the pages you request to deliver and secure the site.',
              'कैटलॉग की खोज आपके ब्राउज़र में होती है। वेबसाइट आपकी चुनी हुई भाषा आपके ब्राउज़र में सेव करती है। वेबसाइट चलाने और उसे सुरक्षित रखने के लिए हमारी होस्टिंग सेवा आपके IP पते, ब्राउज़र और आपके खोले गए पेजों जैसी तकनीकी जानकारी इस्तेमाल कर सकती है।',
            )}</p>
          </section>
          <section>
            <h2>{t('Phone and WhatsApp enquiries', 'फ़ोन और WhatsApp पर पूछताछ')}</h2>
            <p>{t('When you contact us, we use your phone number and the details you share to respond to and follow up on your enquiry. WhatsApp handles messages according to its own privacy policy.', 'जब आप हमसे संपर्क करते हैं, तो हम आपके सवाल का जवाब देने और ज़रूरत पड़ने पर दोबारा संपर्क करने के लिए आपका फ़ोन नंबर और आपकी दी हुई जानकारी इस्तेमाल करते हैं। WhatsApp संदेशों को अपनी निजता नीति के हिसाब से संभालता है।')}</p>
            <p className="policy-links">
              <SiteLink className="text-link" href="https://www.whatsapp.com/legal/privacy-policy">{t('WhatsApp Privacy Policy', 'WhatsApp की निजता नीति')}</SiteLink>
            </p>
          </section>
          {store.mapEmbed && (
            <section>
              <h2>Google Maps</h2>
              <p>{t('When the embedded map loads on the Visit the shop page, your browser connects to Google. Google may use cookies depending on your browser settings. Use of the map is subject to Google’s terms and privacy policy.', '“दुकान पर आएँ” पेज पर नक्शा खुलते ही आपका ब्राउज़र Google से जुड़ता है। आपके ब्राउज़र की सेटिंग के हिसाब से Google कुकीज़ इस्तेमाल कर सकता है। नक्शे के इस्तेमाल पर Google की शर्तें और निजता नीति लागू होती हैं।')}</p>
              <p className="policy-links">
                <SiteLink className="text-link" href="https://www.google.com/help/terms_maps/">{t('Google Maps Terms', 'Google Maps की शर्तें')}</SiteLink>
                <SiteLink className="text-link" href="https://policies.google.com/privacy">{t('Google Privacy Policy', 'Google की निजता नीति')}</SiteLink>
              </p>
            </section>
          )}
          <section>
            <h2>{t('Privacy questions', 'निजता से जुड़े सवाल')}</h2>
            <p>{t('Contact the shop if you have a privacy question or want to ask us to correct or delete personal details you shared with us.', 'अगर आपका निजता से जुड़ा कोई सवाल है या आप हमें दी हुई अपनी निजी जानकारी ठीक करवाना या हटवाना चाहते हैं, तो दुकान से संपर्क करें।')}</p>
            <p className="policy-links">
              {store.phone && <SiteLink className="text-link" href={`tel:${store.phone}`}>{t(`Call ${displayPhone(store.phone)}`, `${displayPhone(store.phone)} पर फ़ोन करें`)}</SiteLink>}
              <SiteLink className="text-link" href="/visit/">{t('Shop contact details', 'दुकान से संपर्क की जानकारी')}</SiteLink>
            </p>
          </section>
        </div>
      </div>
    </>
  )
}
