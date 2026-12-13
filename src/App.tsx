import { FormEvent, useEffect, useState } from 'react';
import {
  ArrowRight,
  Check,
  ChevronDown,
  Compass,
  Globe2,
  Headphones,
  MapPin,
  Menu,
  Plane,
  ShieldCheck,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';

type Review = {
  id: string;
  name: string;
  location: string;
  rating: number;
  message: string;
  created_at: string;
};

type ReviewForm = {
  name: string;
  location: string;
  rating: number;
  message: string;
};

const initialForm: ReviewForm = {
  name: '',
  location: '',
  rating: 5,
  message: '',
};

const services = [
  {
    icon: Plane,
    eyebrow: 'Seamless departures',
    title: 'Flights that fit your plans',
    copy: 'Smart routes, thoughtful timing, and support from take-off to touch-down.',
  },
  {
    icon: Compass,
    eyebrow: 'Made for you',
    title: 'Tailored travel packages',
    copy: 'From a city escape to a once-in-a-lifetime adventure, we shape the details around you.',
  },
  {
    icon: Globe2,
    eyebrow: 'Travel closer',
    title: 'South Africa travel guidance',
    copy: 'Clear, practical help so every important detail feels simple before you explore closer to home.',
  },
];

const destinations = [
  { number: '01', name: 'Cape Town', detail: 'Coastlines, culture & mountain air', className: 'destination-cape' },
  { number: '02', name: 'Kruger National Park', detail: 'Wild beauty and unforgettable game drives', className: 'destination-kruger' },
  { number: '03', name: 'Garden Route', detail: 'Forest roads, ocean views & small-town charm', className: 'destination-garden' },
];

function StarRating({ rating, size = 16 }: { rating: number; size?: number }) {
  return (
    <span className="star-rating" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Star key={star} size={size} fill={star <= rating ? 'currentColor' : 'none'} />
      ))}
    </span>
  );
}

function App() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [reviewForm, setReviewForm] = useState<ReviewForm>(initialForm);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [isLoadingReviews, setIsLoadingReviews] = useState(true);
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  const [reviewError, setReviewError] = useState('');
  const [reviewSuccess, setReviewSuccess] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    async function loadReviews() {
      if (!supabase) {
        setReviewError('Reviews are temporarily unavailable. Please check back soon.');
        setIsLoadingReviews(false);
        return;
      }

      const { data, error } = await supabase
        .from('travel_reviews')
        .select('id, name, location, rating, message, created_at')
        .order('created_at', { ascending: false });

      if (error) {
        setReviewError('Reviews are temporarily unavailable. Please check back soon.');
      } else {
        setReviews((data ?? []) as Review[]);
      }
      setIsLoadingReviews(false);
    }

    void loadReviews();
  }, []);

  const averageRating = reviews.length
    ? (reviews.reduce((total, review) => total + review.rating, 0) / reviews.length).toFixed(1)
    : '5.0';

  function updateReviewField<K extends keyof ReviewForm>(field: K, value: ReviewForm[K]) {
    setReviewForm((current) => ({ ...current, [field]: value }));
    setReviewError('');
    setReviewSuccess(false);
  }

  async function handleReviewSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = reviewForm.name.trim();
    const location = reviewForm.location.trim();
    const message = reviewForm.message.trim();

    if (name.length < 2 || message.length < 10) {
      setReviewError('Please add your name and a review of at least 10 characters.');
      return;
    }

    if (!supabase) {
      setReviewError('Reviews are temporarily unavailable. Please check back soon.');
      return;
    }

    setIsSubmittingReview(true);
    setReviewError('');

    const { data, error } = await supabase
      .from('travel_reviews')
      .insert({ name, location, rating: reviewForm.rating, message })
      .select('id, name, location, rating, message, created_at')
      .maybeSingle();

    if (error || !data) {
      setReviewError('We could not send your review. Please try again.');
    } else {
      setReviews((current) => [data as Review, ...current]);
      setReviewForm(initialForm);
      setReviewSuccess(true);
    }

    setIsSubmittingReview(false);
  }

  function closeMobileMenu() {
    setMobileMenuOpen(false);
  }

  return (
    <div className="site-shell">
      <header className="site-header">
        <a className="brand" href="#top" onClick={closeMobileMenu} aria-label="Mzansi Travel Solutions home">
          <img src="/8da79f45-aac9-4ff2-9370-7ec43966a203.jpeg" alt="Mzansi Travel Solutions" />
          <span>
            <strong>Mzansi</strong>
            <small>Travel Solutions</small>
          </span>
        </a>

        <button
          className="mobile-menu-button"
          type="button"
          aria-label={mobileMenuOpen ? 'Close navigation' : 'Open navigation'}
          onClick={() => setMobileMenuOpen((open) => !open)}
        >
          {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>

        <nav className={`site-nav ${mobileMenuOpen ? 'site-nav-open' : ''}`} aria-label="Main navigation">
          <a href="#journeys" onClick={closeMobileMenu}>Journeys</a>
          <a href="#services" onClick={closeMobileMenu}>How we help</a>
          <a href="#reviews" onClick={closeMobileMenu}>Reviews</a>
          <a href="#contact" onClick={closeMobileMenu}>Contact</a>
          <a className="nav-cta" href="#contact" onClick={closeMobileMenu}>Plan my trip <ArrowRight size={15} /></a>
        </nav>
      </header>

      <main id="top">
        <section className="hero-section">
          <div className="hero-copy">
            <div className="eyebrow"><span className="eyebrow-dot" /> Your journey, beautifully handled</div>
            <h1>See more of South Africa. <em>Feel at home.</em></h1>
            <p className="hero-description">
              Travel planning with a South African spirit — personal, considered, and made to leave you with stories worth telling.
            </p>
            <div className="hero-actions">
              <a className="button button-dark" href="#contact">Start planning <ArrowRight size={17} /></a>
              <a className="text-link" href="#journeys">Explore ideas <ChevronDown size={17} /></a>
            </div>
            <div className="hero-notes">
              <span><Check size={15} /> Personal support</span>
              <span><Check size={15} /> Thoughtful itineraries</span>
            </div>
          </div>

          <div className="hero-visual">
            <div className="hero-orbit orbit-one" />
            <div className="hero-orbit orbit-two" />
            <div className="hero-card">
              <div className="hero-card-topline"><span>EST. 2024</span><span>RSA <MapPin size={12} /></span></div>
              <img src="/8da79f45-aac9-4ff2-9370-7ec43966a203.jpeg" alt="Mzansi Travel Solutions logo" />
              <div className="hero-card-footer"><span>Explore</span><span className="hero-card-line" /><span>Experience</span><span className="hero-card-line" /><span>Discover</span></div>
            </div>
            <div className="floating-note floating-note-top"><Sparkles size={17} /><span><strong>Made around you</strong><small>Travel that feels personal</small></span></div>
            <div className="floating-note floating-note-bottom"><span className="floating-note-icon"><ShieldCheck size={18} /></span><span><strong>Travel with confidence</strong><small>Support when you need it</small></span></div>
          </div>
        </section>

        <section className="trust-strip" aria-label="Why travelers choose Mzansi">
          <span>Travel thoughtfully</span>
          <span className="trust-divider" />
          <span>From Mzansi, for South Africa</span>
          <span className="trust-divider" />
          <span>Here for every mile</span>
        </section>

        <section className="section journeys-section" id="journeys">
          <div className="section-heading split-heading">
            <div><span className="section-kicker">Where next?</span><h2>Go somewhere<br /><em>that stays with you.</em></h2></div>
            <p>Whether you are dreaming of a quick escape or planning the big one, we bring the right details together so you can enjoy discovering South Africa.</p>
          </div>
          <div className="destination-grid">
            {destinations.map((destination) => (
              <a className={`destination-card ${destination.className}`} href="#contact" key={destination.name}>
                <span className="destination-number">{destination.number}</span>
                <div className="destination-content"><h3>{destination.name}</h3><p>{destination.detail}</p><span className="circle-arrow"><ArrowRight size={17} /></span></div>
              </a>
            ))}
          </div>
        </section>

        <section className="section services-section" id="services">
          <div className="section-heading centered-heading"><span className="section-kicker">The Mzansi way</span><h2>More than a booking.<br /><em>A better way to travel.</em></h2></div>
          <div className="service-grid">
            {services.map((service) => {
              const Icon = service.icon;
              return <article className="service-card" key={service.title}><div className="service-icon"><Icon size={22} /></div><span className="service-eyebrow">{service.eyebrow}</span><h3>{service.title}</h3><p>{service.copy}</p><a className="service-link" href="#contact">Learn more <ArrowRight size={15} /></a></article>;
            })}
          </div>
        </section>

        <section className="section promise-section">
          <div className="promise-visual"><span className="promise-stamp">Mzansi<br />Travel<br />Solutions</span><div className="promise-sun" /><div className="promise-label">The art of going well</div></div>
          <div className="promise-copy"><span className="section-kicker">A little more care</span><h2>Your trip should feel like <em>yours.</em></h2><p>We listen first, then take care of the details that turn travel plans into an experience you can look forward to. Clear advice, warm support, and a plan that makes sense for you.</p><div className="promise-list"><span><Check size={16} /> Honest, helpful guidance</span><span><Check size={16} /> Support before and during your trip</span><span><Check size={16} /> Plans built around your pace</span></div><a className="button button-outline" href="#contact">Talk to our team <ArrowRight size={16} /></a></div>
        </section>

        <section className="section reviews-section" id="reviews">
          <div className="section-heading split-heading reviews-heading"><div><span className="section-kicker">From our travelers</span><h2>Real journeys.<br /><em>Real words.</em></h2></div><div className="review-score"><strong>{averageRating}</strong><StarRating rating={5} size={17} /><span>{reviews.length ? `${reviews.length} traveler${reviews.length === 1 ? '' : 's'} rated us` : 'Be the first to rate us'}</span></div></div>
          {reviewError && !reviewOpen && <p className="inline-message error-message">{reviewError}</p>}
          <div className="review-list">
            {isLoadingReviews ? <div className="empty-reviews"><span className="loading-dot" /> Loading traveler reviews</div> : reviews.length ? reviews.slice(0, 6).map((review) => <article className="review-card" key={review.id}><div className="review-card-top"><StarRating rating={review.rating} /><span>{new Date(review.created_at).toLocaleDateString('en-ZA', { month: 'short', year: 'numeric' })}</span></div><p>“{review.message}”</p><div className="review-author"><span className="avatar">{review.name.charAt(0).toUpperCase()}</span><span><strong>{review.name}</strong><small>{review.location || 'Mzansi traveler'}</small></span></div></article>) : <div className="empty-reviews"><Star size={20} /><strong>Your experience could be the first story here.</strong><span>Share how we helped you travel.</span></div>}
          </div>
          <button className="button button-dark review-trigger" type="button" onClick={() => { setReviewOpen((open) => !open); setReviewSuccess(false); }}>{reviewOpen ? 'Close review form' : 'Share your experience'} <ArrowRight size={16} /></button>
          {reviewOpen && <form className="review-form" onSubmit={handleReviewSubmit}><div className="review-form-heading"><div><span className="section-kicker">Your voice matters</span><h3>How did we do?</h3></div><button type="button" className="close-form" onClick={() => setReviewOpen(false)} aria-label="Close review form"><X size={19} /></button></div><div className="form-grid"><label>Name<input value={reviewForm.name} onChange={(event) => updateReviewField('name', event.target.value)} placeholder="Your name" maxLength={80} required /></label><label>Your city or province<input value={reviewForm.location} onChange={(event) => updateReviewField('location', event.target.value)} placeholder="e.g. Johannesburg, Gauteng" maxLength={80} /></label></div><label className="rating-field">Your rating<span className="rating-picker">{[1, 2, 3, 4, 5].map((star) => <button type="button" key={star} aria-label={`Rate ${star} out of 5`} className={star <= reviewForm.rating ? 'selected' : ''} onClick={() => updateReviewField('rating', star)}><Star size={27} fill="currentColor" /></button>)}</span></label><label>Tell us about your experience<textarea value={reviewForm.message} onChange={(event) => updateReviewField('message', event.target.value)} placeholder="What made your journey special?" maxLength={600} rows={4} required /></label>{reviewError && <p className="inline-message error-message">{reviewError}</p>}{reviewSuccess && <p className="inline-message success-message">Thank you for sharing your experience.</p>}<button className="button button-gold" type="submit" disabled={isSubmittingReview}>{isSubmittingReview ? 'Sending review…' : 'Submit review'} <ArrowRight size={16} /></button></form>}
        </section>

        <section className="contact-section" id="contact">
          <div className="contact-main"><span className="section-kicker">Let’s make a plan</span><h2>Your next chapter<br /><em>starts here.</em></h2><p>Tell us where in South Africa you would like to go. We will help you take the first step.</p><div className="contact-actions"><a className="contact-detail" href="tel:0658066510"><span className="contact-detail-icon"><Headphones size={18} /></span><span><small>Call us</small><strong>065 806 6510</strong></span></a><a className="contact-detail" href="mailto:mzansitravelsolutions26@gmail.com"><span className="contact-detail-icon"><Sparkles size={18} /></span><span><small>Email us</small><strong>mzansitravelsolutions26@gmail.com</strong></span></a></div></div>
          <div className="contact-side"><div className="contact-side-icon"><ShieldCheck size={25} /></div><h3>Payment made simple</h3><p>Once your itinerary is confirmed, we will guide you through a secure payment process with clear details at every step.</p><a className="text-link light-link" href="mailto:mzansitravelsolutions26@gmail.com">Ask about your trip <ArrowRight size={16} /></a></div>
        </section>
      </main>

      <footer className="site-footer"><a className="footer-brand" href="#top">Mzansi <span>Travel Solutions</span></a><p>Explore. Experience. Discover.</p><span>© {new Date().getFullYear()} Mzansi Travel Solutions</span></footer>
    </div>
  );
}

export default App;
