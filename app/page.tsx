"use client";
import { useMemo, useState, useEffect, useRef } from "react";
import { useAuth } from "./auth-context";
import PatientDashboard from "./patient-dashboard";

type Service = { id: number; name: string; description: string; duration: string; price: number; icon: string; modes: string[] };
type Nurse = { id: number; name: string; rating: number; specialization: string; location: { lat: number; lng: number; address: string }; distance: number; profilePicture: string; verified: boolean; active: boolean; bio: string };
const days = [{ day: "MON", date: "17" }, { day: "TUE", date: "18" }, { day: "WED", date: "19" }, { day: "THU", date: "20" }, { day: "FRI", date: "21" }, { day: "SAT", date: "22" }];
const times = ["9:00 AM", "10:30 AM", "12:00 PM", "2:00 PM", "3:30 PM", "5:00 PM"];

export default function Home() {
  const { user, logout } = useAuth();
  const [services, setServices] = useState<Service[]>([]);
  const [loadingServices, setLoadingServices] = useState(true);
  const [appointments, setAppointments] = useState<any[]>([]);
  const [view, setView] = useState<"patient" | "dashboard" | "patient-dashboard">("patient");
  const [selected, setSelected] = useState<Service | null>(null);
  const [step, setStep] = useState(1);
  const [mode, setMode] = useState("Home visit");
  const [day, setDay] = useState("17");
  const [time, setTime] = useState("10:30 AM");
  const [complete, setComplete] = useState(false);
  const [menu, setMenu] = useState(false);
  const menuRef = useRef<HTMLDialogElement>(null);
  const scrollPosition = useRef(0);
  const savedStyles = useRef<any>(null);

  const openMenu = () => {
    const menu = menuRef.current;
    if (!menu || menu.open) return;
    
    scrollPosition.current = window.scrollY;
    savedStyles.current = {
      position: document.body.style.position,
      top: document.body.style.top,
      width: document.body.style.width,
      overflow: document.body.style.overflow
    };
    
    Object.assign(document.body.style, {
      position: "fixed",
      top: `-${scrollPosition.current}px`,
      width: "100%",
      overflow: "hidden"
    });
    
    menu.showModal();
    setMenu(true);
  };

  const closeMenu = () => {
    const menu = menuRef.current;
    if (!menu || !menu.open) return;
    
    menu.close();
    setMenu(false);
    
    if (savedStyles.current) {
      Object.assign(document.body.style, savedStyles.current);
      savedStyles.current = null;
      window.scrollTo(0, scrollPosition.current);
    }
  };

  // Handle menu events
  useEffect(() => {
    const menu = menuRef.current;
    if (!menu) return;

    const handleCancel = (e: Event) => {
      e.preventDefault();
      closeMenu();
    };

    const handleClose = () => {
      if (menu.open) return;
      if (savedStyles.current) {
        Object.assign(document.body.style, savedStyles.current);
        savedStyles.current = null;
        window.scrollTo(0, scrollPosition.current);
      }
    };

    menu.addEventListener("cancel", handleCancel);
    menu.addEventListener("close", handleClose);

    return () => {
      menu.removeEventListener("cancel", handleCancel);
      menu.removeEventListener("close", handleClose);
    };
  }, []);

  const [patientName, setPatientName] = useState("");
  const [patientPhone, setPatientPhone] = useState("");
  const [patientAddress, setPatientAddress] = useState("");
  const [patientNotes, setPatientNotes] = useState("");
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [location, setLocation] = useState<{ lat: number; lng: number; address: string } | null>(null);
  const [locationSearch, setLocationSearch] = useState("");
  const [locationSuggestions, setLocationSuggestions] = useState<string[]>([]);
  const [selectedNurse, setSelectedNurse] = useState<Nurse | null>(null);
  const [nurses, setNurses] = useState<Nurse[]>([]);
  const [nurseFilter, setNurseFilter] = useState<{ rating: number; specialization: string; maxDistance: number }>({ rating: 0, specialization: "all", maxDistance: 20 });
  const [loadingLocation, setLoadingLocation] = useState(false);
  const [geocodingLocation, setGeocodingLocation] = useState(false);
  const [hoveredNurse, setHoveredNurse] = useState<number | null>(null);
  const total = useMemo(() => (selected?.price ?? 0) + (mode === "Home visit" ? 3000 : 0), [selected, mode]);

  useEffect(() => {
    async function loadServices() {
      try {
        const res = await fetch("/api/services");
        const data = await res.json();
        setServices(data.services || []);
      } catch (error) {
        console.error("Failed to load services:", error);
      }
    }
    loadServices();
  }, []);

  useEffect(() => {
    async function loadAppointments() {
      if (!user || user.role !== "nurse") return;
      try {
        const res = await fetch("/api/appointments?nurseId=" + user.id);
        const data = await res.json();
        setAppointments(data.appointments || []);
      } catch (error) {
        console.error("Failed to load appointments:", error);
      }
    }
    loadAppointments();
  }, [user]);

  useEffect(() => {
    if (selected) {
      document.body.classList.add("modal-open");
    } else {
      document.body.classList.remove("modal-open");
    }
    return () => {
      document.body.classList.remove("modal-open");
    };
  }, [selected]);

  function book(service: Service = services[0]) {
    if (!user) {
      window.location.href = "/login";
      return;
    }
    setSelected(service);
    setMode(service.modes[0]);
    setStep(1);
    setComplete(false);
    setLocation(null);
    setSelectedNurse(null);
    setLocationSearch("");
  }

  function getCurrentLocation() {
    if (typeof window === 'undefined') return;
    setLoadingLocation(true);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;
          // Reverse geocode to get address
          try {
            const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`);
            const data = await response.json();
            const address = data.display_name || `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
            setLocation({ lat: latitude, lng: longitude, address });
            setLocationSearch(address);
            loadNurses(latitude, longitude);
          } catch (error) {
            console.error("Failed to get address:", error);
            setLocation({ lat: latitude, lng: longitude, address: `${latitude.toFixed(4)}, ${longitude.toFixed(4)}` });
            setLocationSearch(`${latitude.toFixed(4)}, ${longitude.toFixed(4)}`);
            loadNurses(latitude, longitude);
          }
          setLoadingLocation(false);
        },
        (error) => {
          console.error("Geolocation error:", error);
          setLoadingLocation(false);
          alert("Unable to get your location. Please search manually.");
        }
      );
    } else {
      setLoadingLocation(false);
      alert("Geolocation is not supported by your browser. Please search manually.");
    }
  }

  function handleLocationSearch(value: string) {
    setLocationSearch(value);
    if (value.length > 2) {
      // Use OpenStreetMap Nominatim API for real location suggestions
      fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(value)}&countrycodes=NG&limit=5`)
        .then(res => res.json())
        .then(data => {
          const suggestions = data.map((item: any) => item.display_name);
          setLocationSuggestions(suggestions);
        })
        .catch(error => {
          console.error("Failed to fetch location suggestions:", error);
          setLocationSuggestions([]);
        });
    } else {
      setLocationSuggestions([]);
    }
  }

  function selectLocation(address: string) {
    setLocationSearch(address);
    setLocationSuggestions([]);
    setGeocodingLocation(true);
    // Geocode the address to get lat/lng
    fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(address)}&limit=1`)
      .then(res => res.json())
      .then(data => {
        if (data && data.length > 0) {
          const lat = parseFloat(data[0].lat);
          const lng = parseFloat(data[0].lon);
          setLocation({ lat, lng, address });
          loadNurses(lat, lng);
        } else {
          // If no results, set location with approximate coordinates
          const lat = 6.5244 + (Math.random() - 0.5) * 0.1;
          const lng = 3.3792 + (Math.random() - 0.5) * 0.1;
          setLocation({ lat, lng, address });
          loadNurses(lat, lng);
        }
        setGeocodingLocation(false);
      })
      .catch(error => {
        console.error("Failed to geocode address:", error);
        // Fallback to approximate coordinates
        const lat = 6.5244 + (Math.random() - 0.5) * 0.1;
        const lng = 3.3792 + (Math.random() - 0.5) * 0.1;
        setLocation({ lat, lng, address });
        loadNurses(lat, lng);
        setGeocodingLocation(false);
      });
  }

  function loadNurses(userLat: number, userLng: number) {
    // Mock nurse data - in production this would come from an API
    const mockNurses: Nurse[] = [
      { id: 1, name: "Sarah Johnson", rating: 4.8, specialization: "General Nursing", location: { lat: userLat + 0.01, lng: userLng + 0.01, address: "Near your location" }, distance: 1.5, profilePicture: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=200&h=200&fit=crop&crop=face", verified: true, active: true, bio: "Experienced nurse with 8 years in general nursing care." },
      { id: 2, name: "Michael Adeyemi", rating: 4.9, specialization: "Elderly Care", location: { lat: userLat + 0.02, lng: userLng - 0.01, address: "2km away" }, distance: 2.3, profilePicture: "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=200&h=200&fit=crop&crop=face", verified: true, active: true, bio: "Specialized in elderly care with 10 years of experience." },
      { id: 3, name: "Grace Okafor", rating: 4.7, specialization: "Wound Care", location: { lat: userLat - 0.01, lng: userLng + 0.02, address: "3km away" }, distance: 3.1, profilePicture: "https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=200&h=200&fit=crop&crop=face", verified: true, active: false, bio: "Certified wound care specialist with excellent patient outcomes." },
      { id: 4, name: "David Nnamdi", rating: 4.6, specialization: "Postnatal Care", location: { lat: userLat + 0.03, lng: userLng + 0.01, address: "5km away" }, distance: 5.2, profilePicture: "https://images.unsplash.com/photo-1537368910025-700350fe46c7?w=200&h=200&fit=crop&crop=face", verified: false, active: true, bio: "Dedicated postnatal care nurse supporting new mothers." },
      { id: 5, name: "Fatima Ibrahim", rating: 4.9, specialization: "General Nursing", location: { lat: userLat - 0.02, lng: userLng - 0.02, address: "8km away" }, distance: 8.4, profilePicture: "https://images.unsplash.com/photo-1628363016241-649e54d80227?w=200&h=200&fit=crop&crop=face", verified: true, active: true, bio: "Compassionate nurse with expertise in chronic disease management." },
      { id: 6, name: "Emeka Okonkwo", rating: 4.5, specialization: "Injection Services", location: { lat: userLat + 0.05, lng: userLng - 0.03, address: "12km away" }, distance: 12.1, profilePicture: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=200&h=200&fit=crop&crop=face", verified: true, active: false, bio: "Expert in vaccination and injection services." },
      { id: 7, name: "Amina Bello", rating: 4.8, specialization: "Elderly Care", location: { lat: userLat - 0.04, lng: userLng + 0.04, address: "15km away" }, distance: 15.3, profilePicture: "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=200&h=200&fit=crop&crop=face", verified: true, active: true, bio: "Geriatric nursing specialist focused on quality elderly care." },
      { id: 8, name: "Chinedu Okafor", rating: 4.7, specialization: "General Nursing", location: { lat: userLat + 0.06, lng: userLng + 0.02, address: "18km away" }, distance: 18.7, profilePicture: "https://images.unsplash.com/photo-1537368910025-700350fe46c7?w=200&h=200&fit=crop&crop=face", verified: false, active: true, bio: "Skilled general nurse with excellent patient communication skills." },
    ];
    setNurses(mockNurses);
  }

  function getFilteredNurses() {
    return nurses.filter(nurse => {
      const matchesRating = nurse.rating >= nurseFilter.rating;
      const matchesSpecialization = nurseFilter.specialization === "all" || nurse.specialization === nurseFilter.specialization;
      const matchesDistance = nurse.distance <= nurseFilter.maxDistance;
      // In production, this would check if the nurse has existing bookings at the selected date/time
      // For demo, we'll randomly mark some nurses as unavailable
      const isAvailable = Math.random() > 0.2; // 80% chance of being available
      return matchesRating && matchesSpecialization && matchesDistance && isAvailable;
    });
  }

  return (
    <main>
      <header className="nav-wrap">
        <nav className="nav shell">
          <button className="brand" onClick={() => setView("patient")}>
            <span className="brand-mark">+</span>
            <span>Mobile Nurse<span>Care</span></span>
          </button>
          <div className="nav-links">
            <a href="#services">Services</a>
            <a href="#how">How it works</a>
            <a href="#about">About me</a>
            {user ? (
              <>
                {user.role === "patient" && (
                  <button className="nav-btn primary" onClick={() => setView("patient-dashboard")}>My Dashboard</button>
                )}
                {user.role === "nurse" && (
                  <button className="nav-btn primary" onClick={() => setView("dashboard")}>Nurse Dashboard</button>
                )}
                <button className="nav-btn" onClick={() => logout()}>Sign out</button>
              </>
            ) : (
              <>
                <a href="/login" className="nav-btn">Sign in</a>
                <a href="/register" className="nav-btn primary">Sign up</a>
              </>
            )}
          </div>
          <button className="menu-btn" onClick={openMenu}><span className="material-icons">menu</span></button>
          <dialog 
            ref={menuRef}
            id="mobile-menu"
            aria-labelledby="mobile-menu-title"
            className="mobile-menu-dialog"
          >
            <div className="mobile-menu-header">
              <h2 id="mobile-menu-title">Menu</h2>
              <button
                className="mobile-menu-close"
                onClick={closeMenu}
                aria-label="Close menu"
              >
                <span className="material-icons">close</span>
              </button>
            </div>
            <nav className="mobile-menu-links" aria-label="Mobile navigation">
              <a href="#services" onClick={closeMenu}>Services</a>
              <a href="#how" onClick={closeMenu}>How it works</a>
              <a href="#about" onClick={closeMenu}>About me</a>
              {user ? (
                <>
                  {user.role === "patient" && (
                    <button className="mobile-menu-booking" onClick={() => { setView("patient-dashboard"); closeMenu(); }}>My Dashboard</button>
                  )}
                  {user.role === "nurse" && (
                    <button className="mobile-menu-booking" onClick={() => { setView("dashboard"); closeMenu(); }}>Nurse Dashboard</button>
                  )}
                  <a href="#" onClick={() => { logout(); closeMenu(); }}>Sign out</a>
                </>
              ) : (
                <>
                  <a href="/login" onClick={closeMenu}>Sign in</a>
                  <a href="/register" className="mobile-menu-booking" onClick={closeMenu}>Sign up</a>
                </>
              )}
            </nav>
          </dialog>
        </nav>
      </header>
      {view === "patient" ? (
        <>
          <section className="hero shell">
            <div className="hero-copy">
              <div className="eyebrow"><span>●</span> Trusted care, wherever you are</div>
              <h1>Quality nursing care, <em>on your schedule.</em></h1>
              <p>Book a qualified mobile nurse for compassionate care at home or a private online consultation. Simple, safe and built around you.</p>
              <div className="hero-actions">
                {user && user.role === "patient" ? (
                  <>
                    <button className="primary" onClick={() => setView("patient-dashboard")}>My Dashboard <span>→</span></button>
                    <button className="outline" onClick={() => book()}>Book a service</button>
                  </>
                ) : (
                  <>
                    <button className="primary" onClick={() => document.getElementById('services')?.scrollIntoView({behavior: 'smooth'})}>Book a service <span>→</span></button>
                    <a href="#services" className="text-link">Explore services ↓</a>
                  </>
                )}
              </div>
              <div className="trust-row">
                <span><span className="material-icons" style={{fontSize: '16px', verticalAlign: 'middle', marginRight: '4px'}}>check_circle</span> Licensed nurse</span>
                <span><span className="material-icons" style={{fontSize: '16px', verticalAlign: 'middle', marginRight: '4px'}}>check_circle</span> Secure payments</span>
                <span><span className="material-icons" style={{fontSize: '16px', verticalAlign: 'middle', marginRight: '4px'}}>check_circle</span> Flexible scheduling</span>
              </div>
            </div>
            <div className="hero-art">
              <div className="blob" />
              <div className="nurse-card">
                <div className="nurse-avatar"><span className="material-icons" style={{fontSize: '80px'}}>local_hospital</span></div>
                <div><small>Your mobile nurse</small><strong>Care that comes to you</strong><span><b>●</b> Available today</span></div>
              </div>
              <div className="floating-card top"><i>♡</i><div><strong>98%</strong><small>Patient satisfaction</small></div></div>
              <div className="floating-card bottom"><i><span className="material-icons">check_circle</span></i><div><strong>Easy booking</strong><small>Pick a time in minutes</small></div></div>
            </div>
          </section>
          <section className="stats">
            <div className="shell stat-grid">
              <div><strong>6+</strong><span>Nursing services</span></div>
              <div><strong>2</strong><span>Ways to receive care</span></div>
              <div><strong>100%</strong><span>Private & confidential</span></div>
              <div><strong>₦</strong><span>Secure Paystack checkout</span></div>
            </div>
          </section>
          <section className="section shell" id="services">
            <div className="section-head">
              <div><span className="kicker">MY SERVICES</span><h2>The right care for every need</h2><p>Choose a service and select a time that works for you.</p></div>
              <button className="outline" onClick={() => book()}>View availability →</button>
            </div>
            <div className="service-grid">
              {services.map(s => (
                <article className="service-card" key={s.name}>
                  <div className="service-icon">{s.icon}</div>
                  <div className="badges">{s.modes.map(m => <span key={m}>{m}</span>)}</div>
                  <h3>{s.name}</h3>
                  <p>{s.description}</p>
                  <div className="service-meta"><span><span className="material-icons" style={{fontSize: '14px', verticalAlign: 'middle', marginRight: '4px'}}>schedule</span> {s.duration}</span><strong>From ₦{s.price.toLocaleString()}</strong></div>
                  <button onClick={() => book(s)}>Book this service <span>→</span></button>
                </article>
              ))}
            </div>
          </section>
          <section className="how" id="how">
            <div className="section shell">
              <span className="kicker">HOW IT WORKS</span>
              <h2>Care in three simple steps</h2>
              <div className="steps">
                <div><b>01</b><i>✚</i><h3>Choose your service</h3><p>Select the care you need and whether you prefer a home or online session.</p></div>
                <div><b>02</b><i><span className="material-icons">calendar_today</span></i><h3>Pick a date & time</h3><p>See available appointment times and choose what fits your schedule.</p></div>
                <div><b>03</b><i><span className="material-icons">check_circle</span></i><h3>Pay & get confirmed</h3><p>Pay securely with Paystack and receive your booking confirmation instantly.</p></div>
              </div>
            </div>
          </section>
          <section className="about shell" id="about">
            <div className="about-card">
              <div><span className="kicker light">PERSONAL, PROFESSIONAL CARE</span><h2>A nurse who listens, wherever you need me.</h2><p>I provide respectful, confidential nursing care designed around your routine. Every appointment is handled with patience, clinical attention and clear communication.</p><button className="white-btn" onClick={() => book()}>Schedule your care →</button></div>
              <div className="availability"><small>THIS WEEK</small><strong>Appointments available</strong><div><span>●</span> Home visits</div><div><span>●</span> Online consultations</div><p>Mon – Sat · 9:00 AM – 6:00 PM</p></div>
            </div>
          </section>
        </>
      ) : view === "patient-dashboard" ? (
        <PatientDashboard onBack={() => setView("patient")} />
      ) : (
        <Dashboard onBack={() => setView("patient")} />
      )}
      {view === "patient" && (
        <footer>
          <div className="shell footer">
            <div><div className="brand light-brand"><span className="brand-mark">+</span><span>Mobile Nurse<span>Care</span></span></div><p>Professional nursing care, at home or online.</p></div>
            <div><strong>Quick links</strong><a href="#services">Services</a><a href="#how">How it works</a><a href="#about">About me</a></div>
            <div><strong>Need help?</strong><a href="tel:+2348000000000">+234 800 000 0000</a><a href="mailto:hello@mobilenurse.care">hello@mobilenurse.care</a></div>
          </div>
          <div className="copyright shell">© 2026 Mobile Nurse Care. Your health information stays private.</div>
        </footer>
      )}
      {selected && (
        <div className="modal-backdrop" onClick={() => setSelected(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-head">
              <div><span className="kicker">BOOK AN APPOINTMENT</span><h2>{complete ? "Booking confirmed" : step === 1 ? "Choose care details" : step === 2 ? "Select your location" : step === 3 ? "Select a time" : step === 4 ? "Choose a nurse" : step === 5 ? "Your details" : "Payment"}</h2></div>
              <button onClick={() => setSelected(null)}>×</button>
            </div>
            {!complete && <div className="progress"><span className={step >= 1 ? "active" : ""} /><span className={step >= 2 ? "active" : ""} /><span className={step >= 3 ? "active" : ""} /><span className={step >= 4 ? "active" : ""} /><span className={step >= 5 ? "active" : ""} /><span className={step >= 6 ? "active" : ""} /></div>}
            {complete ? (
              <div className="success">
                <div><span className="material-icons">check_circle</span></div>
                <h3>You're booked!</h3>
                <p>Your {mode.toLowerCase()} for <strong>{selected.name}</strong> is scheduled for August {day} at {time}.</p>
                <div className="confirm-box"><span>Payment</span><strong>₦{total.toLocaleString()} · Paid</strong></div>
                <button className="primary wide" onClick={() => setSelected(null)}>Done</button>
              </div>
            ) : (
              <>
                {step === 1 && (
                  <div className="form-body">
                    <label>Selected service</label>
                    <div className="selected-service"><span className="service-icon">{selected.icon}</span><div><strong>{selected.name}</strong><small>{selected.duration} · ₦{selected.price.toLocaleString()}</small></div></div>
                    <label>How would you like to receive care?</label>
                    <div className="choice-row">{selected.modes.map(m => <button key={m} className={mode === m ? "selected" : ""} onClick={() => setMode(m)}><b>{m === "Online" ? "◉" : "⌂"}</b><span>{m}<small>{m === "Online" ? "Private video consultation" : "Nurse comes to your address"}</small></span></button>)}</div>
                    <button className="primary wide" onClick={() => setStep(2)}>Continue →</button>
                  </div>
                )}
                {step === 2 && (
                  <div className="form-body">
                    <label>Your location</label>
                    <button 
                      className="location-btn" 
                      onClick={getCurrentLocation}
                      disabled={loadingLocation}
                      style={{ 
                        width: "100%", 
                        padding: "16px", 
                        marginBottom: "16px", 
                        display: "flex", 
                        alignItems: "center", 
                        gap: "12px",
                        border: "1px solid var(--line)",
                        borderRadius: "8px",
                        background: loadingLocation ? "var(--surface)" : "transparent",
                        cursor: loadingLocation ? "not-allowed" : "pointer"
                      }}
                    >
                      <span className="material-icons" style={{fontSize: '16px', verticalAlign: 'middle', marginRight: '4px'}}>location_on</span>
                      <span>{loadingLocation ? "Getting your location..." : "Use my current location"}</span>
                    </button>
                    <label>Or search for your address</label>
                    <div style={{ position: "relative" }}>
                      <input 
                        placeholder="Enter your address or location..."
                        value={locationSearch}
                        onChange={(e) => handleLocationSearch(e.target.value)}
                        style={{ 
                          width: "100%", 
                          padding: "16px", 
                          marginBottom: "8px",
                          border: "1px solid var(--line)",
                          borderRadius: "8px"
                        }}
                      />
                      {locationSuggestions.length > 0 && (
                        <div style={{
                          position: "absolute",
                          bottom: "100%",
                          left: 0,
                          right: 0,
                          background: "#ffffff",
                          border: "1px solid var(--line)",
                          borderRadius: "8px",
                          marginBottom: "4px",
                          maxHeight: "200px",
                          overflowY: "auto",
                          zIndex: 10,
                          boxShadow: "0 4px 12px rgba(0,0,0,0.1)"
                        }}>
                          {locationSuggestions.map((suggestion, index) => (
                            <div 
                              key={index}
                              onClick={() => selectLocation(suggestion)}
                              style={{
                                padding: "12px 16px",
                                cursor: "pointer",
                                borderBottom: index < locationSuggestions.length - 1 ? "1px solid var(--line)" : "none",
                                background: "#ffffff"
                              }}
                              onMouseEnter={(e) => e.currentTarget.style.background = "var(--accent-light)"}
                              onMouseLeave={(e) => e.currentTarget.style.background = "#ffffff"}
                            >
                              {suggestion}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                    {location && (
                      <div className="selected-location" style={{
                        padding: "12px",
                        background: "var(--accent-light)",
                        borderRadius: "8px",
                        marginBottom: "16px",
                        display: "flex",
                        alignItems: "center",
                        gap: "8px"
                      }}>
                        <span className="material-icons">check_circle</span>
                        <span>{location.address}</span>
                      </div>
                    )}
                    {geocodingLocation && (
                      <div style={{
                        padding: "12px",
                        background: "var(--surface)",
                        borderRadius: "8px",
                        marginBottom: "16px",
                        textAlign: "center",
                        color: "var(--text-muted)"
                      }}>
                        Getting location coordinates...
                      </div>
                    )}
                    <button 
                      className="primary wide" 
                      onClick={() => {
                        if (!location) {
                          alert("Please select your location");
                          return;
                        }
                        setStep(3);
                      }}
                      disabled={!location || geocodingLocation}
                    >
                      {geocodingLocation ? "Getting location..." : "Continue →"}
                    </button>
                    <button className="text-link" onClick={() => setStep(1)} style={{ marginTop: "12px" }}>← Back to service</button>
                  </div>
                )}
                {step === 3 && (
                  <div className="form-body">
                    <label>Select date <small>August 2026</small></label>
                    <div className="date-row">{days.map(d => <button key={d.date} className={day === d.date ? "selected" : ""} onClick={() => setDay(d.date)}><small>{d.day}</small><strong>{d.date}</strong></button>)}</div>
                    <label>Available times</label>
                    <div className="time-grid">{times.map(t => <button key={t} className={time === t ? "selected" : ""} onClick={() => setTime(t)}>{t}</button>)}</div>
                    <button className="primary wide" onClick={() => setStep(4)}>Continue →</button>
                    <button className="text-link" onClick={() => setStep(2)} style={{ marginTop: "12px" }}>← Back to location</button>
                  </div>
                )}
                {step === 4 && (
                  <div className="form-body">    <label>Choose your nurse</label>
                    <div className="nurse-filters" style={{ marginBottom: "16px", display: "flex", gap: "12px", flexWrap: "wrap" }}>
                      <select 
                        value={nurseFilter.rating} 
                        onChange={(e) => setNurseFilter({ ...nurseFilter, rating: Number(e.target.value) })}
                        style={{ padding: "8px 12px", borderRadius: "6px", border: "1px solid var(--line)", flex: 1, minWidth: "140px" }}
                      >
                        <option value={0}>All ratings</option>
                        <option value={4.5}>4.5+ stars</option>
                        <option value={4.7}>4.7+ stars</option>
                        <option value={4.9}>4.9+ stars</option>
                      </select>
                      <select 
                        value={nurseFilter.specialization} 
                        onChange={(e) => setNurseFilter({ ...nurseFilter, specialization: e.target.value })}
                        style={{ padding: "8px 12px", borderRadius: "6px", border: "1px solid var(--line)", flex: 1, minWidth: "140px" }}
                      >
                        <option value="all">All specializations</option>
                        <option value="General Nursing">General Nursing</option>
                        <option value="Elderly Care">Elderly Care</option>
                        <option value="Wound Care">Wound Care</option>
                        <option value="Postnatal Care">Postnatal Care</option>
                        <option value="Injection Services">Injection Services</option>
                      </select>
                      <select 
                        value={nurseFilter.maxDistance} 
                        onChange={(e) => setNurseFilter({ ...nurseFilter, maxDistance: Number(e.target.value) })}
                        style={{ padding: "8px 12px", borderRadius: "6px", border: "1px solid var(--line)", flex: 1, minWidth: "140px" }}
                      >
                        <option value={5}>Within 5km</option>
                        <option value={10}>Within 10km</option>
                        <option value={15}>Within 15km</option>
                        <option value={20}>Within 20km</option>
                      </select>
                    </div>
                    <div className="nurse-list" style={{ maxHeight: "450px", overflowY: "auto", marginBottom: "16px", paddingRight: "8px" }}>
                      {getFilteredNurses().length === 0 ? (
                        <p style={{ textAlign: "center", color: "var(--text-muted)", padding: "20px" }}>No nurses match your filters</p>
                      ) : (
                        <div className="nurse-grid" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: "16px" }}>
                          {getFilteredNurses().map(nurse => (
                            <div 
                              key={nurse.id}
                              className={`nurse-card ${selectedNurse?.id === nurse.id ? 'selected' : ''}`}
                              style={{
                                borderRadius: "16px",
                                cursor: "pointer",
                                background: "#ffffff",
                                border: selectedNurse?.id === nurse.id ? "2px solid var(--green)" : "1px solid var(--line)",
                                boxShadow: selectedNurse?.id === nurse.id ? "0 8px 24px rgba(10, 119, 104, 0.15)" : "0 2px 8px rgba(0,0,0,0.08)",
                                transition: "all 0.3s ease",
                                overflow: "hidden",
                                position: "relative",
                                minWidth: "100%"
                              }}
                              onMouseEnter={() => setHoveredNurse(nurse.id)}
                              onMouseLeave={() => setHoveredNurse(null)}
                            >
                              {/* Activity Status Indicator */}
                              <div style={{
                                position: "absolute",
                                top: "12px",
                                right: "12px",
                                display: "flex",
                                alignItems: "center",
                                gap: "6px",
                                background: "rgba(255,255,255,0.95)",
                                padding: "4px 8px",
                                borderRadius: "20px",
                                fontSize: "12px",
                                fontWeight: "600",
                                zIndex: 1,
                                boxShadow: "0 2px 8px rgba(0,0,0,0.1)"
                              }}>
                                <span style={{
                                  width: "8px",
                                  height: "8px",
                                  borderRadius: "50%",
                                  background: nurse.active ? "#10b981" : "#9ca3af",
                                  animation: nurse.active ? "pulse 2s infinite" : "none"
                                }}></span>
                                <span style={{ color: nurse.active ? "#10b981" : "#9ca3af" }}>
                                  {nurse.active ? "Online" : "Offline"}
                                </span>
                              </div>

                              {/* Profile Image */}
                              <div style={{ position: "relative", height: "160px", overflow: "hidden" }}>
                                <img 
                                  src={nurse.profilePicture} 
                                  alt={nurse.name}
                                  style={{ 
                                    width: "100%", 
                                    height: "100%", 
                                    objectFit: "cover",
                                    transition: "transform 0.3s ease"
                                  }}
                                />
                                {nurse.verified && (
                                  <div style={{
                                    position: "absolute",
                                    bottom: "12px",
                                    left: "12px",
                                    background: "#10b981",
                                    color: "#ffffff",
                                    padding: "4px 10px",
                                    borderRadius: "20px",
                                    fontSize: "11px",
                                    fontWeight: "600",
                                    display: "flex",
                                    alignItems: "center",
                                    gap: "4px",
                                    boxShadow: "0 2px 8px rgba(0,0,0,0.2)"
                                  }}>
                                    <span className="material-icons" style={{ fontSize: "14px" }}>verified</span>
                                    Verified
                                  </div>
                                )}
                              </div>

                              {/* Card Content */}
                              <div style={{ padding: "16px" }}>
                                <div style={{ marginBottom: "8px" }}>
                                  <strong style={{ fontSize: "16px", color: "var(--ink)", marginBottom: "4px", display: "block" }}>
                                    {nurse.name}
                                  </strong>
                                  <div style={{ display: "flex", alignItems: "center", gap: "4px", color: "var(--muted)", fontSize: "13px" }}>
                                    <span className="material-icons" style={{ fontSize: "16px", color: "#f59e0b" }}>star</span>
                                    <span>{nurse.rating}</span>
                                    <span style={{ margin: "0 4px" }}>•</span>
                                    <span>{nurse.specialization}</span>
                                  </div>
                                </div>

                                <div style={{ 
                                  fontSize: "12px", 
                                  color: "var(--muted)", 
                                  marginBottom: "12px",
                                  lineHeight: "1.4",
                                  display: "-webkit-box",
                                  WebkitLineClamp: 2,
                                  WebkitBoxOrient: "vertical",
                                  overflow: "hidden"
                                }}>
                                  {nurse.bio}
                                </div>

                                <div style={{ 
                                  display: "flex", 
                                  alignItems: "center", 
                                  gap: "4px",
                                  fontSize: "12px",
                                  color: "var(--muted)",
                                  marginBottom: "12px",
                                  paddingBottom: "12px",
                                  borderBottom: "1px solid var(--line)"
                                }}>
                                  <span className="material-icons" style={{ fontSize: "14px" }}>location_on</span>
                                  <span>{nurse.distance}km away</span>
                                </div>

                                {/* Action Buttons */}
                                <div style={{ display: "flex", gap: "8px" }}>
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      // Open profile modal or navigate to profile
                                      alert(`View profile for ${nurse.name}`);
                                    }}
                                    style={{
                                      flex: 1,
                                      padding: "10px",
                                      background: "transparent",
                                      color: "var(--green)",
                                      border: "1px solid var(--green)",
                                      borderRadius: "8px",
                                      fontSize: "13px",
                                      fontWeight: "600",
                                      cursor: "pointer",
                                      transition: "all 0.2s ease"
                                    }}
                                    onMouseEnter={(e) => {
                                      e.currentTarget.style.background = "var(--mint)";
                                    }}
                                    onMouseLeave={(e) => {
                                      e.currentTarget.style.background = "transparent";
                                    }}
                                  >
                                    View Profile
                                  </button>
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setSelectedNurse(nurse);
                                    }}
                                    style={{
                                      flex: 1,
                                      padding: "10px",
                                      background: selectedNurse?.id === nurse.id ? "var(--green)" : "transparent",
                                      color: selectedNurse?.id === nurse.id ? "#ffffff" : "var(--green)",
                                      border: selectedNurse?.id === nurse.id ? "none" : "1px solid var(--green)",
                                      borderRadius: "8px",
                                      fontSize: "13px",
                                      fontWeight: "600",
                                      cursor: "pointer",
                                      transition: "all 0.2s ease"
                                    }}
                                    onMouseEnter={(e) => {
                                      if (selectedNurse?.id !== nurse.id) {
                                        e.currentTarget.style.background = "var(--mint)";
                                      }
                                    }}
                                    onMouseLeave={(e) => {
                                      if (selectedNurse?.id !== nurse.id) {
                                        e.currentTarget.style.background = "transparent";
                                      }
                                    }}
                                  >
                                    {selectedNurse?.id === nurse.id ? "Selected" : "Select"}
                                  </button>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                    {selectedNurse && (
                      <div className="selected-nurse" style={{
                        padding: "12px",
                        background: "var(--accent-light)",
                        borderRadius: "8px",
                        marginBottom: "16px",
                        display: "flex",
                        alignItems: "center",
                        gap: "8px"
                      }}>
                        <span className="material-icons">check_circle</span>
                        <span>Selected: {selectedNurse.name} ({selectedNurse.specialization})</span>
                      </div>
                    )}
                    <button 
                      className="primary wide" 
                      onClick={() => {
                        if (!selectedNurse) {
                          alert("Please select a nurse");
                          return;
                        }
                        setStep(5);
                      }}
                      disabled={!selectedNurse}
                    >
                      Continue →
                    </button>
                    <button className="text-link" onClick={() => setStep(3)} style={{ marginTop: "12px" }}>← Back to date & time</button>
                  </div>
                )}
                {step === 5 && (
                  <div className="form-body">
                    <label>Your details</label>
                    <div className="field-grid">
                      <div className="field-row">
                        <input placeholder="Full name" value={patientName} onChange={(e) => setPatientName(e.target.value)} />
                        <input placeholder="Phone number" value={patientPhone} onChange={(e) => setPatientPhone(e.target.value)} />
                      </div>
                      <input placeholder="Address" className="full-width" value={patientAddress} onChange={(e) => setPatientAddress(e.target.value)} />
                    </div>
                    <label>Additional notes (optional)</label>
                    <textarea 
                      placeholder="Any specific requirements or medical information..."
                      value={patientNotes}
                      onChange={(e) => setPatientNotes(e.target.value)}
                      className="field-grid"
                      style={{ width: "100%", padding: "16px", minHeight: "100px", marginBottom: "24px", fontFamily: "inherit", fontSize: "15px", border: "1px solid var(--line)", borderRadius: "8px", resize: "vertical" }}
                    />
                    <label>Upload documents (optional)</label>
                    <div className="file-upload-section">
                      <input 
                        type="file" 
                        id="file-upload"
                        multiple
                        accept="image/*,.pdf,.doc,.docx"
                        onChange={(e) => {
                          const files = Array.from(e.target.files || []);
                          setUploadedFiles(files);
                        }}
                        style={{ display: "none" }}
                      />
                      <label htmlFor="file-upload" className="file-upload-btn">
                        <span className="upload-icon">📎</span>
                        <div>
                          <b>Click to upload files</b>
                          <small>Images, PDFs, documents (max 10MB)</small>
                        </div>
                      </label>
                      {uploadedFiles.length > 0 && (
                        <div className="uploaded-files">
                          {uploadedFiles.map((file, index) => (
                            <div key={index} className="file-item">
                              <span className="file-icon">📄</span>
                              <span className="file-name">{file.name}</span>
                              <span className="file-size">{(file.size / 1024).toFixed(1)} KB</span>
                              <button 
                                className="remove-file"
                                onClick={() => setUploadedFiles(uploadedFiles.filter((_, i) => i !== index))}
                              >
                                <span className="material-icons">cancel</span>
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                    <div className="summary">
                      <div><small>Service</small><strong>{selected.name}</strong><span>{selected.duration}</span></div>
                      <div><small>Date & time</small><strong>August {day}, {time}</strong><span>{mode}</span></div>
                      <div><small>Service price</small><strong>₦{selected.price.toLocaleString()}</strong><span>Base service cost</span></div>
                      {mode === "Home visit" && <div><small>Home visit fee</small><strong>₦3,000</strong><span>Additional travel fee</span></div>}
                      <div className="total-row"><small>Total amount</small><strong className="total-amount">₦{total.toLocaleString()}</strong><span>Including all fees</span></div>
                    </div>
                    <button className="primary wide" onClick={() => {
                      if (!patientName || !patientPhone) {
                        alert("Please fill in your name and phone number");
                        return;
                      }
                      setStep(6);
                    }}>Continue to Payment →</button>
                    <button className="text-link" onClick={() => setStep(4)} style={{ marginTop: "12px" }}>← Back to nurse selection</button>
                  </div>
                )}
                {step === 6 && (
                  <div className="form-body">
                    <label>Payment</label>
                    <div className="payment-info">
                      <div className="payment-amount">
                        <small>Total to pay</small>
                        <strong>₦{total.toLocaleString()}</strong>
                      </div>
                      <div className="payment-method">
                        <small>Payment method</small>
                        <div className="paystack-badge">
                          <span className="material-icons">credit_card</span>
                          <span>Paystack Secure Payment</span>
                        </div>
                      </div>
                    </div>
                    <button className="primary wide" onClick={async () => {
                      try {
                        console.log("User:", user);
                        console.log("Selected:", selected);
                        
                        if (!user) {
                          alert("Please log in to book an appointment");
                          window.location.href = "/login";
                          return;
                        }
                        
                        const appointmentData = {
                          userId: user.id,
                          nurseId: selectedNurse?.id || 1,
                          nurseName: selectedNurse?.name || "Nurse",
                          serviceId: selected.id,
                          serviceName: selected.name,
                          date: `2026-08-${day}`,
                          time,
                          mode,
                          total,
                          status: "pending",
                          patientName,
                          patientPhone,
                          patientAddress,
                          patientNotes,
                          uploadedFiles: uploadedFiles.map(f => ({ name: f.name, size: f.size, type: f.type })),
                          location: location?.address || ""
                        };
                        
                        console.log("Sending appointment data:", appointmentData);
                        
                        const res = await fetch("/api/appointments", {
                          method: "POST",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify(appointmentData)
                        });
                        
                        console.log("Response status:", res.status);
                        const data = await res.json();
                        console.log("Response data:", data);
                        
                        if (res.ok) {
                          setComplete(true);
                        } else {
                          console.error("Failed to create appointment:", data);
                          alert("Failed to create appointment: " + (data.error || "Unknown error"));
                        }
                      } catch (error) {
                        console.error("Failed to create appointment:", error);
                        alert("Failed to create appointment: " + error);
                      }
                    }}>Pay ₦{total.toLocaleString()}</button>
                    <button className="text-link" onClick={() => setStep(5)} style={{ marginTop: "12px" }}>← Back to details</button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </main>
  );
}

function Dashboard({ onBack }: { onBack: () => void }) {
  const [appointments, setAppointments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [quickAction, setQuickAction] = useState<"add" | "availability" | "payments" | "settings" | "profile" | "wallet" | null>(null);
  const [selectedAppointment, setSelectedAppointment] = useState<any | null>(null);
  const [showCalendar, setShowCalendar] = useState(false);
  const [viewingFile, setViewingFile] = useState<any | null>(null);
  const [consultationText, setConsultationText] = useState("");
  const [walletBalance, setWalletBalance] = useState(0);
  const [withdrawalAmount, setWithdrawalAmount] = useState("");
  const [withdrawalBank, setWithdrawalBank] = useState("");
  const [withdrawalAccount, setWithdrawalAccount] = useState("");
  const [accountHolderName, setAccountHolderName] = useState("");
  const [verifyingAccount, setVerifyingAccount] = useState(false);
  const [withdrawalHistory, setWithdrawalHistory] = useState<any[]>([]);
  const { user } = useAuth();

  // Comprehensive list of Nigerian banks with correct Paystack bank codes
  const nigerianBanks = [
    { code: "044", name: "Access Bank" },
    { code: "023", name: "Citibank" },
    { code: "063", name: "Diamond Bank" },
    { code: "050", name: "Ecobank" },
    { code: "040", name: "Equity Bank" },
    { code: "011", name: "FCMB" },
    { code: "070", name: "Fidelity Bank" },
    { code: "025", name: "First Bank" },
    { code: "060", name: "GTBank" },
    { code: "082", name: "Heritage Bank" },
    { code: "030", name: "Heritage Bank" },
    { code: "069", name: "Keystone Bank" },
    { code: "084", name: "Parallex Bank" },
    { code: "057", name: "Polaris Bank" },
    { code: "033", name: "Providus Bank" },
    { code: "058", name: "Stanbic IBTC" },
    { code: "221", name: "Sterling Bank" },
    { code: "232", name: "Suntrust Bank" },
    { code: "102", name: "Titan Trust Bank" },
    { code: "032", name: "Union Bank" },
    { code: "215", name: "Unity Bank" },
    { code: "035", name: "Wema Bank" },
    { code: "051", name: "Zenith Bank" },
    { code: "901", name: "Kuda Bank" },
    { code: "503", name: "Carbon" },
    { code: "512", name: "Credit Direct" },
    { code: "090", name: "JTrust Systems" },
    { code: "100", name: "Sun Trust Bank" },
    { code: "301", name: "Jaiz Bank" },
    { code: "302", name: "Globus Bank" },
    { code: "303", name: "Novno" },
    { code: "999", name: "Others" },
  ];

  useEffect(() => {
    async function fetchAppointments() {
      try {
        // For demo purposes, fetch all appointments since we're using nurseId=1 hardcoded
        const response = await fetch(`/api/appointments`);
        const data = await response.json();
        if (data.appointments) {
          setAppointments(data.appointments);
        }
      } catch (error) {
        console.error("Error fetching appointments:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchAppointments();
  }, [user?.id]);

  const completedCount = appointments.filter((a: any) => a.status === "completed").length;
  const totalEarnings = appointments.filter((a: any) => a.paymentStatus === "paid").reduce((sum: number, a: any) => sum + a.totalAmount, 0);
  const nextAppointment = appointments.find((a: any) => a.status === "confirmed");
  
  // Mock wallet balance - in production this would come from an API
  useEffect(() => {
    setWalletBalance(totalEarnings * 0.7); // 70% of earnings go to wallet
    setWithdrawalHistory([
      { id: 1, amount: 15000, date: "2026-09-10", status: "completed", bank: "GTBank", accountHolder: "ADEBAYO JOHNSON" },
      { id: 2, amount: 25000, date: "2026-09-05", status: "completed", bank: "Access Bank", accountHolder: "CHIOMA OKAFOR" },
    ]);
  }, [totalEarnings]);

  // Real account verification using Nigerian bank API
  const verifyAccountNumber = async (accountNumber: string, bank: string) => {
    if (accountNumber.length < 10) {
      setAccountHolderName("");
      return;
    }
    
    setVerifyingAccount(true);
    
    try {
      // Get bank code from selected bank name
      const selectedBank = nigerianBanks.find(b => b.name === bank);
      if (!selectedBank) {
        console.error("Bank not found:", bank);
        setAccountHolderName("");
        setVerifyingAccount(false);
        return;
      }

      console.log("Verifying account:", { accountNumber, bank: selectedBank.name, bankCode: selectedBank.code });

      // Call your backend API for account verification
      const response = await fetch('/api/verify-account', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          account_number: accountNumber,
          bank_code: selectedBank.code
        })
      });

      console.log("API response status:", response.status);

      if (response.ok) {
        const data = await response.json();
        console.log("API response data:", data);
        setAccountHolderName(data.account_name || "");
      } else {
        const errorData = await response.json();
        console.error("API error response:", errorData);
        setAccountHolderName("");
        alert(errorData.error || "Failed to verify account");
      }
    } catch (error) {
      console.error("Account verification error:", error);
      setAccountHolderName("");
      alert("Failed to verify account. Please try again.");
    } finally {
      setVerifyingAccount(false);
    }
  };

  useEffect(() => {
    if (withdrawalAccount.length >= 10 && withdrawalBank) {
      verifyAccountNumber(withdrawalAccount, withdrawalBank);
    } else {
      setAccountHolderName("");
    }
  }, [withdrawalAccount, withdrawalBank]);

  return (
    <section className="dashboard shell">
      <div className="dash-head">
        <div>
          <span className="kicker">NURSE DASHBOARD</span>
          <h1>Good morning, {user?.name || "Nurse"}</h1>
          <p>Here's what your care schedule looks like today.</p>
        </div>
        <button className="outline" onClick={onBack}>View patient website</button>
      </div>
      <div className="dash-stats">
        <div><i><span className="material-icons">calendar_today</span></i><span><small>Today's bookings</small><strong>{appointments.length}</strong></span></div>
        <div><i><span className="material-icons">check_circle</span></i><span><small>Completed this week</small><strong>{completedCount}</strong></span></div>
        <div><i><span className="material-icons">account_balance_wallet</span></i><span><small>Wallet balance</small><strong>₦{walletBalance.toLocaleString()}</strong></span></div>
        <div><i><span className="material-icons">schedule</span></i><span><small>Next appointment</small><strong>{nextAppointment?.time || "--:--"}</strong></span></div>
      </div>
      <div className="dash-grid">
        <div className="schedule">
          <div className="card-head">
            <div><h2>Today's appointments</h2><p>{new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}</p></div>
            <button onClick={() => setShowCalendar(true)}>View calendar</button>
          </div>
          {loading ? (
            <p>Loading appointments...</p>
          ) : appointments.length === 0 ? (
            <p>No appointments scheduled</p>
          ) : (
            appointments.map((a: any) => (
              <div className="appointment" key={a.id} onClick={() => setSelectedAppointment(a)} style={{ cursor: "pointer" }}>
                <strong>{a.time}</strong>
                <span className="avatar">PT</span>
                <div className="patient">
                  <b>{a.patientName || `Patient #${a.userId}`}</b>
                  <small>{a.serviceName} · {a.mode}</small>
                  {a.patientPhone && <small>📞 {a.patientPhone}</small>}
                  {a.patientAddress && <small><span className="material-icons" style={{fontSize: '14px', verticalAlign: 'middle', marginRight: '4px'}}>location_on</span> {a.patientAddress}</small>}
                </div>
                <span className={`status ${a.status.toLowerCase()}`}>{a.status}</span>
                <button className="dots" onClick={(e) => { e.stopPropagation(); setSelectedAppointment(a); }}>•••</button>
              </div>
            ))
          )}
        </div>
        <aside className="quick">
          <h2>Quick actions</h2>
          <button onClick={() => setQuickAction("add")}><i><span className="material-icons">add_circle</span></i><span><b>Add appointment</b><small>Create a booking manually</small></span></button>
          <button onClick={() => setQuickAction("availability")}><i><span className="material-icons">calendar_today</span></i><span><b>Manage availability</b><small>Set your working hours</small></span></button>
          <button onClick={() => setQuickAction("wallet")}><i><span className="material-icons">account_balance_wallet</span></i><span><b>Wallet</b><small>Withdraw funds</small></span></button>
          <button onClick={() => setQuickAction("payments")}><i><span className="material-icons">payments</span></i><span><b>Payment history</b><small>View transactions</small></span></button>
          <button onClick={() => setQuickAction("profile")}><i><span className="material-icons">person</span></i><span><b>Profile</b><small>Manage your profile</small></span></button>
          <button onClick={() => setQuickAction("settings")}><i><span className="material-icons">settings</span></i><span><b>Settings</b><small>Account preferences</small></span></button>
        </aside>
        {quickAction && (
          <div className="modal-backdrop" onClick={() => setQuickAction(null)}>
            <div className="modal" onClick={(e) => e.stopPropagation()}>
              <div className="modal-head">
                <div><span className="kicker">QUICK ACTION</span><h2>{quickAction === "add" ? "Add appointment" : quickAction === "availability" ? "Manage availability" : quickAction === "payments" ? "Payment history" : quickAction === "profile" ? "Profile" : "Settings"}</h2></div>
                <button onClick={() => setQuickAction(null)}>×</button>
              </div>
              <div className="form-body">
                {quickAction === "add" && (
                  <>
                    <label>Patient details</label>
                    <div className="field-grid">
                      <input placeholder="Patient name" />
                      <input placeholder="Patient phone" />
                    </div>
                    <label>Service</label>
                    <select className="field-grid input" style={{ width: "100%", padding: "16px", marginBottom: "24px" }}>
                      <option>General consultation</option>
                      <option>Home nursing care</option>
                      <option>Injection or medication</option>
                      <option>Wound dressing</option>
                      <option>Elderly care</option>
                      <option>Postnatal care</option>
                    </select>
                    <label>Date & time</label>
                    <div className="field-grid">
                      <input type="date" />
                      <input type="time" />
                    </div>
                    <button className="primary wide" onClick={() => { setQuickAction(null); alert("Appointment added!"); }}>Add appointment</button>
                  </>
                )}
                {quickAction === "availability" && (
                  <>
                    <label>Working hours</label>
                    <div className="field-grid">
                      <input placeholder="Start time (e.g., 9:00 AM)" defaultValue="9:00 AM" />
                      <input placeholder="End time (e.g., 6:00 PM)" defaultValue="6:00 PM" />
                    </div>
                    <label>Available days</label>
                    <div className="days-grid">
                      <label className="day-checkbox"><input type="checkbox" defaultChecked /><span>Monday</span></label>
                      <label className="day-checkbox"><input type="checkbox" defaultChecked /><span>Tuesday</span></label>
                      <label className="day-checkbox"><input type="checkbox" defaultChecked /><span>Wednesday</span></label>
                      <label className="day-checkbox"><input type="checkbox" defaultChecked /><span>Thursday</span></label>
                      <label className="day-checkbox"><input type="checkbox" defaultChecked /><span>Friday</span></label>
                      <label className="day-checkbox"><input type="checkbox" defaultChecked /><span>Saturday</span></label>
                      <label className="day-checkbox"><input type="checkbox" /><span>Sunday</span></label>
                    </div>
                    <button className="primary wide" onClick={() => { setQuickAction(null); alert("Availability updated!"); }}>Save availability</button>
                  </>
                )}
                {quickAction === "wallet" && (
                  <>
                    <div className="wallet-card" style={{
                      background: "linear-gradient(135deg, var(--green) 0%, #075f55 100%)",
                      padding: "32px",
                      borderRadius: "16px",
                      marginBottom: "24px",
                      color: "#fff",
                      position: "relative",
                      overflow: "hidden"
                    }}>
                      <div style={{ position: "absolute", top: "-50%", right: "-50%", width: "200px", height: "200px", background: "rgba(255,255,255,0.1)", borderRadius: "50%" }}></div>
                      <div style={{ position: "absolute", bottom: "-30%", left: "-10%", width: "150px", height: "150px", background: "rgba(255,255,255,0.05)", borderRadius: "50%" }}></div>
                      <div style={{ position: "relative", zIndex: 1 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "16px" }}>
                          <span className="material-icons" style={{ fontSize: "24px" }}>credit_card</span>
                          <span style={{ fontSize: "14px", opacity: 0.9 }}>Wallet Balance</span>
                        </div>
                        <strong style={{ fontSize: "42px", fontWeight: "700", marginBottom: "8px", display: "block" }}>₦{walletBalance.toLocaleString()}</strong>
                        <span style={{ fontSize: "14px", opacity: 0.9 }}>Available for withdrawal</span>
                      </div>
                    </div>
                    
                    <label>Withdraw funds</label>
                    <div className="field-grid">
                      <div style={{ position: "relative" }}>
                        <span style={{ position: "absolute", left: "16px", top: "50%", transform: "translateY(-50%)", color: "var(--muted)", fontSize: "18px" }}>₦</span>
                        <input 
                          type="number" 
                          placeholder="Amount" 
                          value={withdrawalAmount}
                          onChange={(e) => setWithdrawalAmount(e.target.value)}
                          min={1000}
                          max={walletBalance}
                          style={{ paddingLeft: "40px" }}
                        />
                      </div>
                      <select 
                        value={withdrawalBank}
                        onChange={(e) => setWithdrawalBank(e.target.value)}
                      >
                        <option value="">Select bank</option>
                        {nigerianBanks.map(bank => (
                          <option key={bank.code} value={bank.name}>{bank.name}</option>
                        ))}
                      </select>
                    </div>
                    <div style={{ position: "relative" }}>
                      <input 
                        placeholder="Account number" 
                        value={withdrawalAccount}
                        onChange={(e) => setWithdrawalAccount(e.target.value)}
                        maxLength={10}
                        style={{ marginBottom: accountHolderName ? "8px" : "24px" }}
                      />
                      {verifyingAccount && (
                        <div style={{ 
                          position: "absolute", 
                          right: "16px", 
                          top: "50%", 
                          transform: "translateY(-50%)",
                          color: "var(--muted)",
                          fontSize: "12px"
                        }}>
                          Verifying...
                        </div>
                      )}
                    </div>
                    {accountHolderName && (
                      <div style={{
                        background: "var(--mint)",
                        padding: "12px 16px",
                        borderRadius: "8px",
                        marginBottom: "24px",
                        display: "flex",
                        alignItems: "center",
                        gap: "8px"
                      }}>
                        <span className="material-icons" style={{ color: "var(--green)", fontSize: "16px" }}>check_circle</span>
                        <span style={{ fontSize: "14px", color: "var(--ink)" }}>
                          <strong>Account Holder:</strong> {accountHolderName}
                        </span>
                      </div>
                    )}
                    <button 
                      className="primary wide" 
                      style={{ 
                        background: "linear-gradient(135deg, var(--green) 0%, #075f55 100%)",
                        padding: "16px",
                        fontSize: "16px",
                        fontWeight: "700"
                      }}
                      onClick={() => {
                        const amount = parseFloat(withdrawalAmount);
                        if (!amount || amount < 1000) {
                          alert("Minimum withdrawal is ₦1,000");
                          return;
                        }
                        if (amount > walletBalance) {
                          alert("Insufficient balance");
                          return;
                        }
                        if (!withdrawalBank || !withdrawalAccount) {
                          alert("Please select bank and enter account number");
                          return;
                        }
                        if (!accountHolderName) {
                          alert("Please wait for account verification to complete");
                          return;
                        }
                        // Process withdrawal
                        setWalletBalance(walletBalance - amount);
                        setWithdrawalHistory([
                          ...withdrawalHistory,
                          {
                            id: withdrawalHistory.length + 1,
                            amount,
                            date: new Date().toISOString().split('T')[0],
                            status: "pending",
                            bank: withdrawalBank,
                            accountHolder: accountHolderName
                          }
                        ]);
                        setWithdrawalAmount("");
                        setWithdrawalBank("");
                        setWithdrawalAccount("");
                        setAccountHolderName("");
                        alert(`Withdrawal request of ₦${amount.toLocaleString()} submitted successfully to ${accountHolderName}!`);
                      }}
                    >
                      Withdraw ₦{withdrawalAmount || "0"}
                    </button>
                    
                    <label style={{ marginTop: "32px", marginBottom: "16px" }}>Withdrawal history</label>
                    <div className="withdrawal-history" style={{
                      maxHeight: "300px",
                      overflowY: "auto",
                      paddingRight: "8px"
                    }}>
                      {withdrawalHistory.length === 0 ? (
                        <div style={{ 
                          textAlign: "center", 
                          color: "var(--text-muted)", 
                          padding: "40px 20px",
                          background: "var(--mint)",
                          borderRadius: "12px"
                        }}>
                          <span style={{ fontSize: "48px", marginBottom: "16px", display: "block" }}><span className="material-icons">credit_card</span></span>
                          <p>No withdrawals yet</p>
                        </div>
                      ) : (
                        withdrawalHistory.map((withdrawal) => (
                          <div key={withdrawal.id} style={{
                            background: "#fff",
                            border: "1px solid var(--line)",
                            borderRadius: "12px",
                            padding: "16px",
                            marginBottom: "12px",
                            display: "flex",
                            alignItems: "center",
                            gap: "16px",
                            transition: "all 0.2s ease"
                          }}>
                            <div style={{
                              width: "48px",
                              height: "48px",
                              borderRadius: "12px",
                              background: "var(--mint)",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              fontSize: "24px"
                            }}>
                              <span className="material-icons">account_balance_wallet</span>
                            </div>
                            <div style={{ flex: 1 }}>
                              <strong style={{ fontSize: "16px", marginBottom: "4px", display: "block" }}>₦{withdrawal.amount.toLocaleString()}</strong>
                              <small style={{ color: "var(--muted)" }}>{withdrawal.date} · {withdrawal.bank}</small>
                              {withdrawal.accountHolder && (
                                <small style={{ color: "var(--green)", display: "block", marginTop: "2px" }}>
                                  <span className="material-icons" style={{fontSize: '14px', verticalAlign: 'middle', marginRight: '4px'}}>check_circle</span> {withdrawal.accountHolder}
                                </small>
                              )}
                            </div>
                            <span className={`status ${withdrawal.status === "completed" ? "confirmed" : "pending"}`} style={{
                              padding: "6px 12px",
                              borderRadius: "20px",
                              fontSize: "12px",
                              fontWeight: "600"
                            }}>
                              {withdrawal.status}
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                    <button className="primary wide" onClick={() => setQuickAction(null)} style={{ marginTop: "24px" }}>Close</button>
                  </>
                )}
                {quickAction === "payments" && (
                  <>
                    <label>Payment history</label>
                    <div className="summary">
                      {appointments.filter((a: any) => a.paymentStatus === "paid").map((a: any) => (
                        <div key={a.id}>
                          <small>{a.date}</small>
                          <strong>₦{a.totalAmount?.toLocaleString()}</strong>
                          <span>{a.serviceName}</span>
                        </div>
                      ))}
                      {appointments.filter((a: any) => a.paymentStatus === "paid").length === 0 && <p>No payments yet</p>}
                    </div>
                    <button className="primary wide" onClick={() => setQuickAction(null)}>Close</button>
                  </>
                )}
                {quickAction === "settings" && (
                  <>
                    <label>Account settings</label>
                    <div className="field-grid">
                      <input placeholder="Display name" defaultValue={user?.name} />
                      <input placeholder="Email" defaultValue={user?.email} />
                    </div>
                    <label>Notification preferences</label>
                    <div className="settings-grid">
                      <label className="setting-item">
                        <input type="checkbox" defaultChecked />
                        <span><b>Email notifications</b><small>Receive booking confirmations and updates</small></span>
                      </label>
                      <label className="setting-item">
                        <input type="checkbox" defaultChecked />
                        <span><b>SMS notifications</b><small>Get text messages for urgent updates</small></span>
                      </label>
                      <label className="setting-item">
                        <input type="checkbox" />
                        <span><b>Calendar sync</b><small>Automatically add appointments to calendar</small></span>
                      </label>
                    </div>
                    <button className="primary wide" onClick={() => { setQuickAction(null); alert("Settings saved!"); }}>Save settings</button>
                  </>
                )}
                {quickAction === "profile" && (
                  <>
                    <div className="profile-container">
                      <div className="profile-section">
                        <div className="section-header">
                          <h3>Profile Overview</h3>
                          <button className="edit-btn">Edit</button>
                        </div>
                        <div className="profile-overview">
                          <div className="profile-avatar">
                            <span className="material-icons">person</span>
                          </div>
                          <div className="profile-info">
                            <h4>{user?.name || "Nurse Name"}</h4>
                            <p>Registered Nurse</p>
                            <div className="rating">
                              <span>⭐⭐⭐⭐⭐</span>
                              <small>4.9 (127 reviews)</small>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="profile-section">
                        <div className="section-header">
                          <h3>Personal Information</h3>
                          <button className="edit-btn">Edit</button>
                        </div>
                        <div className="info-grid">
                          <div className="info-item">
                            <small>Full Name</small>
                            <strong>{user?.name || "Not provided"}</strong>
                          </div>
                          <div className="info-item">
                            <small>Email</small>
                            <strong>{user?.email || "Not provided"}</strong>
                          </div>
                          <div className="info-item">
                            <small>Phone</small>
                            <strong>+234 800 000 0000</strong>
                          </div>
                          <div className="info-item">
                            <small>Date of Birth</small>
                            <strong>January 15, 1990</strong>
                          </div>
                          <div className="info-item full-width">
                            <small>Address</small>
                            <strong>123 Medical Center Road, Lagos, Nigeria</strong>
                          </div>
                        </div>
                      </div>

                      <div className="profile-section">
                        <div className="section-header">
                          <h3>Professional Information</h3>
                          <button className="edit-btn">Edit</button>
                        </div>
                        <div className="info-grid">
                          <div className="info-item">
                            <small>Specialization</small>
                            <strong>Home Nursing Care</strong>
                          </div>
                          <div className="info-item">
                            <small>Years of Experience</small>
                            <strong>8 years</strong>
                          </div>
                          <div className="info-item">
                            <small>License Number</small>
                            <strong>RN-2024-12345</strong>
                          </div>
                          <div className="info-item">
                            <small>Education</small>
                            <strong>B.Sc. Nursing, University of Lagos</strong>
                          </div>
                        </div>
                      </div>

                      <div className="profile-section">
                        <div className="section-header">
                          <h3>Identity and License Verification</h3>
                          <button className="edit-btn">Edit</button>
                        </div>
                        <div className="verification-status">
                          <div className="verification-item verified">
                            <span className="status-icon"><span className="material-icons">check_circle</span></span>
                            <div>
                              <strong>Identity Verification</strong>
                              <small>Verified on March 15, 2024</small>
                            </div>
                          </div>
                          <div className="verification-item verified">
                            <span className="status-icon"><span className="material-icons">check_circle</span></span>
                            <div>
                              <strong>Nursing License</strong>
                              <small>Verified on March 15, 2024</small>
                            </div>
                          </div>
                          <div className="verification-item pending">
                            <span className="status-icon"><span className="material-icons">schedule</span></span>
                            <div>
                              <strong>Background Check</strong>
                              <small>Pending verification</small>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="profile-section">
                        <div className="section-header">
                          <h3>Services Offered</h3>
                          <button className="edit-btn">Edit</button>
                        </div>
                        <div className="services-list">
                          <div className="service-item">
                            <span className="service-icon">✦</span>
                            <strong>General consultation</strong>
                          </div>
                          <div className="service-item">
                            <span className="service-icon">✦</span>
                            <strong>Home nursing care</strong>
                          </div>
                          <div className="service-item">
                            <span className="service-icon">✦</span>
                            <strong>Injection or medication</strong>
                          </div>
                          <div className="service-item">
                            <span className="service-icon">✦</span>
                            <strong>Wound dressing</strong>
                          </div>
                          <div className="service-item">
                            <span className="service-icon">✦</span>
                            <strong>Elderly care</strong>
                          </div>
                          <div className="service-item">
                            <span className="service-icon">✦</span>
                            <strong>Postnatal care</strong>
                          </div>
                        </div>
                      </div>

                      <div className="profile-section">
                        <div className="section-header">
                          <h3>Service Pricing</h3>
                          <button className="edit-btn">Edit</button>
                        </div>
                        <div className="pricing-list">
                          <div className="pricing-item">
                            <strong>General consultation</strong>
                            <span>₦12,000</span>
                          </div>
                          <div className="pricing-item">
                            <strong>Home nursing care</strong>
                            <span>₦25,000</span>
                          </div>
                          <div className="pricing-item">
                            <strong>Injection or medication</strong>
                            <span>₦8,000</span>
                          </div>
                          <div className="pricing-item">
                            <strong>Wound dressing</strong>
                            <span>₦15,000</span>
                          </div>
                          <div className="pricing-item">
                            <strong>Elderly care</strong>
                            <span>₦30,000</span>
                          </div>
                          <div className="pricing-item">
                            <strong>Postnatal care</strong>
                            <span>₦35,000</span>
                          </div>
                        </div>
                      </div>

                      <div className="profile-section">
                        <div className="section-header">
                          <h3>Availability</h3>
                          <button className="edit-btn">Edit</button>
                        </div>
                        <div className="availability-info">
                          <div className="availability-item">
                            <strong>Working Hours</strong>
                            <span>9:00 AM - 6:00 PM</span>
                          </div>
                          <div className="availability-item">
                            <strong>Available Days</strong>
                            <span>Monday - Saturday</span>
                          </div>
                          <div className="availability-item">
                            <strong>Response Time</strong>
                            <span>Within 1 hour</span>
                          </div>
                        </div>
                      </div>

                      <div className="profile-section">
                        <div className="section-header">
                          <h3>Service Locations</h3>
                          <button className="edit-btn">Edit</button>
                        </div>
                        <div className="locations-list">
                          <div className="location-item">
                            <span className="location-icon"><span className="material-icons">location_on</span></span>
                            <strong>Lagos Mainland</strong>
                          </div>
                          <div className="location-item">
                            <span className="location-icon"><span className="material-icons">location_on</span></span>
                            <strong>Lagos Island</strong>
                          </div>
                          <div className="location-item">
                            <span className="location-icon"><span className="material-icons">location_on</span></span>
                            <strong>Ikeja</strong>
                          </div>
                        </div>
                      </div>

                      <div className="profile-section">
                        <div className="section-header">
                          <h3>Reviews</h3>
                          <button className="view-all-btn">View All</button>
                        </div>
                        <div className="reviews-list">
                          <div className="review-item">
                            <div className="review-header">
                              <strong>Sarah Johnson</strong>
                              <span className="review-rating">⭐⭐⭐⭐⭐</span>
                            </div>
                            <p>Excellent service! Very professional and caring nurse. Highly recommended.</p>
                            <small>2 days ago</small>
                          </div>
                          <div className="review-item">
                            <div className="review-header">
                              <strong>Emeka Okafor</strong>
                              <span className="review-rating">⭐⭐⭐⭐⭐</span>
                            </div>
                            <p>Great experience. The nurse was punctual and provided excellent care for my elderly mother.</p>
                            <small>1 week ago</small>
                          </div>
                        </div>
                      </div>

                      <div className="profile-section">
                        <div className="section-header">
                          <h3>Notifications</h3>
                          <button className="edit-btn">Edit</button>
                        </div>
                        <div className="settings-grid">
                          <label className="setting-item">
                            <input type="checkbox" defaultChecked />
                            <span><b>New booking notifications</b><small>Get notified when patients book services</small></span>
                          </label>
                          <label className="setting-item">
                            <input type="checkbox" defaultChecked />
                            <span><b>Message notifications</b><small>Receive messages from patients</small></span>
                          </label>
                          <label className="setting-item">
                            <input type="checkbox" defaultChecked />
                            <span><b>Payment notifications</b><small>Get alerts for payments received</small></span>
                          </label>
                          <label className="setting-item">
                            <input type="checkbox" />
                            <span><b>Promotional notifications</b><small>Receive updates and promotions</small></span>
                          </label>
                        </div>
                      </div>

                      <div className="profile-section">
                        <div className="section-header">
                          <h3>Account and Security</h3>
                          <button className="edit-btn">Edit</button>
                        </div>
                        <div className="security-info">
                          <div className="security-item">
                            <small>Email</small>
                            <strong>{user?.email || "Not provided"}</strong>
                            <button className="change-btn">Change</button>
                          </div>
                          <div className="security-item">
                            <small>Password</small>
                            <strong>••••••••</strong>
                            <button className="change-btn">Change</button>
                          </div>
                          <div className="security-item">
                            <small>Two-Factor Authentication</small>
                            <strong>Disabled</strong>
                            <button className="enable-btn">Enable</button>
                          </div>
                          <div className="security-item danger">
                            <small>Delete Account</small>
                            <button className="delete-btn">Delete Account</button>
                          </div>
                        </div>
                      </div>
                    </div>
                    <button className="primary wide" onClick={() => setQuickAction(null)}>Close</button>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
        {selectedAppointment && (
          <div className="modal-backdrop" onClick={() => setSelectedAppointment(null)}>
            <div className="modal appointment-detail-modal" onClick={(e) => e.stopPropagation()}>
              <div className="modal-head">
                <div><span className="kicker">APPOINTMENT DETAILS</span><h2>{selectedAppointment.serviceName}</h2></div>
                <button onClick={() => setSelectedAppointment(null)}>×</button>
              </div>
              <div className="form-body">
                <div className="booking-summary-box">
                  <div className="summary-header">
                    <div className="summary-icon"><span className="material-icons">description</span></div>
                    <div>
                      <h3>Booking Summary</h3>
                      <p>#{selectedAppointment.id}</p>
                    </div>
                    <span className={`status-badge ${selectedAppointment.status.toLowerCase()}`}>{selectedAppointment.status}</span>
                  </div>
                  <div className="summary-grid">
                    <div className="summary-item">
                      <small>Patient</small>
                      <strong>{selectedAppointment.patientName || `Patient #${selectedAppointment.userId}`}</strong>
                    </div>
                    <div className="summary-item">
                      <small>Phone</small>
                      <strong>{selectedAppointment.patientPhone || "Not provided"}</strong>
                    </div>
                    <div className="summary-item">
                      <small>Address</small>
                      <strong>{selectedAppointment.patientAddress || "Not provided"}</strong>
                    </div>
                    <div className="summary-item">
                      <small>Date & time</small>
                      <strong>{selectedAppointment.date} at {selectedAppointment.time}</strong>
                    </div>
                    <div className="summary-item">
                      <small>Service</small>
                      <strong>{selectedAppointment.serviceName}</strong>
                    </div>
                    <div className="summary-item">
                      <small>Mode</small>
                      <strong>{selectedAppointment.mode}</strong>
                    </div>
                    <div className="summary-item total">
                      <small>Total amount</small>
                      <strong>₦{selectedAppointment.totalAmount?.toLocaleString()}</strong>
                    </div>
                  </div>
                  {selectedAppointment.patientNotes && (
                    <div className="notes-section">
                      <small>Additional notes</small>
                      <p>{selectedAppointment.patientNotes}</p>
                    </div>
                  )}
                  {selectedAppointment.uploadedFiles && selectedAppointment.uploadedFiles.length > 0 && (
                    <div className="files-section">
                      <small>Uploaded files</small>
                      <div className="files-list">
                        {selectedAppointment.uploadedFiles.map((file: any, index: number) => (
                          <div key={index} className="file-item-display clickable" onClick={() => setViewingFile(file)} style={{ cursor: "pointer" }}>
                            <span className="file-icon">{file.type?.startsWith('image') ? '🖼️' : '📄'}</span>
                            <span className="file-name">{file.name}</span>
                            <span className="file-size">{(file.size / 1024).toFixed(1)} KB</span>
                            <span className="view-icon">👁️</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
                
                <div className="service-tracking">
                  <label>Service Progress</label>
                  <div className="tracking-timeline">
                    <div className={`timeline-step ${selectedAppointment.status === 'pending' ? 'current' : ''} ${selectedAppointment.status !== 'pending' && selectedAppointment.status !== 'cancelled' ? 'completed' : ''}`}>
                      <div className="step-icon">{selectedAppointment.status === 'pending' ? <span className="material-icons">schedule</span> : selectedAppointment.status !== 'pending' && selectedAppointment.status !== 'cancelled' ? <span className="material-icons">check_circle</span> : <span className="material-icons">schedule</span>}</div>
                      <div className="step-content">
                        <b>Pending Request</b>
                        <small>Awaiting nurse acceptance</small>
                      </div>
                    </div>
                    <div className={`timeline-step ${selectedAppointment.status === 'confirmed' ? 'current' : ''} ${selectedAppointment.status === 'in_progress' || selectedAppointment.status === 'completed' ? 'completed' : ''} ${selectedAppointment.status === 'pending' || selectedAppointment.status === 'cancelled' ? 'pending' : ''}`}>
                      <div className="step-icon">{selectedAppointment.status === 'confirmed' ? <span className="material-icons">schedule</span> : selectedAppointment.status === 'in_progress' || selectedAppointment.status === 'completed' ? <span className="material-icons">check_circle</span> : <span className="material-icons">schedule</span>}</div>
                      <div className="step-content">
                        <b>Confirmed</b>
                        <small>Appointment accepted by nurse</small>
                      </div>
                    </div>
                    <div className={`timeline-step ${selectedAppointment.status === 'in_progress' ? 'current' : ''} ${selectedAppointment.status === 'completed' ? 'completed' : ''} ${selectedAppointment.status === 'pending' || selectedAppointment.status === 'confirmed' || selectedAppointment.status === 'cancelled' ? 'pending' : ''}`}>
                      <div className="step-icon">{selectedAppointment.status === 'in_progress' ? <span className="material-icons">schedule</span> : selectedAppointment.status === 'completed' ? <span className="material-icons">check_circle</span> : <span className="material-icons">schedule</span>}</div>
                      <div className="step-content">
                        <b>In Progress</b>
                        <small>Nurse is providing care service</small>
                      </div>
                    </div>
                    <div className={`timeline-step ${selectedAppointment.status === 'completed' ? 'current completed' : ''} ${selectedAppointment.status !== 'completed' && selectedAppointment.status !== 'cancelled' ? 'pending' : ''}`}>
                      <div className="step-icon">{selectedAppointment.status === 'completed' ? <span className="material-icons">check_circle</span> : <span className="material-icons">schedule</span>}</div>
                      <div className="step-content">
                        <b>Service Completed</b>
                        <small>Care service finished successfully</small>
                      </div>
                    </div>
                  </div>
                  
                  <div className="status-actions">
                    <label>Update status</label>
                    {selectedAppointment.status === 'pending' && (
                      <div className="status-buttons">
                        <button 
                          className="status-btn accept-btn"
                          onClick={async () => {
                            console.log("Accepting appointment:", selectedAppointment.id);
                            try {
                              const res = await fetch(`/api/appointments/${selectedAppointment.id}`, {
                                method: "PATCH",
                                headers: { "Content-Type": "application/json" },
                                body: JSON.stringify({ status: "confirmed" })
                              });
                              console.log("Accept response status:", res.status);
                              if (res.ok) {
                                const data = await res.json();
                                console.log("Accept response data:", data);
                                setSelectedAppointment({ ...selectedAppointment, status: "confirmed" });
                                setAppointments(appointments.map((a: any) => a.id === selectedAppointment.id ? { ...a, status: "confirmed" } : a));
                              } else {
                                const errorData = await res.json();
                                console.error("Accept failed:", errorData);
                                alert("Failed to accept appointment: " + (errorData.error || "Unknown error"));
                              }
                            } catch (error) {
                              console.error("Failed to update status:", error);
                              alert("Failed to accept appointment: " + error);
                            }
                          }}
                        >
                          <span className="material-icons">check_circle</span> Confirm
                        </button>
                        <button 
                          className="status-btn cancel-btn"
                          onClick={async () => {
                            console.log("Rejecting appointment:", selectedAppointment.id);
                            try {
                              const res = await fetch(`/api/appointments/${selectedAppointment.id}`, {
                                method: "PATCH",
                                headers: { "Content-Type": "application/json" },
                                body: JSON.stringify({ status: "cancelled" })
                              });
                              console.log("Reject response status:", res.status);
                              if (res.ok) {
                                const data = await res.json();
                                console.log("Reject response data:", data);
                                setSelectedAppointment({ ...selectedAppointment, status: "cancelled" });
                                setAppointments(appointments.map((a: any) => a.id === selectedAppointment.id ? { ...a, status: "cancelled" } : a));
                              } else {
                                const errorData = await res.json();
                                console.error("Reject failed:", errorData);
                                alert("Failed to reject appointment: " + (errorData.error || "Unknown error"));
                              }
                            } catch (error) {
                              console.error("Failed to update status:", error);
                              alert("Failed to reject appointment: " + error);
                            }
                          }}
                        >
                          <span className="material-icons">cancel</span> Reject
                        </button>
                      </div>
                    )}
                    {selectedAppointment.status === 'confirmed' && (
                      <div className="status-buttons">
                        <button 
                          className="status-btn start-btn"
                          onClick={async () => {
                            console.log("Starting service:", selectedAppointment.id);
                            try {
                              const res = await fetch(`/api/appointments/${selectedAppointment.id}`, {
                                method: "PATCH",
                                headers: { "Content-Type": "application/json" },
                                body: JSON.stringify({ status: "in_progress" })
                              });
                              console.log("Start response status:", res.status);
                              if (res.ok) {
                                const data = await res.json();
                                console.log("Start response data:", data);
                                setSelectedAppointment({ ...selectedAppointment, status: "in_progress" });
                                setAppointments(appointments.map((a: any) => a.id === selectedAppointment.id ? { ...a, status: "in_progress" } : a));
                                setConsultationText(data.appointment.consultationReport || "");
                              } else {
                                const errorData = await res.json();
                                console.error("Start failed:", errorData);
                                alert("Failed to start service: " + (errorData.error || "Unknown error"));
                              }
                            } catch (error) {
                              console.error("Failed to update status:", error);
                              alert("Failed to start service: " + error);
                            }
                          }}
                        >
                          <span>▶</span> Start Service
                        </button>
                        <button 
                          className="status-btn cancel-btn"
                          onClick={async () => {
                            console.log("Cancelling appointment:", selectedAppointment.id);
                            try {
                              const res = await fetch(`/api/appointments/${selectedAppointment.id}`, {
                                method: "PATCH",
                                headers: { "Content-Type": "application/json" },
                                body: JSON.stringify({ status: "cancelled" })
                              });
                              console.log("Cancel response status:", res.status);
                              if (res.ok) {
                                const data = await res.json();
                                console.log("Cancel response data:", data);
                                setSelectedAppointment({ ...selectedAppointment, status: "cancelled" });
                                setAppointments(appointments.map((a: any) => a.id === selectedAppointment.id ? { ...a, status: "cancelled" } : a));
                              } else {
                                const errorData = await res.json();
                                console.error("Cancel failed:", errorData);
                                alert("Failed to cancel appointment: " + (errorData.error || "Unknown error"));
                              }
                            } catch (error) {
                              console.error("Failed to update status:", error);
                              alert("Failed to cancel appointment: " + error);
                            }
                          }}
                        >
                          <span className="material-icons">cancel</span> Cancel
                        </button>
                      </div>
                    )}
                    {selectedAppointment.status === 'in_progress' && (
                      <div className="status-actions in-progress">
                        <label>Consultation Report (required to finish)</label>
                        <textarea 
                          placeholder="Write your consultation report and findings here..."
                          value={consultationText}
                          onChange={(e) => setConsultationText(e.target.value)}
                          className="consultation-textarea"
                          style={{ width: "100%", padding: "16px", minHeight: "150px", marginBottom: "16px", fontFamily: "inherit", fontSize: "15px", border: "1px solid var(--line)", borderRadius: "8px", resize: "vertical" }}
                        />
                        <div className="status-buttons">
                          <button 
                            className="status-btn complete-btn"
                            disabled={!consultationText.trim()}
                            onClick={async () => {
                              if (!consultationText.trim()) {
                                alert("Please write a consultation report before finishing the service");
                                return;
                              }
                              console.log("Finishing service:", selectedAppointment.id);
                              try {
                                const res = await fetch(`/api/appointments/${selectedAppointment.id}`, {
                                  method: "PATCH",
                                  headers: { "Content-Type": "application/json" },
                                  body: JSON.stringify({ status: "completed", consultationReport: consultationText })
                                });
                                console.log("Finish response status:", res.status);
                                if (res.ok) {
                                  const data = await res.json();
                                  console.log("Finish response data:", data);
                                  setSelectedAppointment({ ...selectedAppointment, status: "completed", consultationReport: consultationText });
                                  setAppointments(appointments.map((a: any) => a.id === selectedAppointment.id ? { ...a, status: "completed", consultationReport: consultationText } : a));
                                  setConsultationText("");
                                } else {
                                  const errorData = await res.json();
                                  console.error("Finish failed:", errorData);
                                  alert("Failed to finish service: " + (errorData.error || "Unknown error"));
                                }
                              } catch (error) {
                                console.error("Failed to update status:", error);
                                alert("Failed to finish service: " + error);
                              }
                            }}
                          >
                            <span className="material-icons">check_circle</span> Finish Service
                          </button>
                        </div>
                      </div>
                    )}
                    {selectedAppointment.status === 'completed' && (
                      <div className="completion-summary">
                        <label>Consultation Report</label>
                        <div className="consultation-display">
                          <p>{selectedAppointment.consultationReport || "No consultation report provided"}</p>
                        </div>
                      </div>
                    )}
                    {selectedAppointment.status === 'cancelled' && (
                      <div className="cancelled-message">
                        <span className="cancelled-icon"><span className="material-icons">cancel</span></span>
                        <p>This appointment has been cancelled</p>
                      </div>
                    )}
                  </div>
                </div>
                
                <button className="primary wide" onClick={() => setSelectedAppointment(null)}>Close</button>
              </div>
            </div>
          </div>
        )}
        {showCalendar && (
          <div className="modal-backdrop" onClick={() => setShowCalendar(false)}>
            <div className="modal calendar-modal" onClick={(e) => e.stopPropagation()}>
              <div className="modal-head">
                <div><span className="kicker">CALENDAR VIEW</span><h2>Appointments Calendar</h2></div>
                <button onClick={() => setShowCalendar(false)}>×</button>
              </div>
              <div className="form-body">
                <div className="calendar-view">
                  {appointments.length === 0 ? (
                    <div className="empty-state">
                      <div className="empty-icon"><span className="material-icons">event_busy</span></div>
                      <h3>No appointments yet</h3>
                      <p>Appointments will appear here once patients book services.</p>
                    </div>
                  ) : (
                    <div className="calendar-grid">
                      {appointments.map((a: any) => (
                        <div key={a.id} className="calendar-item" onClick={() => { setSelectedAppointment(a); setShowCalendar(false); }} style={{ cursor: "pointer" }}>
                          <div className="calendar-date">
                            <span className="day">{new Date(a.date).toLocaleDateString('en-US', { weekday: 'short' })}</span>
                            <span className="date-num">{new Date(a.date).getDate()}</span>
                            <span className="time">{a.time}</span>
                          </div>
                          <div className="calendar-details">
                            <div className="service-info">
                              <b>{a.serviceName}</b>
                              <span className={`status-badge ${a.status.toLowerCase()}`}>{a.status}</span>
                            </div>
                            <div className="patient-info">
                              <span className="patient-icon"><span className="material-icons">person</span></span>
                              <span>{a.patientName || `Patient #${a.userId}`}</span>
                            </div>
                            <div className="mode-info">
                              <span className="mode-icon">{a.mode === 'Home visit' ? '🏠' : '💻'}</span>
                              <span>{a.mode}</span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                <button className="primary wide" onClick={() => setShowCalendar(false)}>Close</button>
              </div>
            </div>
          </div>
        )}
        {viewingFile && (
          <div className="modal-backdrop" onClick={() => setViewingFile(null)}>
            <div className="modal file-viewer-modal" onClick={(e) => e.stopPropagation()}>
              <div className="modal-head">
                <div><span className="kicker">FILE VIEWER</span><h2>{viewingFile.name}</h2></div>
                <button onClick={() => setViewingFile(null)}>×</button>
              </div>
              <div className="form-body">
                <div className="file-viewer-content">
                  {viewingFile.type?.startsWith('image') ? (
                    <div className="image-preview">
                      <div className="placeholder-image">
                        <span className="image-icon">🖼️</span>
                        <p>Image preview would display here</p>
                        <small>{viewingFile.name} ({(viewingFile.size / 1024).toFixed(1)} KB)</small>
                      </div>
                    </div>
                  ) : (
                    <div className="document-preview">
                      <div className="placeholder-document">
                        <span className="doc-icon">📄</span>
                        <p>Document preview would display here</p>
                        <small>{viewingFile.name} ({(viewingFile.size / 1024).toFixed(1)} KB)</small>
                      </div>
                    </div>
                  )}
                </div>
                <button className="primary wide" onClick={() => setViewingFile(null)}>Close</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
