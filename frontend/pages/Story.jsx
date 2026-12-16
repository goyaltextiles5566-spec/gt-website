import { SiteLink } from '../components/SiteLink.jsx'
import { Photo } from '../components/Photo.jsx'
import { Breadcrumb } from '../components/Breadcrumb.jsx'
import { localizeStore } from '../catalogue.js'
import { useI18n } from '../lib/i18n.jsx'

export function Story({ store }) {
  const { language, t } = useI18n()
  const shop = localizeStore(store, language)
  const { familyTradeSince, firstMarket, shopOpened } = shop.history
  const title = t('Our story', 'हमारी कहानी')
  const photos = [shop.ownerImage, shop.storefrontImage, ...(shop.shopPhotos || [])].filter(Boolean)
  const leadPhoto = photos[0] || shop.storyImage || shop.heroSlides?.[1]

  return (
    <>
      <section className="page-intro">
        <div className="container">
          <Breadcrumb><span aria-current="page">{title}</span></Breadcrumb>
          <h1>{title}</h1>
        </div>
      </section>
      <article className="container section story-preview story-opening" aria-labelledby="story-heading">
        {leadPhoto && (
          <div className="story-photos">
            <Photo photo={leadPhoto} variant="story" eager />
            {photos[1] && <Photo photo={photos[1]} variant="story" />}
          </div>
        )}
        <div className="story-preview-copy">
          <h2 id="story-heading">{t('I learnt by watching my father', 'मैंने पिताजी को देखकर सीखा')}</h2>
          <p>{t(
            `My father started selling fabric in ${firstMarket} in ${familyTradeSince}. Long before I stood behind the counter myself, I learnt from him how good cloth feels in the hand and how it falls.`,
            `${familyTradeSince} में पिताजी ने ${firstMarket} में कपड़े का काम शुरू किया। दुकान संभालने से बहुत पहले ही मैंने उनसे कपड़ा छूकर और उसकी बुनावट देखकर पहचानना सीख लिया था।`,
          )}</p>
          <p>{t(
            `In ${shopOpened}, my brother and I opened ${store.name} in ${shop.locality}. Today I run the shop.`,
            `${shopOpened} में मेरे भाई और मैंने ${shop.locality} में अपनी दुकान ${store.name} खोली। आज मैं यह दुकान संभालता हूँ।`,
          )}</p>
          <p>{t(
            'When you come in, I’ll ask what you’re having stitched. Then I’ll open a few fabrics on the counter. You can feel the weave, see how the cloth falls and take your time choosing.',
            'आप दुकान पर आएँगे तो सबसे पहले मैं पूछूँगा कि क्या सिलवाना है। फिर मैं काउंटर पर कुछ कपड़े खोलकर दिखाऊँगा। आप कपड़ा छूकर देखिए, रंग मिलाइए और आराम से चुनिए।',
          )}</p>
          <SiteLink className="text-link" href="/visit/">{t('Visit the shop', 'दुकान पर आएँ')}</SiteLink>
        </div>
      </article>
    </>
  )
}
