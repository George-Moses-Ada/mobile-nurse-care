"use client";
import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "../auth-context";

type Service = { id: number; name: string; description: string; duration: string; price: number; icon: string; modes: string[] };
type Nurse = { id: number; name: string; rating: number; specialization: string; location: { lat: number; lng: number; address: string }; distance: number; profilePicture: string; verified: boolean; active: boolean; bio: string };

const days = [{ day: "MON", date: "17" }, { day: "TUE", date: "18" }, { day: "WED", date: "19" }, { day: "THU", date: "20" }, { day: "FRI", date: "21" }, { day: "SAT", date: "22" }];
const times = ["9:00 AM", "10:30 AM", "12:00 PM", "2:00 PM", "3:30 PM", "5:00 PM"];

function BookingPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user } = useAuth();
  const serviceId = searchParams.get("serviceId");
  const nurseId = searchParams.get("nurseId");
  
  const [services, setServices] = useState<Service[]>([]);
  const [nurses, setNurses] = useState<Nurse[]>([]);
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [selectedNurse, setSelectedNurse] = useState<Nurse | null>(null);
  const [mode, setMode] = useState("Home visit");
  const [selectedDay, setSelectedDay] = useState("17");
  const [selectedTime, setSelectedTime] = useState("10:30 AM");
  const [step, setStep] = useState(1);
  const [complete, setComplete] = useState(false);
  const [patientName, setPatientName] = useState("");
  const [patientPhone, setPatientPhone] = useState("");
  const [patientAddress, setPatientAddress] = useState("");
  const [patientNotes, setPatientNotes] = useState("");
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [error, setError] = useState("");
  const [location, setLocation] = useState<{ lat: number; lng: number; address: string } | null>(null);
  const [loadingLocation, setLoadingLocation] = useState(false);
  const [locationSearch, setLocationSearch] = useState("");
  const [locationSuggestions, setLocationSuggestions] = useState<string[]>([]);
  const [processingPayment, setProcessingPayment] = useState(false);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    // Load services
    const mockServices: Service[] = [
      { id: 1, name: "General Consultation", description: "Comprehensive health assessment and consultation", duration: "30 min", price: 10000, icon: "medical_services", modes: ["Home visit", "Online"] },
      { id: 2, name: "Wound Care", description: "Professional wound dressing and care", duration: "45 min", price: 15000, icon: "healing", modes: ["Home visit"] },
      { id: 3, name: "Postnatal Care", description: "Specialized care for new mothers and babies", duration: "60 min", price: 20000, icon: "child_care", modes: ["Home visit", "Online"] },
      { id: 4, name: "Elderly Care", description: "Comprehensive care for elderly patients", duration: "90 min", price: 25000, icon: "elderly", modes: ["Home visit"] },
      { id: 5, name: "Injection Services", description: "Vaccination and medication administration", duration: "15 min", price: 5000, icon: "vaccines", modes: ["Home visit"] },
      { id: 6, name: "Health Checkup", description: "Routine health monitoring and assessment", duration: "30 min", price: 8000, icon: "monitor_heart", modes: ["Home visit", "Online"] },
    ];
    setServices(mockServices);

    // Pre-select service if provided, but always start at step 1
    if (serviceId) {
      const foundService = mockServices.find(s => s.id === parseInt(serviceId || ""));
      if (foundService) {
        setSelectedService(foundService);
        setMode(foundService.modes[0]);
        const basePrice = foundService.price;
        const homeVisitFee = foundService.modes[0] === "Home visit" ? 3000 : 0;
        setTotal(basePrice + homeVisitFee);
      }
    } else {
      setSelectedService(mockServices[0]);
      const basePrice = mockServices[0].price;
      const homeVisitFee = mockServices[0].modes[0] === "Home visit" ? 3000 : 0;
      setTotal(basePrice + homeVisitFee);
    }
    // Always start at step 1 (service selection)
    setStep(1);

    // Load nurses
    const mockNurses: Nurse[] = [
      { id: 1, name: "Sarah Johnson", rating: 4.8, specialization: "General Nursing", location: { lat: 6.5244, lng: 3.3792, address: "Ilorin, Nigeria" }, distance: 1.5, profilePicture: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=400&h=400&fit=crop&crop=face", verified: true, active: true, bio: "Experienced nurse with 8 years in general nursing care." },
      { id: 2, name: "Michael Adeyemi", rating: 4.9, specialization: "Elderly Care", location: { lat: 6.5244, lng: 3.3792, address: "Ilorin, Nigeria" }, distance: 2.3, profilePicture: "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=400&h=400&fit=crop&crop=face", verified: true, active: true, bio: "Specialized in elderly care with 10 years of experience." },
      { id: 3, name: "Grace Okafor", rating: 4.7, specialization: "Wound Care", location: { lat: 6.5244, lng: 3.3792, address: "Ilorin, Nigeria" }, distance: 3.1, profilePicture: "https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=400&h=400&fit=crop&crop=face", verified: true, active: false, bio: "Certified wound care specialist with excellent patient outcomes." },
      { id: 4, name: "David Nnamdi", rating: 4.6, specialization: "Postnatal Care", location: { lat: 6.5244, lng: 3.3792, address: "Ilorin, Nigeria" }, distance: 5.2, profilePicture: "https://images.unsplash.com/photo-1537368910025-700350fe46c7?w=400&h=400&fit=crop&crop=face", verified: false, active: true, bio: "Dedicated postnatal care nurse supporting new mothers." },
      { id: 5, name: "Fatima Ibrahim", rating: 4.9, specialization: "General Nursing", location: { lat: 6.5244, lng: 3.3792, address: "Ilorin, Nigeria" }, distance: 8.4, profilePicture: "https://images.unsplash.com/photo-1628363016241-649e54d80227?w=400&h=400&fit=crop&crop=face", verified: true, active: true, bio: "Compassionate nurse with expertise in chronic disease management." },
      { id: 6, name: "Emeka Okonkwo", rating: 4.5, specialization: "Injection Services", location: { lat: 6.5244, lng: 3.3792, address: "Ilorin, Nigeria" }, distance: 12.1, profilePicture: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=400&h=400&fit=crop&crop=face", verified: true, active: false, bio: "Expert in vaccination and injection services." },
      { id: 7, name: "Amina Bello", rating: 4.8, specialization: "Elderly Care", location: { lat: 6.5244, lng: 3.3792, address: "Ilorin, Nigeria" }, distance: 15.3, profilePicture: "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=400&h=400&fit=crop&crop=face", verified: true, active: true, bio: "Geriatric nursing specialist focused on quality elderly care." },
      { id: 8, name: "Chinedu Okafor", rating: 4.7, specialization: "General Nursing", location: { lat: 6.5244, lng: 3.3792, address: "Ilorin, Nigeria" }, distance: 18.7, profilePicture: "https://images.unsplash.com/photo-1537368910025-700350fe46c7?w=400&h=400&fit=crop&crop=face", verified: false, active: true, bio: "Skilled general nurse with excellent patient communication skills." },
    ];
    setNurses(mockNurses);

    // Pre-select nurse if provided
    if (nurseId) {
      const foundNurse = mockNurses.find(n => n.id === parseInt(nurseId || ""));
      setSelectedNurse(foundNurse || null);
    }
  }, [serviceId, nurseId]);

  useEffect(() => {
    if (!user) {
      router.push("/login");
    }
  }, [user, router]);

  const getCurrentLocation = () => {
    if (typeof window === 'undefined') return;
    setLoadingLocation(true);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;
          try {
            const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`);
            const data = await response.json();
            setLocation({ lat: latitude, lng: longitude, address: data.display_name || "Your location" });
            setLocationSearch(data.display_name || "");
          } catch (error) {
            setLocation({ lat: latitude, lng: longitude, address: "Your location" });
          }
          setLoadingLocation(false);
        },
        (error) => {
          console.error("Error getting location:", error);
          setLoadingLocation(false);
          // Use approximate coordinates for Ilorin
          setLocation({ lat: 6.5244, lng: 3.3792, address: "Ilorin, Nigeria" });
        }
      );
    } else {
      setLoadingLocation(false);
      setLocation({ lat: 6.5244, lng: 3.3792, address: "Ilorin, Nigeria" });
    }
  };

  const handleLocationSearch = (value: string) => {
    setLocationSearch(value);
    if (value.length > 2) {
      fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(value)}&countrycodes=NG&limit=5`)
        .then(res => res.json())
        .then(data => {
          const suggestions = data.map((item: any) => item.display_name);
          setLocationSuggestions(suggestions);
        })
        .catch(() => setLocationSuggestions([]));
    } else {
      setLocationSuggestions([]);
    }
  };

  const selectLocation = (address: string) => {
    setLocationSearch(address);
    setLocationSuggestions([]);
    fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(address)}&limit=1`)
      .then(res => res.json())
      .then(data => {
        if (data && data.length > 0) {
          const lat = parseFloat(data[0].lat);
          const lng = parseFloat(data[0].lon);
          setLocation({ lat, lng, address });
        }
      });
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    setUploadedFiles([...uploadedFiles, ...files]);
  };

  const removeFile = (index: number) => {
    setUploadedFiles(uploadedFiles.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!selectedService) {
      setError("Please select a service");
      return;
    }

    if (!selectedNurse) {
      setError("Please select a nurse");
      return;
    }

    if (!location) {
      setError("Please provide your location");
      return;
    }

    // Move to payment step
    setStep(7);
  };

  const handlePayment = async () => {
    setProcessingPayment(true);
    setError("");

    try {
      // Create appointment
      const appointmentData = {
        userId: user?.id,
        serviceName: selectedService?.name,
        serviceId: selectedService?.id,
        nurseId: selectedNurse?.id,
        nurseName: selectedNurse?.name,
        mode,
        date: selectedDay,
        time: selectedTime,
        location: location?.address,
        patientName,
        patientPhone,
        patientAddress,
        patientNotes,
        total,
        status: "confirmed"
      };

      const res = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(appointmentData)
      });

      if (res.ok) {
        setComplete(true);
      } else {
        const data = await res.json();
        setError("Failed to create appointment: " + (data.error || "Unknown error"));
      }
    } catch (error) {
      setError("Payment failed: " + error);
    } finally {
      setProcessingPayment(false);
    }
  };

  if (!user) {
    return null;
  }

  if (complete) {
    return (
      <div style={{ maxWidth: "600px", margin: "100px auto", padding: "40px", textAlign: "center" }}>
        <div style={{ fontSize: "64px", marginBottom: "24px" }}>✅</div>
        <h2 style={{ fontSize: "28px", margin: "0 0 16px 0", color: "var(--ink)" }}>Booking Confirmed!</h2>
        <p style={{ fontSize: "16px", color: "var(--muted)", marginBottom: "32px" }}>
          Your appointment with {selectedNurse?.name} for {selectedService?.name} has been scheduled for the selected date and time.
        </p>
        <button
          onClick={() => router.push("/")}
          style={{
            padding: "16px 32px",
            background: "var(--green)",
            color: "#fff",
            border: "none",
            borderRadius: "12px",
            fontSize: "16px",
            fontWeight: "700",
            cursor: "pointer"
          }}
        >
          Return Home
        </button>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: "900px", margin: "0 auto", padding: "20px" }}>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", gap: "16px", marginBottom: "32px", paddingBottom: "16px", borderBottom: "1px solid var(--line)" }}>
        <button 
          onClick={() => router.back()}
          style={{ 
            background: "none", 
            border: "none", 
            cursor: "pointer", 
            padding: "8px",
            borderRadius: "8px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center"
          }}
        >
          <span className="material-icons" style={{ fontSize: "24px", color: "var(--ink)" }}>arrow_back</span>
        </button>
        <h1 style={{ fontSize: "28px", margin: 0, color: "var(--ink)" }}>Book Appointment</h1>
      </div>

      {error && (
        <div style={{ 
          background: "#fee2e2", 
          color: "#dc2626", 
          padding: "12px", 
          borderRadius: "8px", 
          marginBottom: "16px",
          fontSize: "14px"
        }}>
          {error}
        </div>
      )}

      {/* Step 1: Select Service (only if not pre-selected) */}
      {step === 1 && !serviceId && (
        <div style={{ background: "#fff", borderRadius: "16px", padding: "24px", boxShadow: "0 2px 8px rgba(0,0,0,0.08)" }}>
          <h2 style={{ fontSize: "24px", margin: "0 0 24px 0", color: "var(--ink)" }}>Select Service</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))", gap: "16px" }}>
            {services.map((service) => (
              <div
                key={service.id}
                onClick={() => setSelectedService(service)}
                style={{
                  padding: "20px",
                  borderRadius: "12px",
                  border: selectedService?.id === service.id ? "2px solid var(--green)" : "1px solid var(--line)",
                  background: selectedService?.id === service.id ? "var(--mint)" : "#fff",
                  cursor: "pointer",
                  transition: "all 0.2s ease"
                }}
              >
                <span className="material-icons" style={{ fontSize: "32px", color: "var(--green)", marginBottom: "12px" }}>{service.icon}</span>
                <h3 style={{ fontSize: "18px", margin: "0 0 8px 0", color: "var(--ink)" }}>{service.name}</h3>
                <p style={{ fontSize: "14px", color: "var(--muted)", margin: "0 0 8px 0" }}>{service.description}</p>
                <div style={{ fontSize: "16px", fontWeight: "700", color: "var(--green)" }}>
                  ₦{service.price.toLocaleString()}
                </div>
              </div>
            ))}
          </div>
          <button
            onClick={() => setStep(2)}
            disabled={!selectedService}
            style={{
              width: "100%",
              padding: "16px",
              background: selectedService ? "var(--green)" : "var(--line)",
              color: selectedService ? "#fff" : "var(--muted)",
              border: "none",
              borderRadius: "12px",
              fontSize: "16px",
              fontWeight: "700",
              cursor: selectedService ? "pointer" : "not-allowed"
            }}
          >
            Continue
          </button>
        </div>
      )}

      {/* Step 2: Select Mode */}
      {step === 2 && (
        <div style={{ background: "#fff", borderRadius: "16px", padding: "24px", boxShadow: "0 2px 8px rgba(0,0,0,0.08)" }}>
          <h2 style={{ fontSize: "24px", margin: "0 0 24px 0", color: "var(--ink)" }}>Select Consultation Mode</h2>
          <div style={{ display: "flex", gap: "16px", marginBottom: "24px" }}>
            {selectedService?.modes.map((m) => (
              <button
                key={m}
                onClick={() => {
                  setMode(m);
                  const basePrice = selectedService?.price || 0;
                  const homeVisitFee = m === "Home visit" ? 3000 : 0;
                  setTotal(basePrice + homeVisitFee);
                }}
                style={{
                  flex: 1,
                  padding: "20px",
                  borderRadius: "12px",
                  border: mode === m ? "2px solid var(--green)" : "1px solid var(--line)",
                  background: mode === m ? "var(--mint)" : "#fff",
                  fontSize: "16px",
                  fontWeight: "600",
                  cursor: "pointer",
                  transition: "all 0.2s ease"
                }}
              >
                {m}
              </button>
            ))}
          </div>
          <div style={{ display: "flex", gap: "16px" }}>
            <button
              onClick={() => setStep(1)}
              style={{
                flex: 1,
                padding: "16px",
                background: "transparent",
                color: "var(--ink)",
                border: "1px solid var(--line)",
                borderRadius: "12px",
                fontSize: "16px",
                fontWeight: "600",
                cursor: "pointer"
              }}
            >
              Back
            </button>
            <button
              onClick={() => setStep(3)}
              style={{
                flex: 1,
                padding: "16px",
                background: "var(--green)",
                color: "#fff",
                border: "none",
                borderRadius: "12px",
                fontSize: "16px",
                fontWeight: "700",
                cursor: "pointer"
              }}
            >
              Continue
            </button>
          </div>
        </div>
      )}

      {/* Step 3: Select Location */}
      {step === 3 && (
        <div style={{ background: "#fff", borderRadius: "16px", padding: "24px", boxShadow: "0 2px 8px rgba(0,0,0,0.08)" }}>
          <h2 style={{ fontSize: "24px", margin: "0 0 24px 0", color: "var(--ink)" }}>Your Location</h2>
          
          <button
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
            <span className="material-icons" style={{ fontSize: "20px" }}>location_on</span>
            {loadingLocation ? "Getting your location..." : "Use my current location"}
          </button>

          <div style={{ marginBottom: "16px" }}>
            <label style={{ display: "block", fontSize: "14px", fontWeight: "600", marginBottom: "8px", color: "var(--ink)" }}>
              Or enter your address
            </label>
            <input
              type="text"
              value={locationSearch}
              onChange={(e) => handleLocationSearch(e.target.value)}
              placeholder="Enter your address"
              style={{
                width: "100%",
                padding: "12px",
                borderRadius: "8px",
                border: "1px solid var(--line)",
                fontSize: "15px"
              }}
            />
            {locationSuggestions.length > 0 && (
              <div style={{ 
                position: "absolute", 
                background: "#fff", 
                border: "1px solid var(--line)", 
                borderRadius: "8px", 
                marginTop: "4px",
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
                      padding: "12px", 
                      cursor: "pointer",
                      borderBottom: "1px solid var(--line)"
                    }}
                  >
                    {suggestion}
                  </div>
                ))}
              </div>
            )}
          </div>

          {location && (
            <div style={{ 
              background: "var(--mint)", 
              padding: "12px", 
              borderRadius: "8px", 
              marginBottom: "16px",
              fontSize: "14px",
              color: "var(--ink)"
            }}>
              <strong>Selected:</strong> {location.address}
            </div>
          )}

          <div style={{ display: "flex", gap: "16px" }}>
            <button
              onClick={() => setStep(2)}
              style={{
                flex: 1,
                padding: "16px",
                background: "transparent",
                color: "var(--ink)",
                border: "1px solid var(--line)",
                borderRadius: "12px",
                fontSize: "16px",
                fontWeight: "600",
                cursor: "pointer"
              }}
            >
              Back
            </button>
            <button
              onClick={() => setStep(4)}
              disabled={!location}
              style={{
                flex: 1,
                padding: "16px",
                background: location ? "var(--green)" : "var(--line)",
                color: location ? "#fff" : "var(--muted)",
                border: "none",
                borderRadius: "12px",
                fontSize: "16px",
                fontWeight: "700",
                cursor: location ? "pointer" : "not-allowed"
              }}
            >
              Continue
            </button>
          </div>
        </div>
      )}

      {/* Step 4: Select Date & Time */}
      {step === 4 && (
        <div style={{ background: "#fff", borderRadius: "16px", padding: "24px", boxShadow: "0 2px 8px rgba(0,0,0,0.08)" }}>
          <h2 style={{ fontSize: "24px", margin: "0 0 24px 0", color: "var(--ink)" }}>Select Date & Time</h2>
          
          <div style={{ marginBottom: "24px" }}>
            <h3 style={{ fontSize: "18px", margin: "0 0 12px 0", color: "var(--ink)" }}>Select Date</h3>
            <div style={{ display: "flex", gap: "12px", overflowX: "auto", paddingBottom: "8px" }}>
              {days.map((day) => (
                <button
                  key={day.date}
                  onClick={() => setSelectedDay(day.date)}
                  style={{
                    minWidth: "60px",
                    padding: "12px",
                    borderRadius: "12px",
                    border: selectedDay === day.date ? "2px solid var(--green)" : "1px solid var(--line)",
                    background: selectedDay === day.date ? "var(--mint)" : "#fff",
                    textAlign: "center",
                    cursor: "pointer",
                    transition: "all 0.2s ease"
                  }}
                >
                  <div style={{ fontSize: "12px", fontWeight: "600", color: "var(--muted)", marginBottom: "4px" }}>{day.day}</div>
                  <div style={{ fontSize: "18px", fontWeight: "700", color: "var(--ink)" }}>{day.date}</div>
                </button>
              ))}
            </div>
          </div>

          <div style={{ marginBottom: "24px" }}>
            <h3 style={{ fontSize: "18px", margin: "0 0 12px 0", color: "var(--ink)" }}>Select Time</h3>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(120px, 1fr))", gap: "12px" }}>
              {times.map((time) => (
                <button
                  key={time}
                  onClick={() => setSelectedTime(time)}
                  style={{
                    padding: "12px",
                    borderRadius: "8px",
                    border: selectedTime === time ? "2px solid var(--green)" : "1px solid var(--line)",
                    background: selectedTime === time ? "var(--mint)" : "#fff",
                    fontSize: "14px",
                    fontWeight: "600",
                    cursor: "pointer",
                    transition: "all 0.2s ease"
                  }}
                >
                  {time}
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: "flex", gap: "16px" }}>
            <button
              onClick={() => setStep(3)}
              style={{
                flex: 1,
                padding: "16px",
                background: "transparent",
                color: "var(--ink)",
                border: "1px solid var(--line)",
                borderRadius: "12px",
                fontSize: "16px",
                fontWeight: "600",
                cursor: "pointer"
              }}
            >
              Back
            </button>
            <button
              onClick={() => setStep(5)}
              style={{
                flex: 1,
                padding: "16px",
                background: "var(--green)",
                color: "#fff",
                border: "none",
                borderRadius: "12px",
                fontSize: "16px",
                fontWeight: "700",
                cursor: "pointer"
              }}
            >
              Continue
            </button>
          </div>
        </div>
      )}

      {/* Step 5: Select Nurse (only if not pre-selected) */}
      {step === 5 && !nurseId && (
        <div style={{ background: "#fff", borderRadius: "16px", padding: "24px", boxShadow: "0 2px 8px rgba(0,0,0,0.08)" }}>
          <h2 style={{ fontSize: "24px", margin: "0 0 24px 0", color: "var(--ink)" }}>Select a Nurse</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: "16px" }}>
            {nurses.map((nurse) => (
              <div
                key={nurse.id}
                style={{
                  padding: "16px",
                  borderRadius: "12px",
                  border: selectedNurse?.id === nurse.id ? "2px solid var(--green)" : "1px solid var(--line)",
                  background: selectedNurse?.id === nurse.id ? "var(--mint)" : "#fff",
                  transition: "all 0.2s ease"
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "12px" }}>
                  <img 
                    src={nurse.profilePicture} 
                    alt={nurse.name}
                    style={{ width: "50px", height: "50px", borderRadius: "50%", objectFit: "cover" }}
                  />
                  <div>
                    <div style={{ fontSize: "16px", fontWeight: "600", color: "var(--ink)" }}>{nurse.name}</div>
                    <div style={{ fontSize: "13px", color: "var(--muted)" }}>{nurse.specialization}</div>
                  </div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "4px", fontSize: "14px", marginBottom: "12px" }}>
                  <span className="material-icons" style={{ fontSize: "16px", color: "#f59e0b" }}>star</span>
                  <span>{nurse.rating}</span>
                  <span style={{ margin: "0 4px" }}>•</span>
                  <span>{nurse.distance}km away</span>
                </div>
                <div style={{ display: "flex", gap: "8px" }}>
                  <button
                    onClick={() => router.push(`/nurse/${nurse.id}`)}
                    style={{
                      flex: 1,
                      padding: "10px",
                      background: "transparent",
                      color: "var(--green)",
                      border: "1px solid var(--green)",
                      borderRadius: "8px",
                      fontSize: "13px",
                      fontWeight: "600",
                      cursor: "pointer"
                    }}
                  >
                    View Profile
                  </button>
                  <button
                    onClick={() => setSelectedNurse(nurse)}
                    style={{
                      flex: 1,
                      padding: "10px",
                      background: selectedNurse?.id === nurse.id ? "var(--green)" : "transparent",
                      color: selectedNurse?.id === nurse.id ? "#ffffff" : "var(--green)",
                      border: selectedNurse?.id === nurse.id ? "none" : "1px solid var(--green)",
                      borderRadius: "8px",
                      fontSize: "13px",
                      fontWeight: "600",
                      cursor: "pointer"
                    }}
                  >
                    {selectedNurse?.id === nurse.id ? "Selected" : "Select"}
                  </button>
                </div>
              </div>
            ))}
          </div>
          <div style={{ display: "flex", gap: "16px", marginTop: "24px" }}>
            <button
              onClick={() => setStep(4)}
              style={{
                flex: 1,
                padding: "16px",
                background: "transparent",
                color: "var(--ink)",
                border: "1px solid var(--line)",
                borderRadius: "12px",
                fontSize: "16px",
                fontWeight: "600",
                cursor: "pointer"
              }}
            >
              Back
            </button>
            <button
              onClick={() => setStep(6)}
              disabled={!selectedNurse}
              style={{
                flex: 1,
                padding: "16px",
                background: selectedNurse ? "var(--green)" : "var(--line)",
                color: selectedNurse ? "#fff" : "var(--muted)",
                border: "none",
                borderRadius: "12px",
                fontSize: "16px",
                fontWeight: "700",
                cursor: selectedNurse ? "pointer" : "not-allowed"
              }}
            >
              Continue
            </button>
          </div>
        </div>
      )}

      {/* Step 6: Patient Information */}
      {step === 6 && (
        <div style={{ background: "#fff", borderRadius: "16px", padding: "24px", boxShadow: "0 2px 8px rgba(0,0,0,0.08)" }}>
          <h2 style={{ fontSize: "24px", margin: "0 0 24px 0", color: "var(--ink)" }}>Patient Information</h2>
          
          {selectedNurse && (
            <div style={{ 
              background: "var(--mint)", 
              padding: "16px", 
              borderRadius: "12px", 
              marginBottom: "24px",
              display: "flex",
              alignItems: "center",
              gap: "12px"
            }}>
              <img 
                src={selectedNurse.profilePicture} 
                alt={selectedNurse.name}
                style={{ width: "50px", height: "50px", borderRadius: "50%", objectFit: "cover" }}
              />
              <div>
                <div style={{ fontSize: "16px", fontWeight: "600", color: "var(--ink)" }}>{selectedNurse.name}</div>
                <div style={{ fontSize: "14px", color: "var(--muted)" }}>{selectedNurse.specialization}</div>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: "16px" }}>
              <label style={{ display: "block", fontSize: "14px", fontWeight: "600", marginBottom: "8px", color: "var(--ink)" }}>
                Full Name
              </label>
              <input
                type="text"
                value={patientName}
                onChange={(e) => setPatientName(e.target.value)}
                required
                placeholder="Enter your full name"
                style={{
                  width: "100%",
                  padding: "12px",
                  borderRadius: "8px",
                  border: "1px solid var(--line)",
                  fontSize: "15px"
                }}
              />
            </div>

            <div style={{ marginBottom: "16px" }}>
              <label style={{ display: "block", fontSize: "14px", fontWeight: "600", marginBottom: "8px", color: "var(--ink)" }}>
                Phone Number
              </label>
              <input
                type="tel"
                value={patientPhone}
                onChange={(e) => setPatientPhone(e.target.value)}
                required
                placeholder="Enter your phone number"
                style={{
                  width: "100%",
                  padding: "12px",
                  borderRadius: "8px",
                  border: "1px solid var(--line)",
                  fontSize: "15px"
                }}
              />
            </div>

            <div style={{ marginBottom: "16px" }}>
              <label style={{ display: "block", fontSize: "14px", fontWeight: "600", marginBottom: "8px", color: "var(--ink)" }}>
                Address
              </label>
              <input
                type="text"
                value={patientAddress}
                onChange={(e) => setPatientAddress(e.target.value)}
                required
                placeholder="Enter your address"
                style={{
                  width: "100%",
                  padding: "12px",
                  borderRadius: "8px",
                  border: "1px solid var(--line)",
                  fontSize: "15px"
                }}
              />
            </div>

            <div style={{ marginBottom: "24px" }}>
              <label style={{ display: "block", fontSize: "14px", fontWeight: "600", marginBottom: "8px", color: "var(--ink)" }}>
                Additional Notes (Optional)
              </label>
              <textarea
                value={patientNotes}
                onChange={(e) => setPatientNotes(e.target.value)}
                placeholder="Any additional information for the nurse"
                rows={4}
                style={{
                  width: "100%",
                  padding: "12px",
                  borderRadius: "8px",
                  border: "1px solid var(--line)",
                  fontSize: "15px",
                  resize: "vertical"
                }}
              />
            </div>

            <div style={{ marginBottom: "24px" }}>
              <label style={{ display: "block", fontSize: "14px", fontWeight: "600", marginBottom: "8px", color: "var(--ink)" }}>
                Upload Documents, Images, or Videos (Optional)
              </label>
              <input
                type="file"
                multiple
                accept="image/*,video/*,.pdf,.doc,.docx"
                onChange={handleFileUpload}
                style={{
                  width: "100%",
                  padding: "12px",
                  borderRadius: "8px",
                  border: "1px solid var(--line)",
                  fontSize: "15px"
                }}
              />
              {uploadedFiles.length > 0 && (
                <div style={{ marginTop: "12px" }}>
                  {uploadedFiles.map((file, index) => (
                    <div
                      key={index}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "12px",
                        padding: "8px",
                        background: "var(--cream)",
                        borderRadius: "8px",
                        marginBottom: "8px"
                      }}
                    >
                      <span className="material-icons" style={{ fontSize: "20px" }}>attach_file</span>
                      <span style={{ flex: 1, fontSize: "14px" }}>{file.name}</span>
                      <span style={{ fontSize: "12px", color: "var(--muted)" }}>{(file.size / 1024).toFixed(1)} KB</span>
                      <button
                        type="button"
                        onClick={() => removeFile(index)}
                        style={{
                          background: "none",
                          border: "none",
                          cursor: "pointer",
                          padding: "4px"
                        }}
                      >
                        <span className="material-icons" style={{ fontSize: "18px", color: "#dc2626" }}>cancel</span>
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div style={{ 
              background: "var(--cream)", 
              padding: "16px", 
              borderRadius: "8px", 
              marginBottom: "24px",
              fontSize: "14px",
              color: "var(--muted)"
            }}>
              <strong>Booking Summary:</strong><br />
              Service: {selectedService?.name} ({selectedService?.duration})<br />
              Mode: {mode}<br />
              Location: {location?.address}<br />
              Date: {selectedDay}<br />
              Time: {selectedTime}<br />
              Nurse: {selectedNurse?.name}<br />
              Fee: ₦{selectedService?.price.toLocaleString()}
            </div>

            <div style={{ display: "flex", gap: "16px" }}>
              <button
                type="button"
                onClick={() => setStep(nurseId ? 4 : 5)}
                style={{
                  flex: 1,
                  padding: "16px",
                  background: "transparent",
                  color: "var(--ink)",
                  border: "1px solid var(--line)",
                  borderRadius: "12px",
                  fontSize: "16px",
                  fontWeight: "600",
                  cursor: "pointer"
                }}
              >
                Back
              </button>
              <button
                type="submit"
                style={{
                  flex: 1,
                  padding: "16px",
                  background: "var(--green)",
                  color: "#fff",
                  border: "none",
                  borderRadius: "12px",
                  fontSize: "16px",
                  fontWeight: "700",
                  cursor: "pointer"
                }}
              >
                Continue to Payment
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Step 7: Payment */}
      {step === 7 && (
        <div style={{ background: "#fff", borderRadius: "16px", padding: "24px", boxShadow: "0 2px 8px rgba(0,0,0,0.08)" }}>
          <h2 style={{ fontSize: "24px", margin: "0 0 24px 0", color: "var(--ink)" }}>Payment</h2>
          
          <div style={{ 
            background: "var(--cream)", 
            padding: "24px", 
            borderRadius: "12px", 
            marginBottom: "24px"
          }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
              <span style={{ fontSize: "16px", color: "var(--ink)" }}>Service price</span>
              <span style={{ fontSize: "16px", fontWeight: "600", color: "var(--ink)" }}>₦{selectedService?.price.toLocaleString()}</span>
            </div>
            {mode === "Home visit" && (
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
                <span style={{ fontSize: "16px", color: "var(--ink)" }}>Home visit fee</span>
                <span style={{ fontSize: "16px", fontWeight: "600", color: "var(--ink)" }}>₦3,000</span>
              </div>
            )}
            <div style={{ 
              display: "flex", 
              justifyContent: "space-between", 
              alignItems: "center", 
              paddingTop: "16px", 
              borderTop: "1px solid var(--line)" 
            }}>
              <span style={{ fontSize: "18px", fontWeight: "700", color: "var(--ink)" }}>Total amount</span>
              <span style={{ fontSize: "24px", fontWeight: "700", color: "var(--green)" }}>₦{total.toLocaleString()}</span>
            </div>
          </div>

          <div style={{ marginBottom: "24px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "12px", padding: "16px", border: "1px solid var(--line)", borderRadius: "8px" }}>
              <span className="material-icons" style={{ fontSize: "24px", color: "var(--green)" }}>credit_card</span>
              <div>
                <div style={{ fontSize: "16px", fontWeight: "600", color: "var(--ink)" }}>Paystack Secure Payment</div>
                <div style={{ fontSize: "14px", color: "var(--muted)" }}>Pay securely with your card or bank account</div>
              </div>
            </div>
          </div>

          <div style={{ display: "flex", gap: "16px" }}>
            <button
              onClick={() => setStep(6)}
              style={{
                flex: 1,
                padding: "16px",
                background: "transparent",
                color: "var(--ink)",
                border: "1px solid var(--line)",
                borderRadius: "12px",
                fontSize: "16px",
                fontWeight: "600",
                cursor: "pointer"
              }}
            >
              Back
            </button>
            <button
              onClick={handlePayment}
              disabled={processingPayment}
              style={{
                flex: 1,
                padding: "16px",
                background: processingPayment ? "var(--line)" : "var(--green)",
                color: processingPayment ? "var(--muted)" : "#fff",
                border: "none",
                borderRadius: "12px",
                fontSize: "16px",
                fontWeight: "700",
                cursor: processingPayment ? "not-allowed" : "pointer"
              }}
            >
              {processingPayment ? "Processing..." : `Pay ₦${total.toLocaleString()}`}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function BookingPage() {
  return (
    <Suspense fallback={<div style={{ padding: "40px", textAlign: "center" }}>Loading...</div>}>
      <BookingPageContent />
    </Suspense>
  );
}
