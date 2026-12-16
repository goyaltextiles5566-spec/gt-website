import { SiteLink } from '../components/SiteLink.jsx'
import { Photo } from '../components/Photo.jsx'
import { VisitInvitation } from '../components/Invitations.jsx'
import { Breadcrumb } from '../components/Breadcrumb.jsx'
import { localizeStore } from '../catalogue.js'
import { useI18n } from '../lib/i18n.jsx'

export function Story({ store }) {
  const { language, t } = useI18n()
  const shop = localizeStore(store, language)

  return (
    <>
      <section className="page-intro">
        <div className="container">
          <Breadcrumb><span aria-current="page">{t('Our story', 'हमारी कहानी')}</span></Breadcrumb>
          <h1>{t('Our story', 'हमारी कहानी')}</h1>
          <p>{t(
            'From Manohar Market to Chandni Chowk, in Nitin Kumar\'s words.',
            'मनोहर मार्केट से चाँदनी चौक तक, नितिन कुमार की ज़ुबानी।',
          )}</p>
        </div>
      </section>
      <article className="container story-article" aria-labelledby="story-heading">
        <section className="story-preview story-opening" data-reveal>
          <Photo photo={shop.ownerImage || shop.storyImage} tone="slate" variant="story" eager />
          <div className="story-preview-copy">
            <p className="eyebrow">{t('Goyal Textiles', 'गोयल टेक्सटाइल्स')}</p>
            <h2 id="story-heading">{t('Cut from the same cloth', 'एक ही थान के हम')}</h2>
            <ol className="story-timeline" aria-label={t('Our family in the fabric trade', 'कपड़े के कारोबार में हमारे परिवार का सफ़र')}>
              <li>
                <strong><time dateTime="1964">1964</time> · {t('Manohar Market', 'मनोहर मार्केट')}</strong>
                <p>{t(
                  'My father started selling fabric here. No big plans, just one customer at a time. He used to say you can\'t trust cloth you haven\'t touched, and he made sure nobody ever bought from him without touching it first.',
                  'मेरे पिताजी ने यहीं कपड़े का काम शुरू किया था। कोई बड़ी योजना नहीं थी, बस एक-एक ग्राहक जोड़ते गए। वो कहा करते थे कि जिस कपड़े को हाथ से छुआ न हो, उस पर भरोसा नहीं करना चाहिए। उनकी दुकान से कोई भी बिना कपड़ा छुए नहीं गया।',
                )}</p>
                <p>{t(
                  'I grew up around that counter. Before I was old enough to work it, I was already learning to tell a good fabric by feel, to see how it falls, and to notice how the right shade can make a man stand a little taller in his suit.',
                  'मैं उसी काउंटर के आस-पास पला-बढ़ा हूँ। काम सँभालने लायक होने से पहले ही मैं हाथ लगाकर कपड़े की पहचान करना सीख गया था। कपड़ा कैसे गिरता है, और सही रंग पहनने वाले की शख़्सियत कैसे निखार देता है, ये भी।',
                )}</p>
                <blockquote className="story-quote">{t('“Nobody sat me down and taught me. I just watched him, for years.”', '“मुझे किसी ने बैठाकर नहीं सिखाया। मैं बरसों बस उन्हें देखता रहा।”')}</blockquote>
              </li>
              <li>
                <strong><time dateTime="1997">1997</time> · {t('Chandni Chowk', 'चाँदनी चौक')}</strong>
                <p>{t(
                  'Goyal Textiles opened in Chandni Chowk, in the middle of the noise and crowds of one of Delhi\'s oldest markets. We wanted a shop of our own, one that would carry on what Papa started and run the way he would have wanted.',
                  'गोयल टेक्सटाइल्स की शुरुआत चाँदनी चौक में हुई, दिल्ली के सबसे पुराने बाज़ारों में से एक, जहाँ हर तरफ़ शोर और भीड़ रहती है। हमें अपनी एक दुकान चाहिए थी, जो पिताजी के काम को आगे बढ़ाए और उसी ढंग से चले जैसा वो चाहते थे।',
                )}</p>
              </li>
              <li>
                <strong>{t('Today', 'आज')} · {t('Goyal Textiles', 'गोयल टेक्सटाइल्स')}</strong>
                <p>{t(
                  'I run the shop now, and I\'m proud to. I try to do what my father did: tell you the truth about the cloth, charge a fair price, and never rush you.',
                  'अब दुकान मैं सँभालता हूँ, और इस बात पर मुझे गर्व है। मैं कोशिश करता हूँ कि वही करूँ जो पिताजी करते थे: कपड़े के बारे में सच बताऊँ, वाजिब दाम लूँ, और किसी को जल्दी न मचाऊँ।',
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
            <h2 id="story-sixty-years">{t('Sixty years on, same idea', 'साठ साल बाद भी वही सोच')}</h2>
            <p>{t(
              'A lot has changed since 1964. The market is busier, fashions come and go, and people dress differently. But the way we work hasn\'t. You pick fabric with your hands and eyes, and it helps to have someone beside you who knows it well.',
              '1964 से अब तक बहुत कुछ बदल गया है। बाज़ार में भीड़ बढ़ गई है, फ़ैशन आते-जाते रहते हैं, और लोगों के पहनावे भी बदल गए हैं। पर हमारा काम करने का तरीका नहीं बदला। कपड़ा हाथों और आँखों से चुना जाता है, और उस वक़्त किसी जानकार का साथ हो तो बात ही अलग होती है।',
            )}</p>
            <p>{t('That\'s why we\'ve kept things simple. We do a few things, and we try to do them properly.', 'इसीलिए हमने काम को सीधा-सादा रखा है। हम कुछ ही चीज़ें करते हैं, पर पूरे मन से।')}</p>
          </section>
          <section className="story-chapter" aria-labelledby="story-what-we-do" data-reveal>
            <h2 id="story-what-we-do">{t('What we do', 'हम क्या करते हैं')}</h2>
            <p>{t(
              'We sell fabric for suits, shirts, pants and kurta pajama. Some people come for one suit length for a wedding. Some stock up on shirt fabric for the year. Some drop in before Diwali for kurta pajama. Whatever it is, we\'re glad to help.',
              'हमारे यहाँ सूट, शर्ट, पैंट और कुर्ता-पजामा के कपड़े मिलते हैं। कोई शादी के लिए एक सूट का कपड़ा लेने आता है। कोई पूरे साल की शर्टिंग एक साथ ले जाता है। कोई दिवाली से पहले कुर्ता-पजामा लेने आ जाता है। जो भी ज़रूरत हो, हमें मदद करके ख़ुशी होती है।',
            )}</p>
            <p>{t('We also put together fabric gift boxes, a lovely way to give someone cloth for a wedding, a festival or any special day.', 'हम कपड़े के गिफ़्ट बॉक्स भी तैयार करते हैं। शादी, त्योहार या किसी ख़ास मौक़े पर अपनों को कपड़ा तोहफ़े में देने का ये बढ़िया तरीका है।')}</p>
            <p>{t('Looking for wholesale? Come and sit with me. Buying in bulk is a big decision, so I\'d rather hear what you need and show you what we have before you decide anything.', 'थोक में लेना हो तो आइए, बैठकर बात करते हैं। थोक में ख़रीदना बड़ा फ़ैसला होता है, इसलिए मैं पहले आपकी ज़रूरत सुनना चाहता हूँ और फिर अपने पास जो है वो दिखाना चाहता हूँ, उसके बाद ही आप कोई फ़ैसला करें।')}</p>
          </section>
          <section className="story-chapter" aria-labelledby="story-choosing-fabric" data-reveal>
            <h2 id="story-choosing-fabric">{t('Tell me what you\'re getting stitched', 'बताइए, क्या सिलवा रहे हैं')}</h2>
            <p>{t('When you walk in, just tell me what it\'s for. A wedding suit? Shirts for office? Kurta pajama for Diwali? Once I know, I\'ll bring out the fabrics that suit it.', 'दुकान पर आइए तो बस बता दीजिए कि कपड़ा किसके लिए है। शादी का सूट? दफ़्तर की शर्ट? दिवाली का कुर्ता-पजामा? जैसे ही मुझे पता चलेगा, मैं उसी हिसाब से कपड़े निकाल दूँगा।')}</p>
            <p>{t('We lay a few shades next to each other. You feel the weave and see how each piece falls. A photo can\'t show you the real colour or the real feel of cloth, and a screen never will. This is where you find the one you want.', 'कुछ रंग साथ-साथ रखते हैं। आप बुनाई को छूकर देखते हैं, और देखते हैं कि हर कपड़ा कैसे गिरता है। फ़ोटो में कपड़े का असली रंग और असली एहसास नहीं आ पाता, और स्क्रीन पर तो कभी नहीं आएगा। असली पसंद यहीं बनती है।')}</p>
            <p>{t('No hurry. Look at a few more, ask me anything. A few extra minutes is worth it for something you\'ll wear for years.', 'कोई जल्दी नहीं है। दो-चार और देख लीजिए, जो पूछना हो पूछिए। जो कपड़ा बरसों पहनना है, उसके लिए चंद मिनट ज़्यादा लगाना ठीक ही है।')}</p>
          </section>
          <section className="story-chapter" aria-labelledby="story-carrying-forward" data-reveal>
            <h2 id="story-carrying-forward">{t('Carrying it forward', 'इसी काम को आगे बढ़ाते हुए')}</h2>
            <p>{t('I often think about how it all began: one man, one market, and a belief that people deserve honest cloth and honest advice. That\'s still what we stand on.', 'मैं अक्सर सोचता हूँ कि ये सब कैसे शुरू हुआ था: एक आदमी, एक बाज़ार, और ये यक़ीन कि लोग सच्चे कपड़े और सच्ची सलाह के हक़दार हैं। हम आज भी इसी बात पर टिके हैं।')}</p>
            <p>{t('Whether you\'ve been with us for years or you\'re walking in for the first time, you\'re welcome here. Come in, sit down, and let\'s find the right fabric together.', 'चाहे आप बरसों से हमारे यहाँ आ रहे हों या पहली बार आ रहे हों, आपका यहाँ स्वागत है। आइए, बैठिए, और साथ मिलकर सही कपड़ा ढूँढ़ते हैं।')}</p>
            <blockquote className="story-quote">{t('“Helping someone find the one they\'ll love is still my favourite part of standing behind this counter.”', '“किसी को उसका पसंदीदा कपड़ा चुनने में मदद करना आज भी इस काउंटर के पीछे खड़े होने का मेरा सबसे प्यारा हिस्सा है।”')}</blockquote>
          </section>
          <footer className="story-signoff">
            <p><strong>{t('Nitin Kumar', 'नितिन कुमार')}</strong></p>
            <SiteLink className="text-link" href="/catalogue/">{t('Explore the catalogue', 'कैटलॉग देखें')}</SiteLink>
          </footer>
        </div>
      </article>
      <VisitInvitation store={store} />
    </>
  )
}
