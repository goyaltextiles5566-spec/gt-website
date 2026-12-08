import { SiteLink } from '../components/SiteLink.jsx'
import { Photo } from '../components/Photo.jsx'
import { VisitInvitation } from '../components/Invitations.jsx'
import { Breadcrumb } from '../components/Breadcrumb.jsx'

export function Story({ store }) {
  const { familyTradeSince, firstMarket, shopOpened } = store.history

  return (
    <>
      <section className="page-intro">
        <div className="container">
          <Breadcrumb><span aria-current="page">Our story</span></Breadcrumb>
          <h1>Our story</h1>
          <p>From {firstMarket} to our shop in {store.locality}, in {store.owner}’s words.</p>
        </div>
      </section>
      <article className="container story-article" aria-labelledby="story-heading">
        <section className="story-preview story-opening" data-reveal>
          <Photo photo={store.storyImage} tone="slate" variant="story" />
          <div className="story-preview-copy">
            <p className="eyebrow">{store.name}</p>
            <h2 id="story-heading">The fabric trade is in our blood</h2>
            <p>My father started his fabric business in {firstMarket} in {familyTradeSince}. He built it one customer at a time, and he taught us that good cloth is something you have to see and touch to trust.</p>
            <p>I grew up around that work. Long before I stood behind a counter myself, I was learning how a good fabric feels in the hand, how it hangs, and how the right shade can change the way a person looks in a suit. Some of it I was taught. Most of it I learned by watching.</p>
            <p>In {shopOpened}, my brother and I opened {store.name} in {store.locality}, one of the oldest and busiest markets in Delhi. It was a big step for us. We wanted to carry on what our father began, in a shop of our own, and we wanted to do it the right way.</p>
            <p>Today I run the shop. I am proud to carry on the work my father began. I try to run it the way he did: with honest advice, fair rates and time for every customer.</p>
          </div>
        </section>
        <div className="story-chapters">
          <section className="story-chapter" aria-labelledby="story-sixty-years" data-reveal>
            <h2 id="story-sixty-years">More than sixty years, one simple idea</h2>
            <p>A lot has changed since {familyTradeSince}. The market is busier. Tastes have changed, and so have the clothes people wear. But the idea at the heart of our work is the same. Fabric is something you choose with your hands and your eyes, and it is best chosen with someone who knows it well.</p>
            <p>That is why we have never tried to be complicated. We do a few things, and we try to do them well.</p>
          </section>
          <section className="story-chapter" aria-labelledby="story-what-we-do" data-reveal>
            <h2 id="story-what-we-do">What we do</h2>
            <p>At the shop, we carry fabric for suits, shirts, pants and kurta pajama. Some people come to us for a single suit length for a wedding. Some come for shirt fabric for the whole year. Some come for kurta pajama before a festival. We are happy to help with all of it.</p>
            <p>We also make fabric gift boxes. They are a neat and thoughtful way to give cloth to someone you care about, whether it is for a wedding, a festival or a special day.</p>
            <p>If you are looking for wholesale rates, I am happy to talk you through what we have. Buying in bulk is a big decision, so I like to sit down with you, hear what you need and show you the options before you decide anything.</p>
          </section>
          <section className="story-chapter" aria-labelledby="story-choosing-fabric" data-reveal>
            <h2 id="story-choosing-fabric">Tell me what you are having stitched</h2>
            <p>When you come in, tell me what you are having stitched. A suit for a wedding? Shirts for the office? Kurta pajama for Diwali? Once I know what you have in mind, I can bring out the fabrics that suit it.</p>
            <p>We put a few shades side by side. You feel the weave. You see how each fabric falls. A photo can only show so much, and a screen can never show the true colour or the true feel of cloth. This is the part that helps you choose well.</p>
            <p>There is no hurry. Take your time, look at a few more, and ask me anything. A good choice is worth a few extra minutes.</p>
          </section>
          <section className="story-chapter" aria-labelledby="story-carrying-forward" data-reveal>
            <h2 id="story-carrying-forward">Carrying it forward</h2>
            <p>I think often about how this work began. One man, one market, and a belief that people deserve honest cloth and honest advice. That belief is still what we stand on today.</p>
            <p>Whether you have been buying from us for years or you are walking in for the first time, you are welcome here. Come in, sit down and let us find the right fabric together.</p>
            <p>Helping someone make that choice is still my favourite part of being behind the counter.</p>
          </section>
          <footer className="story-signoff">
            <p><strong>{store.owner}</strong></p>
            <SiteLink className="text-link" href="/catalogue/">Explore the catalogue</SiteLink>
          </footer>
        </div>
      </article>
      <VisitInvitation store={store} />
    </>
  )
}
