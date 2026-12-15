import { SiteLink } from '../components/SiteLink.jsx'
import { Photo } from '../components/Photo.jsx'
import { VisitInvitation } from '../components/Invitations.jsx'
import { Breadcrumb } from '../components/Breadcrumb.jsx'
import { localizeStore } from '../catalogue.js'
import { useI18n } from '../lib/i18n.jsx'

export function Story({ store }) {
  const { language, t } = useI18n()
  const shop = localizeStore(store, language)
  const { familyTradeSince, firstMarket, shopOpened } = shop.history

  return (
    <>
      <section className="page-intro">
        <div className="container">
          <Breadcrumb><span aria-current="page">{t('Our story', 'हमारी कहानी')}</span></Breadcrumb>
          <h1>{t('Our story', 'हमारी कहानी')}</h1>
          <p>{t(
            `From ${firstMarket} to our shop in ${shop.locality}, in ${store.owner}’s words.`,
            `${firstMarket} से ${shop.locality} की हमारी दुकान तक का सफ़र, ${shop.owner} की ज़ुबानी।`,
          )}</p>
        </div>
      </section>
      <article className="container story-article" aria-labelledby="story-heading">
        <section className="story-preview story-opening" data-reveal>
          <Photo photo={shop.ownerImage || shop.storyImage} tone="slate" variant="story" eager />
          <div className="story-preview-copy">
            <p className="eyebrow">{store.name}</p>
            <h2 id="story-heading">{t('The fabric trade is in our blood', 'कपड़े का कारोबार हमारे खून में है')}</h2>
            <ol className="story-timeline" aria-label={t('Our family in the fabric trade', 'कपड़े के कारोबार में हमारे परिवार का सफ़र')}>
              <li>
                <strong><time dateTime={String(familyTradeSince)}>{familyTradeSince}</time> · {firstMarket}</strong>
                <p>{t(
                  'My father started his fabric business here. He built it one customer at a time, and he taught us that good cloth is something you have to see and touch to trust.',
                  'मेरे पिताजी ने यहीं से कपड़े का कारोबार शुरू किया। उन्होंने धीरे-धीरे हर ग्राहक का भरोसा जीता। उन्होंने हमें सिखाया कि अच्छे कपड़े की पहचान उसे देखकर और छूकर ही होती है।',
                )}</p>
                <p>{t(
                  'I grew up around that work. Long before I stood behind a counter myself, I was learning how a good fabric feels in the hand, how it hangs, and how the right shade can change the way a person looks in a suit.',
                  'मैं इसी काम को देखते हुए बड़ा हुआ। दुकान के काउंटर पर खुद खड़े होने से बहुत पहले मैं सीख रहा था कि अच्छा कपड़ा हाथ में कैसा लगता है, पहनने पर कैसे बैठता है और कैसे सही रंग से सूट का पूरा लुक बदल जाता है।',
                )}</p>
                <blockquote className="story-quote">{t('“Some of it I was taught. Most of it I learned by watching.”', '“कुछ बातें मुझे सिखाई गईं। ज़्यादातर मैंने देखकर सीखीं।”')}</blockquote>
              </li>
              <li>
                <strong><time dateTime={String(shopOpened)}>{shopOpened}</time> · {shop.locality}</strong>
                <p>{t(
                  `My brother and I opened ${store.name} in one of Delhi’s oldest and busiest markets. It was a big step for us. We wanted to carry on what our father began, in a shop of our own, and we wanted to do it the right way.`,
                  `मेरे भाई और मैंने दिल्ली के सबसे पुराने और व्यस्त बाज़ारों में से एक में ${store.name} की दुकान खोली। यह हमारे लिए बड़ा कदम था। हम अपनी दुकान में पिताजी का काम आगे बढ़ाना चाहते थे, उसी तरीके से जो उन्होंने हमें सिखाया था।`,
                )}</p>
              </li>
              <li>
                <strong>{t('Today', 'आज')} · {store.name}</strong>
                <p>{t(
                  'I run the shop now. I am proud to carry on the work my father began. Like him, I try to give every customer honest advice, fair rates and as much time as they need.',
                  'आज मैं दुकान संभालता हूँ। मुझे गर्व है कि मैं पिताजी का शुरू किया हुआ काम आगे बढ़ा रहा हूँ। उनकी तरह मैं भी हर ग्राहक को सही सलाह देता हूँ, वाजिब दाम रखता हूँ और उसे पूरा समय देने की कोशिश करता हूँ।',
                )}</p>
              </li>
            </ol>
          </div>
        </section>
        {!!shop.shopPhotos?.length && (
          <div className="shop-photos" data-reveal>
            {shop.shopPhotos.map((photo) => <Photo key={photo.url} photo={photo} variant="story" />)}
          </div>
        )}
        <div className="story-chapters">
          <section className="story-chapter" aria-labelledby="story-sixty-years" data-reveal>
            <h2 id="story-sixty-years">{t('More than sixty years, one simple idea', 'साठ साल से ज़्यादा, सोच वही')}</h2>
            <p>{t(
              `A lot has changed since ${familyTradeSince}. The market is busier. Tastes have changed, and so have the clothes people wear. But the idea at the heart of our work is the same. Fabric is something you choose with your hands and your eyes, and it is best chosen with someone who knows it well.`,
              `${familyTradeSince} से अब तक बहुत कुछ बदल गया है। बाज़ार में भीड़ बढ़ गई है। लोगों की पसंद और पहनावा बदल गया है। फिर भी हमारे काम की सोच वही है। कपड़ा देखकर और छूकर चुनते हैं, और उसकी अच्छी समझ रखने वाला कोई साथ हो तो चुनाव और आसान हो जाता है।`,
            )}</p>
            <p>{t('That is why we have never tried to be complicated. We do a few things, and we try to do them well.', 'इसीलिए हमने अपना काम हमेशा सीधा-सादा रखा है। हम कुछ ही चीज़ों पर ध्यान देते हैं और उन्हें अच्छे से करने की कोशिश करते हैं।')}</p>
          </section>
          <section className="story-chapter" aria-labelledby="story-what-we-do" data-reveal>
            <h2 id="story-what-we-do">{t('What we do', 'हमारी दुकान में क्या मिलता है')}</h2>
            <p>{t(
              'At the shop, we carry fabric for suits, shirts, pants and kurta pajama. Some people come to us for a single suit length for a wedding. Some come for shirt fabric for the whole year. Some come for kurta pajama before a festival. We are happy to help with all of it.',
              'दुकान में सूट, शर्ट, पैंट और कुर्ता-पायजामा का कपड़ा मिलता है। कोई शादी के लिए एक सूट का कपड़ा लेने आता है, कोई साल भर की शर्टों के लिए, तो कोई त्योहार से पहले कुर्ता-पायजामा का कपड़ा लेने। हमें सबकी मदद करके खुशी होती है।',
            )}</p>
            <p>{t('We also make fabric gift boxes. They are a neat and thoughtful way to give cloth to someone you care about, whether it is for a wedding, a festival or a special day.', 'हम कपड़े के गिफ्ट बॉक्स भी बनाते हैं। शादी हो, त्योहार हो या कोई और खास दिन, अपने किसी करीबी को कपड़ा उपहार में देने का यह अच्छा तरीका है।')}</p>
            <p>{t('If you are looking for wholesale rates, I am happy to talk you through what we have. Buying in bulk is a big decision, so I like to sit down with you, hear what you need and show you the options before you decide anything.', 'अगर आप थोक भाव जानना चाहते हैं, तो मैं आपको बता सकता हूँ कि हमारे पास क्या है। ज़्यादा कपड़ा खरीदना बड़ा फैसला है। इसलिए मैं आपके साथ बैठकर पहले आपकी ज़रूरत समझता हूँ और फिर आपको कपड़े दिखाता हूँ, ताकि आप आराम से फैसला कर सकें।')}</p>
          </section>
          <section className="story-chapter" aria-labelledby="story-choosing-fabric" data-reveal>
            <h2 id="story-choosing-fabric">{t('Tell me what you are having stitched', 'बताइए, आप क्या सिलवाना चाहते हैं')}</h2>
            <p>{t('When you come in, tell me what you are having stitched. A suit for a wedding? Shirts for the office? Kurta pajama for Diwali? Once I know what you have in mind, I can bring out the fabrics that suit it.', 'दुकान पर आएँ तो बताइए कि आप क्या सिलवाना चाहते हैं। शादी के लिए सूट? दफ़्तर के लिए शर्ट? दिवाली के लिए कुर्ता-पायजामा? आपकी ज़रूरत समझकर मैं उसी हिसाब के कपड़े दिखा सकता हूँ।')}</p>
            <p>{t('We put a few shades side by side. You feel the weave. You see how each fabric falls. A photo can only show so much, and a screen can never show the true colour or the true feel of cloth. This is the part that helps you choose well.', 'हम कुछ रंग साथ रखकर देखते हैं। आप कपड़े की बुनाई छूकर देख सकते हैं और समझ सकते हैं कि वह पहनने पर कैसे बैठेगा। फोटो से थोड़ा अंदाज़ा मिलता है, पर कपड़े का असली रंग और एहसास सामने ही पता चलता है। इससे सही कपड़ा चुनना आसान हो जाता है।')}</p>
            <p>{t('There is no hurry. Take your time, look at a few more, and ask me anything. A good choice is worth a few extra minutes.', 'कोई जल्दी नहीं है। आराम से कुछ और कपड़े देखिए और जो पूछना हो पूछिए। सही कपड़ा चुनने के लिए कुछ मिनट और लगें तो कोई बात नहीं।')}</p>
          </section>
          <section className="story-chapter" aria-labelledby="story-carrying-forward" data-reveal>
            <h2 id="story-carrying-forward">{t('Carrying it forward', 'इसी काम को आगे बढ़ाते हुए')}</h2>
            <p>{t('I think often about how this work began. One man, one market, and a belief that people deserve honest cloth and honest advice. That belief is still what we stand on today.', 'मैं अक्सर सोचता हूँ कि यह काम कैसे शुरू हुआ। एक आदमी, एक बाज़ार और यह भरोसा कि हर ग्राहक को अच्छा कपड़ा और सच्ची सलाह मिलनी चाहिए। आज भी हम इसी बात पर कायम हैं।')}</p>
            <p>{t('Whether you have been buying from us for years or you are walking in for the first time, you are welcome here. Come in, sit down and let us find the right fabric together.', 'आप सालों से हमारे ग्राहक हों या पहली बार आ रहे हों, आपका स्वागत है। आइए, बैठिए और मिलकर आपके लिए सही कपड़ा ढूँढ़ते हैं।')}</p>
            <blockquote className="story-quote">{t('“Helping someone make that choice is still my favourite part of being behind the counter.”', '“किसी को सही कपड़ा चुनने में मदद करना आज भी मेरे काम का सबसे पसंदीदा हिस्सा है।”')}</blockquote>
          </section>
          <footer className="story-signoff">
            <p><strong>{shop.owner}</strong></p>
            <SiteLink className="text-link" href="/catalogue/">{t('Explore the catalogue', 'कैटलॉग देखें')}</SiteLink>
          </footer>
        </div>
      </article>
      <VisitInvitation store={store} />
    </>
  )
}
