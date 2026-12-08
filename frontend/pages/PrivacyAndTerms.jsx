import { SiteLink } from '../components/SiteLink.jsx'
import { Breadcrumb } from '../components/Breadcrumb.jsx'
import { displayPhone } from '../lib/format.jsx'

export function PrivacyAndTerms({ store }) {
  return (
    <>
      <section className="page-intro">
        <div className="container">
          <Breadcrumb><span aria-current="page">Privacy &amp; terms</span></Breadcrumb>
          <h1>Privacy &amp; terms</h1>
          <p>Using the {store.name} catalogue and getting in touch with our shop.</p>
        </div>
      </section>
      <div className="section container">
        <div className="policy-content">
          <section>
            <h2>Using the catalogue</h2>
            <p>The catalogue helps you browse fabrics and plan a shop visit. Contact us to confirm current prices, colours and stock, or to discuss bulk orders. Items marked Sample are illustrative.</p>
          </section>
          <section>
            <h2>Website privacy</h2>
            <p>Catalogue searches run in your browser. Our hosting provider may process technical details such as your IP address, browser information and the pages you request to deliver and secure the site.</p>
          </section>
          <section>
            <h2>Phone and WhatsApp enquiries</h2>
            <p>When you contact us, we use your phone number and the details you share to respond to and follow up on your enquiry. WhatsApp handles messages according to its own privacy policy.</p>
            <p className="policy-links">
              <SiteLink className="text-link" href="https://www.whatsapp.com/legal/privacy-policy">WhatsApp Privacy Policy</SiteLink>
            </p>
          </section>
          {store.mapEmbed && (
            <section>
              <h2>Google Maps</h2>
              <p>When the embedded map loads on the Visit the shop page, your browser connects to Google. Google may use cookies depending on your browser settings. Use of the map is subject to Google’s terms and privacy policy.</p>
              <p className="policy-links">
                <SiteLink className="text-link" href="https://www.google.com/help/terms_maps/">Google Maps Terms</SiteLink>
                <SiteLink className="text-link" href="https://policies.google.com/privacy">Google Privacy Policy</SiteLink>
              </p>
            </section>
          )}
          <section>
            <h2>Privacy questions</h2>
            <p>Contact the shop if you have a privacy question or want to ask us to correct or delete personal details you shared with us.</p>
            <p className="policy-links">
              {store.phone && <SiteLink className="text-link" href={`tel:${store.phone}`}>Call {displayPhone(store.phone)}</SiteLink>}
              <SiteLink className="text-link" href="/visit/">Shop contact details</SiteLink>
            </p>
          </section>
        </div>
      </div>
    </>
  )
}
