import { useState, useEffect } from 'react';
import { Heart, Utensils, Users, Leaf, Building, TrendingUp, Package, MapPin, Star, ArrowRight, CheckCircle, Award, Globe } from 'lucide-react';
import { useNavigate } from 'react-router-dom';


const heroImages = [
  "https://imageio.forbes.com/specials-images/imageserve/67e5214aae25f521f4794804/A-couple-is-taking-a-bag-of-food-at-the-food-and-clothes-bank/0x0.jpg?width=960&dpr=1.5",
  "https://images.unsplash.com/photo-1461354464878-ad92f492a5a0?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
  "https://images.unsplash.com/photo-1599059813005-11265ba4b4ce?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
  "https://plus.unsplash.com/premium_photo-1683140538884-07fb31428ca6?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
];





const GoogleFontsLink = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@700;800&family=Space+Grotesk:wght@700&family=Outfit:wght@300;400;500;600;700;800;900&display=swap');

    .rebite-logo-text {
      font-family: 'Outfit', sans-serif;
      font-size: 28px;
      font-weight: 600;
      letter-spacing: -0.5px;
      line-height: 1;
      position: relative;
      top: 1px;
      margin-left: -8px;
      color: #00D563;
    }

    .rebite-logo-text-footer {
      font-family: 'Outfit', sans-serif;
      font-size: 28px;
      font-weight: 600;
      letter-spacing: -0.5px;
      line-height: 1;
      position: relative;
      top: 1px;
      margin-left: -8px;
      color: #00D563;
    }
  `}</style>
);

const Navbar = () => {
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [lastScrollY, setLastScrollY] = useState(0);
  const [navVisible, setNavVisible] = useState(true);

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;

      if (currentScrollY > 100) {
        setScrolled(true);
        if (currentScrollY > lastScrollY) {
          setNavVisible(false);
        } else {
          setNavVisible(true);
        }
      } else {
        setScrolled(false);
        setNavVisible(true);
      }

      setLastScrollY(currentScrollY);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [lastScrollY]);

  return (
    <nav style={{
      ...styles.navbar,
      background: scrolled ? 'rgba(255, 255, 255, 0.97)' : 'rgba(255, 255, 255, 0.92)',
      backdropFilter: 'blur(12px)',
      boxShadow: scrolled ? '0 4px 24px rgba(0,0,0,0.07)' : 'none',
      transform: navVisible ? 'translateY(0)' : 'translateY(-100%)',
      transition: 'all 0.3s ease'
    }}>
      <div style={styles.navContainer}>
        <div style={styles.navContent}>

          <div style={styles.logoContainer}>
            <img src="/rebite_logo.png" alt="Rebite Logo" style={{ height: '44px', display: 'block' }} />
            <span className="rebite-logo-text">Rebite</span>
          </div>

          <div style={styles.navLinks}>
            <a href="#home" style={styles.navLink}>Home</a>
            <a href="#how-it-works" style={styles.navLink}>How It Works</a>
            <a href="#impact" style={styles.navLink}>Impact</a>
            <a href="#testimonials" style={styles.navLink}>Testimonials</a>
          </div>

          <button
            onClick={() => navigate("/login")}
            style={styles.loginBtn}
          >
            Login
          </button>
        </div>
      </div>
    </nav>
  );
};


const Footer = () => {
  return (
    <footer style={styles.footer}>
      <div style={styles.footerContainer}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '64px', marginBottom: '48px' }}>

          {/* Brand + tagline */}
          <div style={{ flex: '1.5', maxWidth: '440px' }}>
            <div style={styles.footerLogo}>
              <img src="/rebite_logo.png" alt="Rebite Logo" style={{ height: '44px', display: 'block' }} />
              <span className="rebite-logo-text-footer">Rebite</span>
            </div>
            <p style={styles.footerDescription}>
              Connecting surplus food with communities in need, creating a more sustainable and equitable food system.
            </p>
          </div>

          {/* Quick Links */}
          <div style={{ flex: 1 }}>
            <h3 style={styles.footerHeading}>Quick Links</h3>
            <ul style={styles.footerList}>
              <li><a href="#home" style={styles.footerLink}>Home</a></li>
              <li><a href="#how-it-works" style={styles.footerLink}>How It Works</a></li>
              <li><a href="#impact" style={styles.footerLink}>Our Impact</a></li>
              <li><a href="#testimonials" style={styles.footerLink}>Testimonials</a></li>
            </ul>
          </div>

          {/* Join Us */}
          <div style={{ flex: 1 }}>
            <h3 style={styles.footerHeading}>Join Us</h3>
            <ul style={styles.footerList}>
              <li><a href="/login" style={styles.footerLink}>Donor Login</a></li>
              <li><a href="/login" style={styles.footerLink}>NGO Login</a></li>
              <li><a href="/signup" style={styles.footerLink}>Register Now</a></li>
            </ul>
          </div>

          {/* Contact Info */}
          <div style={{ flex: 1 }}>
            <h3 style={styles.footerHeading}>Contact</h3>
            <ul style={styles.footerList}>
              <li style={styles.footerLink}>support@rebite.org</li>
              <li style={styles.footerLink}>+1 (555) 000-0000</li>
              <li style={styles.footerLink}>123 Sustainability Way</li>
            </ul>
          </div>
        </div>

        <div style={styles.footerBottom}>
          <p style={styles.copyright}>© 2025 Rebite. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};


const sampleFeedbacks = [
  { id: 's1', name: 'Sarah Chen', role: 'Restaurant Manager, Golden Spoon', message: 'Rebite has transformed how we handle surplus food. Instead of throwing away perfectly good meals, we now connect with local shelters and food banks.', rating: 5 },
  { id: 's2', name: 'Marcus Johnson', role: 'Director, Downtown Food Bank', message: 'The platform has streamlined our food collection process significantly. We can now access fresh produce and prepared meals from multiple sources.', rating: 5 },
  { id: 's3', name: 'Emily Rodriguez', role: 'Store Manager, Fresh Valley Market', message: "We've reduced our food waste by 75% since joining Rebite. Knowing our surplus food helps families in need makes it all worthwhile.", rating: 5 },
  { id: 's4', name: 'David Park', role: 'Volunteer Coordinator, Helping Hands', message: "Being part of Rebite's network has allowed us to coordinate food distribution more effectively. Real-time updates make volunteer work much more efficient.", rating: 5 }
];


const Home = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const navigate = useNavigate();
  const [content, setContent] = useState({
    hero_title: "Fighting Food Waste,\nFeeding Communities",
    hero_subtitle: "Connect surplus food from restaurants and stores with communities in need. Together, we can reduce waste and create a more sustainable future.",
    hero_image_1: heroImages[0],
    hero_image_2: heroImages[1],
    hero_image_3: heroImages[2],
    hero_image_4: heroImages[3],
    meals_saved_total: "125k+",
    waste_prevented_total: "423",
    impact_food_donated: "847,293",
    impact_meals_provided: "1,269,440",
    impact_co2_saved: "423",
    impact_partner_orgs: "2,500+"
  });
  const [feedbacks, setFeedbacks] = useState([]);
  const [loadingFeedback, setLoadingFeedback] = useState(true);
  const [feedbackSlide, setFeedbackSlide] = useState(0);

  // Inject fbFadeIn animation once
  useEffect(() => {
    const id = 'fb-fade-style';
    if (!document.getElementById(id)) {
      const s = document.createElement('style');
      s.id = id;
      s.textContent = `@keyframes fbFadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }`;
      document.head.appendChild(s);
    }
  }, []);

  useEffect(() => {
    const fetchHomeContent = async () => {
      try {
        const response = await fetch("http://127.0.0.1:8000/api/home-content/");
        if (response.ok) {
          const data = await response.json();
          setContent(data);
        }
      } catch (err) {
        console.error("Error fetching home content:", err);
      }
    };

    const fetchFeedback = async () => {
      try {
        const response = await fetch("http://127.0.0.1:8000/api/feedback/approved/");
        if (response.ok) {
          const data = await response.json();
          setFeedbacks(data);
        }
      } catch (err) {
        console.error("Error fetching feedback:", err);
      } finally {
        setLoadingFeedback(false);
      }
    };

    fetchHomeContent();
    fetchFeedback();
  }, []);

  const dynamicHeroImages = [
    content.hero_file_1 || content.hero_image_1 || heroImages[0],
    content.hero_file_2 || content.hero_image_2 || heroImages[1],
    content.hero_file_3 || content.hero_image_3 || heroImages[2],
    content.hero_file_4 || content.hero_image_4 || heroImages[3]
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % dynamicHeroImages.length);
    }, 4000);
    return () => clearInterval(interval);
  }, [dynamicHeroImages.length]);

  // Auto-advance feedback slideshow
  useEffect(() => {
    if (feedbacks.length < 2) return;
    const fbInterval = setInterval(() => {
      setFeedbackSlide(prev => (prev + 1) % feedbacks.length);
    }, 5000);
    return () => clearInterval(fbInterval);
  }, [feedbacks.length]);

  return (
    <div style={styles.container}>
      <GoogleFontsLink />
      <Navbar />


      <section id="home" style={styles.hero}>

        <div style={styles.slideshowContainer}>
          {dynamicHeroImages.map((image, index) => (
            <div
              key={index}
              style={{
                ...styles.slide,
                opacity: currentSlide === index ? 1 : 0,
                backgroundImage: `url(${image})`
              }}
            />
          ))}

          <div style={styles.overlay} />
        </div>

        <div style={styles.heroContent}>
          <div style={styles.heroTextSide}>
            <h1 style={styles.heroTitle}>
              {content.hero_title.split('\n').map((line, i, arr) => (
                <span key={i}>
                  {i === 1 ? <span style={styles.heroTitleAccent}>{line}</span> : line}
                  {i === 0 && arr.length > 1 && <br />}
                </span>
              ))}
            </h1>
            <p style={styles.heroSubtitle}>
              {content.hero_subtitle}
            </p>

            <div style={styles.statsRow}>
              <div style={styles.statItem}>
                <div style={styles.statValue}>{content.meals_saved_total}</div>
                <div style={styles.statLabel}>Meals Saved</div>
              </div>
              <div style={styles.statDivider} />
              <div style={styles.statItem}>
                <div style={styles.statValue}>{content.waste_prevented_total}</div>
                <div style={styles.statLabel}>Tons Waste Prevented</div>
              </div>
            </div>
          </div>
        </div>


        <div style={styles.indicators}>
          {dynamicHeroImages.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentSlide(index)}
              style={{
                ...styles.indicator,
                background: currentSlide === index ? '#00D563' : 'rgba(255,255,255,0.4)',
                width: currentSlide === index ? '32px' : '8px'
              }}
            />
          ))}
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" style={styles.section}>
        <div style={styles.sectionContainer}>
          <div style={styles.sectionHeader}>
            <h2 style={styles.sectionTitle}>How It Works</h2>
            <p style={styles.sectionSubtitle}>
              Our simple three-step process makes food donation and collection effortless for everyone involved.
            </p>
          </div>

          <div style={styles.processGrid}>
            <div style={styles.processCard}>
              <div style={styles.processIconWrapper}>
                <div style={styles.processIcon}>
                  <Package size={28} color="#00D563" />
                </div>
              </div>
              <h3 style={styles.processCardTitle}>For Food Donors</h3>
              <div style={styles.stepsList}>
                <div style={styles.stepItem}>
                  <div style={styles.stepNumber}>1</div>
                  <div style={styles.stepContent}>
                    <h4 style={styles.stepTitle}>List Surplus Food</h4>
                    <p style={styles.stepText}>Upload details about your available food items, including quantity, expiry date, and pickup location.</p>
                  </div>
                </div>
                <div style={styles.stepItem}>
                  <div style={styles.stepNumber}>2</div>
                  <div style={styles.stepContent}>
                    <h4 style={styles.stepTitle}>Get Matched</h4>
                    <p style={styles.stepText}>Our system automatically matches your donation with nearby organizations and individuals in need.</p>
                  </div>
                </div>
                <div style={styles.stepItem}>
                  <div style={styles.stepNumber}>3</div>
                  <div style={styles.stepContent}>
                    <h4 style={styles.stepTitle}>Schedule Pickup</h4>
                    <p style={styles.stepText}>Coordinate pickup time and method with recipients, or arrange for our volunteer delivery service.</p>
                  </div>
                </div>
              </div>
            </div>

            <div style={styles.processCard}>
              <div style={styles.processIconWrapper}>
                <div style={styles.processIcon}>
                  <Heart size={28} color="#00D563" />
                </div>
              </div>
              <h3 style={styles.processCardTitle}>For Food Recipients</h3>
              <div style={styles.stepsList}>
                <div style={styles.stepItem}>
                  <div style={styles.stepNumber}>1</div>
                  <div style={styles.stepContent}>
                    <h4 style={styles.stepTitle}>Browse Available Food</h4>
                    <p style={styles.stepText}>Search through available food donations in your area using our easy-to-use filtering system.</p>
                  </div>
                </div>
                <div style={styles.stepItem}>
                  <div style={styles.stepNumber}>2</div>
                  <div style={styles.stepContent}>
                    <h4 style={styles.stepTitle}>Request Items</h4>
                    <p style={styles.stepText}>Submit requests for food items that meet your organization's needs and dietary requirements.</p>
                  </div>
                </div>
                <div style={styles.stepItem}>
                  <div style={styles.stepNumber}>3</div>
                  <div style={styles.stepContent}>
                    <h4 style={styles.stepTitle}>Collect Food</h4>
                    <p style={styles.stepText}>Pick up your requested items at the scheduled time or receive them through our delivery network.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Our Impact Section */}
      <section id="impact" style={styles.impactSection}>
        <div style={styles.sectionContainer}>
          <div style={styles.sectionHeader}>
            <h2 style={styles.sectionTitle}>Our Impact</h2>
            <p style={styles.sectionSubtitle}>
              Together, we're making a real difference in communities across the country.
            </p>
          </div>

          <div style={styles.impactGrid}>
            <div style={styles.impactCard}>
              <div style={{ ...styles.impactIcon, background: 'rgba(0, 213, 99, 0.1)' }}>
                <Utensils size={32} color="#00D563" />
              </div>
              <div style={styles.impactValue}>{content.impact_food_donated}</div>
              <div style={styles.impactLabel}>Pounds of Food Donated</div>
            </div>
            <div style={styles.impactCard}>
              <div style={{ ...styles.impactIcon, background: 'rgba(0, 213, 99, 0.1)' }}>
                <Users size={32} color="#00D563" />
              </div>
              <div style={styles.impactValue}>{content.impact_meals_provided}</div>
              <div style={styles.impactLabel}>Meals Provided</div>
            </div>
            <div style={styles.impactCard}>
              <div style={{ ...styles.impactIcon, background: 'rgba(0, 213, 99, 0.1)' }}>
                <Leaf size={32} color="#00D563" />
              </div>
              <div style={styles.impactValue}>{content.impact_co2_saved}</div>
              <div style={styles.impactLabel}>Tons CO₂ Saved</div>
            </div>
            <div style={styles.impactCard}>
              <div style={{ ...styles.impactIcon, background: 'rgba(0, 213, 99, 0.1)' }}>
                <Building size={32} color="#00D563" />
              </div>
              <div style={styles.impactValue}>{content.impact_partner_orgs}</div>
              <div style={styles.impactLabel}>Partner Organizations</div>
            </div>
          </div>
        </div>
      </section>

      {/* Trusted Partners Section */}
      <section style={styles.section}>
        <div style={styles.sectionContainer}>
          <div style={styles.sectionHeader}>
            <h2 style={styles.sectionTitle}>Trusted Partners</h2>
            <p style={styles.sectionSubtitle}>
              We work with leading organizations to maximize our impact and reach.
            </p>
          </div>

          <div style={styles.partnersGrid}>
            {[1, 2, 3, 4].map(num => {
              const name = content[`partner_${num}_name`];
              const type = content[`partner_${num}_type`];

              return (
                <div key={num} style={styles.partnerCard}>
                  <div style={{ ...styles.partnerIcon, background: 'rgba(0, 213, 99, 0.1)' }}>
                    {(() => {
                      const Icon = num === 1 ? Building : num === 2 ? Utensils : num === 3 ? Heart : Globe;
                      return <Icon size={28} color="#00D563" />;
                    })()}
                  </div>
                  <h3 style={styles.partnerName}>{name}</h3>
                  <p style={styles.partnerType}>{type}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section id="testimonials" style={styles.testimonialsSection}>
        <div style={styles.sectionContainer}>
          <div style={styles.sectionHeader}>
            <h2 style={styles.sectionTitle}>What People Say</h2>
            <p style={styles.sectionSubtitle}>
              Hear from our community members about their experience with Rebite.
            </p>
          </div>

          {/* Slideshow wrapper */}
          <div style={styles.fbSlideshow}>

            {/* Prev arrow */}
            {!loadingFeedback && (feedbacks.length > 1 || feedbacks.length === 0) && (
              <button
                style={styles.fbArrow}
                onClick={() => {
                  const list = feedbacks.length > 0 ? feedbacks : sampleFeedbacks;
                  setFeedbackSlide(s => (s - 1 + list.length) % list.length);
                }}
              >
                &#8249;
              </button>
            )}

            <div style={styles.fbCardWrap}>
              {loadingFeedback ? (
                <div style={styles.fbCard}>
                  <p style={{ color: '#6b7280', fontSize: '16px', textAlign: 'center', padding: '40px 0' }}>Loading testimonials...</p>
                </div>
              ) : (() => {
                const avatarColors = [
                  'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
                  'linear-gradient(135deg, #00D563 0%, #00b050 100%)',
                  'linear-gradient(135deg, #7b1fa2 0%, #4a148c 100%)',
                  'linear-gradient(135deg, #1976d2 0%, #0d47a1 100%)',
                  'linear-gradient(135deg, #dc2626 0%, #991b1b 100%)'
                ];
                const getInitials = (name) => {
                  if (!name) return '??';
                  const parts = name.trim().split(' ');
                  return parts.length >= 2
                    ? (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
                    : name.substring(0, 2).toUpperCase();
                };
                const list = feedbacks.length > 0 ? feedbacks : sampleFeedbacks;
                const fb = list[feedbackSlide % list.length];
                const isReal = feedbacks.length > 0;
                return (
                  <div style={styles.fbCard} key={feedbackSlide}>
                    {/* Quote mark */}
                    <div style={styles.fbQuote}>&ldquo;</div>
                    <p style={styles.fbText}>{fb.message}</p>
                    <div style={styles.fbRating}>
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} size={16}
                          fill={i < (fb.rating ?? 5) ? '#FFD700' : 'none'}
                          color={i < (fb.rating ?? 5) ? '#FFD700' : '#d1d5db'}
                        />
                      ))}
                    </div>
                    <div style={styles.fbAuthor}>
                      {isReal && fb.user_profile_picture ? (
                        <img src={fb.user_profile_picture} alt={fb.user_name}
                          style={{ width: '52px', height: '52px', borderRadius: '50%', objectFit: 'cover' }} />
                      ) : (
                        <div style={{ ...styles.fbAvatar, background: avatarColors[(feedbackSlide) % avatarColors.length] }}>
                          {getInitials(fb.user_name || fb.name)}
                        </div>
                      )}
                      <div>
                        <div style={styles.fbName}>{fb.user_name || fb.name}</div>
                        <div style={styles.fbRole}>
                          {isReal
                            ? (fb.role_display && fb.organization
                              ? `${fb.role_display}, ${fb.organization}`
                              : fb.role_display || fb.organization || fb.user_organization || 'Rebite User')
                            : fb.role}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })()}
            </div>

            {/* Next arrow */}
            {!loadingFeedback && (feedbacks.length > 1 || feedbacks.length === 0) && (
              <button
                style={styles.fbArrow}
                onClick={() => {
                  const list = feedbacks.length > 0 ? feedbacks : sampleFeedbacks;
                  setFeedbackSlide(s => (s + 1) % list.length);
                }}
              >
                &#8250;
              </button>
            )}
          </div>

          {/* Dot indicators */}
          {!loadingFeedback && (() => {
            const list = feedbacks.length > 0 ? feedbacks : sampleFeedbacks;
            return list.length > 1 ? (
              <div style={styles.fbDots}>
                {list.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setFeedbackSlide(i)}
                    style={{
                      ...styles.fbDot,
                      background: i === feedbackSlide % list.length ? '#00D563' : '#d1d5db',
                      width: i === feedbackSlide % list.length ? '28px' : '8px'
                    }}
                  />
                ))}
              </div>
            ) : null;
          })()}
        </div>
      </section>

      {/* CTA Section */}
      <section style={styles.ctaSection}>
        <div style={styles.sectionContainer}>
          <div style={styles.ctaContent}>
            <h2 style={styles.ctaTitle}>Ready to Make a Difference?</h2>
            <p style={styles.ctaSubtitle}>
              Join thousands of organizations and individuals who are already fighting food waste and feeding communities.
            </p>
          </div>

          <div style={styles.ctaGrid}>
            <div style={styles.ctaCard}>
              <div style={styles.ctaIcon}>
                <Utensils size={36} color="#00D563" />
              </div>
              <h3 style={styles.ctaCardTitle}>For Food Donors</h3>
              <p style={styles.ctaCardText}>
                Restaurants, grocery stores, and food businesses can easily donate surplus food and track their impact.
              </p>
              <button onClick={() => navigate("/login")} style={styles.ctaButton}>
                Start Donating Food
                <ArrowRight size={18} />
              </button>
            </div>

            <div style={styles.ctaCard}>
              <div style={styles.ctaIcon}>
                <Heart size={36} color="#00D563" />
              </div>
              <h3 style={styles.ctaCardTitle}>For Organizations</h3>
              <p style={styles.ctaCardText}>
                Food banks, shelters, and community organizations can access fresh food donations in their area.
              </p>
              <button onClick={() => navigate("/login")} style={styles.ctaButton}>
                Find Food Donations
                <ArrowRight size={18} />
              </button>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

const styles = {
  container: {
    minHeight: '100vh',
    background: '#ffffff',
    fontFamily: "'Outfit', sans-serif",
    color: '#1f2937',
    overflowX: 'hidden'
  },
  navbar: {
    position: 'fixed',
    width: '100%',
    top: 0,
    zIndex: 1000,
    background: 'rgba(255, 255, 255, 0.92)',
    borderBottom: '1px solid #f3f4f6',
    backdropFilter: 'blur(12px)'
  },
  navContainer: {
    maxWidth: '1280px',
    margin: '0 auto',
    padding: '0 40px'
  },
  navContent: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    height: '80px'
  },
  logoContainer: {
    display: 'flex',
    alignItems: 'center',
    gap: '0px'
  },
  navLinks: {
    display: 'flex',
    gap: '40px',
    alignItems: 'center'
  },
  navLink: {
    color: '#4b5563',
    textDecoration: 'none',
    fontSize: '15px',
    fontWeight: '600',
    transition: 'color 0.2s ease',
    cursor: 'pointer'
  },
  loginBtn: {
    padding: '12px 28px',
    background: '#00D563',
    color: '#fff',
    border: 'none',
    borderRadius: '10px',
    fontSize: '15px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    boxShadow: '0 4px 12px rgba(0, 213, 99, 0.25)'
  },
  hero: {
    position: 'relative',
    height: 'calc(100vh - 80px)',
    marginTop: '80px',
    display: 'flex',
    alignItems: 'center',
    overflow: 'hidden',
    padding: '0'
  },
  slideshowContainer: {
    position: 'absolute',
    inset: 0,
    zIndex: 0
  },
  slide: {
    position: 'absolute',
    inset: 0,
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    backgroundRepeat: 'no-repeat',
    transition: 'opacity 1.5s ease-in-out'
  },
  overlay: {
    position: 'absolute',
    inset: 0,
    background: 'linear-gradient(105deg, rgba(0,0,0,0.68) 0%, rgba(0,0,0,0.45) 55%, rgba(0,0,0,0.20) 100%)',
    zIndex: 1
  },
  heroContent: {
    position: 'relative',
    zIndex: 2,
    maxWidth: '1280px',
    margin: '0 auto',
    padding: '0 40px',
    width: '100%',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    height: '100%'
  },
  heroTextSide: {
    maxWidth: '800px',
    textAlign: 'left'
  },
  heroTitle: {
    fontSize: '64px',
    fontWeight: '700',
    lineHeight: '1.1',
    marginBottom: '24px',
    letterSpacing: '-2px',
    color: '#ffffff',
    textShadow: '0 2px 20px rgba(0,0,0,0.3)'
  },
  heroTitleAccent: {
    color: '#00D563'
  },
  heroSubtitle: {
    fontSize: '18px',
    color: 'rgba(255,255,255,0.88)',
    lineHeight: '1.6',
    marginBottom: '48px',
    fontWeight: '400',
    maxWidth: '600px',
    textShadow: '0 1px 8px rgba(0,0,0,0.25)'
  },
  statsRow: {
    display: 'flex',
    gap: '64px',
    alignItems: 'center',
    marginTop: '20px'
  },
  statItem: {
    display: 'flex',
    flexDirection: 'column'
  },
  statValue: {
    fontSize: '36px',
    fontWeight: '700',
    color: '#00D563',
    marginBottom: '4px',
    letterSpacing: '-1px'
  },
  statLabel: {
    fontSize: '13px',
    color: 'rgba(255,255,255,0.75)',
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: '1px'
  },
  statDivider: {
    width: '1px',
    height: '40px',
    background: 'rgba(255,255,255,0.25)'
  },
  indicators: {
    position: 'absolute',
    bottom: '40px',
    left: '50%',
    transform: 'translateX(-50%)',
    display: 'flex',
    gap: '12px',
    zIndex: 10
  },
  indicator: {
    height: '4px',
    borderRadius: '2px',
    border: 'none',
    cursor: 'pointer',
    transition: 'all 0.4s ease',
    boxShadow: '0 2px 10px rgba(0,0,0,0.2)'
  },
  section: {
    padding: '120px 40px',
    background: '#ffffff'
  },
  sectionAlt: {
    padding: '120px 40px',
    background: '#f9fafb'
  },
  sectionContainer: {
    maxWidth: '1280px',
    margin: '0 auto'
  },
  sectionHeader: {
    textAlign: 'center',
    marginBottom: '80px'
  },
  sectionTitle: {
    fontSize: '42px',
    fontWeight: '700',
    color: '#111827',
    marginBottom: '16px',
    letterSpacing: '-1.5px'
  },
  sectionSubtitle: {
    fontSize: '18px',
    color: '#6b7280',
    maxWidth: '640px',
    margin: '0 auto',
    lineHeight: '1.6'
  },
  processGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, 1fr)',
    gap: '64px'
  },
  processCard: {
    background: '#ffffff',
    padding: '0'
  },
  processIconWrapper: {},
  processIcon: {
    display: 'flex',
    justifyContent: 'center',
    marginBottom: '20px'
  },
  processCardTitle: {
    fontSize: '28px',
    fontWeight: '700',
    color: '#111827',
    marginBottom: '40px',
    textAlign: 'center'
  },
  stepsList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '40px'
  },
  stepItem: {
    display: 'flex',
    gap: '24px'
  },
  stepNumber: {
    width: '48px',
    height: '48px',
    background: '#00D563',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '20px',
    fontWeight: '600',
    color: '#fff',
    flexShrink: 0,
    boxShadow: '0 4px 12px rgba(0, 213, 99, 0.3)'
  },
  stepContent: { flex: 1, paddingTop: '4px' },
  stepTitle: { fontSize: '20px', fontWeight: '600', color: '#111827', marginBottom: '8px' },
  stepText: { fontSize: '16px', color: '#6b7280', lineHeight: '1.6' },
  impactSection: { padding: '120px 40px', background: '#ffffff' },
  impactGrid: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '32px' },
  impactCard: { textAlign: 'center', padding: '20px' },
  impactIcon: {
    width: '80px', height: '80px', borderRadius: '50%',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    margin: '0 auto 24px', background: '#f0fdf4', color: '#00D563'
  },
  impactValue: { fontSize: '48px', fontWeight: '700', color: '#111827', marginBottom: '8px', letterSpacing: '-2px' },
  impactLabel: { fontSize: '16px', color: '#6b7280', fontWeight: '500' },
  partnersGrid: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '32px' },
  partnerCard: {
    background: '#ffffff', padding: '40px', borderRadius: '24px', textAlign: 'center',
    border: '1px solid #f3f4f6', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)', transition: 'all 0.3s ease'
  },
  partnerIcon: {
    width: '64px', height: '64px', borderRadius: '50%',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    margin: '0 auto 20px', background: '#f9fafb', color: '#00D563'
  },
  partnerName: { fontSize: '18px', fontWeight: '600', color: '#111827', marginBottom: '4px' },
  partnerType: { fontSize: '14px', color: '#9ca3af' },
  testimonialsSection: { padding: '100px 40px', background: '#f9fafb' },
  // Slideshow
  fbSlideshow: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
    maxWidth: '780px',
    margin: '0 auto'
  },
  fbArrow: {
    flexShrink: 0,
    width: '44px',
    height: '44px',
    borderRadius: '50%',
    border: '2px solid #e5e7eb',
    background: '#fff',
    cursor: 'pointer',
    fontSize: '24px',
    color: '#374151',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
    transition: 'all 0.2s ease',
    lineHeight: 1
  },
  fbCardWrap: {
    flex: 1,
    minHeight: '300px',
    display: 'flex',
    alignItems: 'stretch'
  },
  fbCard: {
    flex: 1,
    background: '#ffffff',
    padding: '48px 52px',
    borderRadius: '28px',
    border: '1px solid #e5e7eb',
    boxShadow: '0 8px 32px rgba(0,0,0,0.06)',
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
    animation: 'fbFadeIn 0.45s ease'
  },
  fbQuote: {
    fontSize: '72px',
    lineHeight: '0.6',
    color: '#00D563',
    fontFamily: 'Georgia, serif',
    opacity: 0.5
  },
  fbText: {
    fontSize: '18px',
    color: '#374151',
    lineHeight: '1.75',
    fontStyle: 'italic',
    flex: 1
  },
  fbRating: { display: 'flex', gap: '4px' },
  fbAuthor: { display: 'flex', alignItems: 'center', gap: '14px', marginTop: '8px' },
  fbAvatar: {
    width: '52px',
    height: '52px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '17px',
    fontWeight: '600',
    color: '#fff',
    flexShrink: 0
  },
  fbName: { fontSize: '17px', fontWeight: '600', color: '#111827' },
  fbRole: { fontSize: '13px', color: '#6b7280', marginTop: '2px' },
  fbDots: {
    display: 'flex',
    justifyContent: 'center',
    gap: '8px',
    marginTop: '32px'
  },
  fbDot: {
    height: '6px',
    borderRadius: '3px',
    border: 'none',
    cursor: 'pointer',
    transition: 'all 0.3s ease'
  },
  testimonialCard: {
    background: '#ffffff', padding: '48px', borderRadius: '24px',
    border: '1px solid #e5e7eb', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)'
  },
  testimonialHeader: { display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '24px' },
  testimonialAvatar: {
    width: '56px', height: '56px', borderRadius: '50%', objectFit: 'cover',
    background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: '18px', fontWeight: '600', color: '#fff'
  },
  testimonialName: { fontSize: '18px', fontWeight: '600', color: '#111827', marginBottom: '2px' },
  testimonialRole: { fontSize: '14px', color: '#6b7280' },
  testimonialText: { fontSize: '16px', color: '#4b5563', lineHeight: '1.7', marginBottom: '24px', fontStyle: 'italic' },
  testimonialRating: { display: 'flex', gap: '4px' },
  ctaSection: { padding: '120px 40px', background: '#ffffff', position: 'relative' },
  ctaContent: { textAlign: 'center', marginBottom: '64px' },
  ctaTitle: { fontSize: '48px', fontWeight: '700', color: '#111827', marginBottom: '16px', letterSpacing: '-1.5px' },
  ctaSubtitle: { fontSize: '20px', color: '#6b7280', maxWidth: '680px', margin: '0 auto', fontWeight: '400', lineHeight: '1.6' },
  ctaGrid: { display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '40px', maxWidth: '1000px', margin: '0 auto' },
  ctaCard: {
    background: '#ffffff', padding: '56px', borderRadius: '32px', textAlign: 'center',
    boxShadow: '0 20px 40px -4px rgba(0,0,0,0.08)', border: '1px solid #f3f4f6',
    display: 'flex', flexDirection: 'column'
  },
  ctaIcon: {
    width: '80px', height: '80px', background: '#f0fdf4', borderRadius: '24px',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    margin: '0 auto 24px', color: '#00D563'
  },
  ctaCardTitle: { fontSize: '24px', fontWeight: '600', color: '#111827', marginBottom: '16px' },
  ctaCardText: { fontSize: '16px', color: '#6b7280', marginBottom: '32px', lineHeight: '1.6' },
  ctaButton: {
    width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center',
    gap: '12px', padding: '16px', background: '#111827', color: '#fff',
    border: 'none', borderRadius: '12px', fontSize: '16px', fontWeight: '500',
    cursor: 'pointer', transition: 'all 0.3s ease', marginTop: 'auto'
  },
  footer: { background: '#111827', padding: '80px 40px 40px', color: '#f9fafb' },
  footerContainer: { maxWidth: '1280px', margin: '0 auto' },
  footerGrid: { display: 'grid', gridTemplateColumns: '1.5fr 1fr 1fr 1.5fr', gap: '64px', marginBottom: '64px' },
  footerLogo: { display: 'flex', alignItems: 'center', gap: '0px', marginBottom: '20px' },
  footerDescription: { fontSize: '15px', color: '#9ca3af', lineHeight: '1.7', marginBottom: '32px' },
  socialIcons: { display: 'flex', gap: '16px' },
  socialIcon: {
    width: '40px', height: '40px', background: 'rgba(255,255,255,0.1)',
    borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center',
    color: '#fff', textDecoration: 'none', fontSize: '14px', transition: 'all 0.3s ease'
  },
  footerHeading: { fontSize: '16px', fontWeight: '600', color: '#fff', marginBottom: '24px' },
  footerList: { listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '16px' },
  footerLink: { color: '#9ca3af', textDecoration: 'none', fontSize: '14px', transition: 'all 0.2s ease' },
  newsletterForm: { display: 'flex', gap: '12px' },
  newsletterInput: {
    flex: 1, padding: '14px 18px', background: 'rgba(255,255,255,0.05)',
    border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px',
    color: '#fff', fontSize: '14px', outline: 'none'
  },
  newsletterBtn: {
    width: '52px', height: '52px', background: '#00D563', border: 'none',
    borderRadius: '12px', color: '#fff', cursor: 'pointer',
    display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.3s ease'
  },
  footerBottom: {
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    paddingTop: '40px', borderTop: '1px solid rgba(255,255,255,0.1)'
  },
  copyright: { fontSize: '14px', color: '#9ca3af' },
  trustBadges: { display: 'flex', alignItems: 'center', gap: '16px' },
  trustText: { fontSize: '13px', color: '#9ca3af' },
  badges: { display: 'flex', gap: '10px' },
  badge: { width: '32px', height: '24px', background: 'rgba(255,255,255,0.1)', borderRadius: '4px' }
};

export default Home;