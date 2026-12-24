"use client";
import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { useAuth } from "../../auth-context";

type Nurse = {
  id: number;
  name: string;
  rating: number;
  specialization: string;
  location: { lat: number; lng: number; address: string };
  distance: number;
  profilePicture: string;
  verified: boolean;
  active: boolean;
  bio: string;
  experience: number;
  languages: string[];
  specialties: string[];
  consultationFee: number;
  availability: string;
  bookingTypes: { name: string; duration: string; type: string }[];
};

export default function NurseProfilePage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const [nurse, setNurse] = useState<Nurse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Mock nurse data - in production this would come from an API
    const mockNurses: Nurse[] = [
      { 
        id: 1, 
        name: "Sarah Johnson", 
        rating: 4.8, 
        specialization: "General Nursing", 
        location: { lat: 6.5244, lng: 3.3792, address: "Ilorin, Nigeria" }, 
        distance: 1.5, 
        profilePicture: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=400&h=400&fit=crop&crop=face", 
        verified: true, 
        active: true, 
        bio: "Experienced nurse with 8 years in general nursing care. Committed to providing compassionate and professional healthcare services to patients of all ages. Specializes in chronic disease management and preventive care.",
        experience: 8,
        languages: ["English", "Yoruba"],
        specialties: ["General Nursing", "Chronic Disease Management", "Preventive Care"],
        consultationFee: 10000,
        availability: "Available Monday - Friday",
        bookingTypes: [
          { name: "General Consultation", duration: "30 min", type: "Video Call, Audio Call, Text" },
          { name: "Home Visit", duration: "45 min", type: "In-person" },
          { name: "Follow-up", duration: "20 min", type: "Video Call, Audio Call" }
        ]
      },
      { 
        id: 2, 
        name: "Michael Adeyemi", 
        rating: 4.9, 
        specialization: "Elderly Care", 
        location: { lat: 6.5244, lng: 3.3792, address: "Ilorin, Nigeria" }, 
        distance: 2.3, 
        profilePicture: "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=400&h=400&fit=crop&crop=face", 
        verified: true, 
        active: true, 
        bio: "Specialized in elderly care with 10 years of experience. Dedicated to improving the quality of life for elderly patients through personalized care plans and compassionate support.",
        experience: 10,
        languages: ["English", "Yoruba", "Hausa"],
        specialties: ["Elderly Care", "Dementia Care", "Mobility Assistance"],
        consultationFee: 12000,
        availability: "Available Monday - Saturday",
        bookingTypes: [
          { name: "General Consultation", duration: "30 min", type: "Video Call, Audio Call, Text" },
          { name: "Home Visit", duration: "60 min", type: "In-person" },
          { name: "Elderly Care Assessment", duration: "45 min", type: "In-person" }
        ]
      },
      { 
        id: 3, 
        name: "Grace Okafor", 
        rating: 4.7, 
        specialization: "Wound Care", 
        location: { lat: 6.5244, lng: 3.3792, address: "Ilorin, Nigeria" }, 
        distance: 3.1, 
        profilePicture: "https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=400&h=400&fit=crop&crop=face", 
        verified: true, 
        active: false, 
        bio: "Certified wound care specialist with excellent patient outcomes. Expert in treating various types of wounds including surgical wounds, pressure ulcers, and diabetic ulcers.",
        experience: 7,
        languages: ["English", "Igbo"],
        specialties: ["Wound Care", "Diabetic Wound Management", "Post-surgical Care"],
        consultationFee: 15000,
        availability: "Available Tuesday - Thursday",
        bookingTypes: [
          { name: "Wound Assessment", duration: "30 min", type: "In-person" },
          { name: "Dressing Change", duration: "20 min", type: "In-person" },
          { name: "Follow-up Consultation", duration: "15 min", type: "Video Call" }
        ]
      },
      { 
        id: 4, 
        name: "David Nnamdi", 
        rating: 4.6, 
        specialization: "Postnatal Care", 
        location: { lat: 6.5244, lng: 3.3792, address: "Ilorin, Nigeria" }, 
        distance: 5.2, 
        profilePicture: "https://images.unsplash.com/photo-1537368910025-700350fe46c7?w=400&h=400&fit=crop&crop=face", 
        verified: false, 
        active: true, 
        bio: "Dedicated postnatal care nurse supporting new mothers and their babies. Provides comprehensive care including breastfeeding support, newborn care education, and maternal health monitoring.",
        experience: 5,
        languages: ["English", "Igbo"],
        specialties: ["Postnatal Care", "Breastfeeding Support", "Newborn Care"],
        consultationFee: 11000,
        availability: "Available Wednesday - Sunday",
        bookingTypes: [
          { name: "Postnatal Consultation", duration: "45 min", type: "In-person" },
          { name: "Breastfeeding Support", duration: "30 min", type: "Video Call" },
          { name: "Newborn Checkup", duration: "30 min", type: "In-person" }
        ]
      },
      { 
        id: 5, 
        name: "Fatima Ibrahim", 
        rating: 4.9, 
        specialization: "General Nursing", 
        location: { lat: 6.5244, lng: 3.3792, address: "Ilorin, Nigeria" }, 
        distance: 8.4, 
        profilePicture: "https://images.unsplash.com/photo-1628363016241-649e54d80227?w=400&h=400&fit=crop&crop=face", 
        verified: true, 
        active: true, 
        bio: "Compassionate nurse with expertise in chronic disease management. Focused on holistic patient care and building long-term relationships with patients for better health outcomes.",
        experience: 9,
        languages: ["English", "Hausa", "Yoruba"],
        specialties: ["General Nursing", "Chronic Disease Management", "Health Education"],
        consultationFee: 10000,
        availability: "Available Monday - Friday",
        bookingTypes: [
          { name: "General Consultation", duration: "30 min", type: "Video Call, Audio Call, Text" },
          { name: "Home Visit", duration: "45 min", type: "In-person" },
          { name: "Health Checkup", duration: "40 min", type: "In-person" }
        ]
      },
      { 
        id: 6, 
        name: "Emeka Okonkwo", 
        rating: 4.5, 
        specialization: "Injection Services", 
        location: { lat: 6.5244, lng: 3.3792, address: "Ilorin, Nigeria" }, 
        distance: 12.1, 
        profilePicture: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=400&h=400&fit=crop&crop=face", 
        verified: true, 
        active: false, 
        bio: "Expert in vaccination and injection services. Trained in proper injection techniques and patient safety protocols. Ensures comfortable and safe administration of medications and vaccines.",
        experience: 6,
        languages: ["English", "Igbo"],
        specialties: ["Injection Services", "Vaccination", "Medication Administration"],
        consultationFee: 8000,
        availability: "Available Monday - Wednesday",
        bookingTypes: [
          { name: "Vaccination", duration: "15 min", type: "In-person" },
          { name: "Injection", duration: "10 min", type: "In-person" },
          { name: "Medication Review", duration: "20 min", type: "Video Call" }
        ]
      },
      { 
        id: 7, 
        name: "Amina Bello", 
        rating: 4.8, 
        specialization: "Elderly Care", 
        location: { lat: 6.5244, lng: 3.3792, address: "Ilorin, Nigeria" }, 
        distance: 15.3, 
        profilePicture: "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=400&h=400&fit=crop&crop=face", 
        verified: true, 
        active: true, 
        bio: "Geriatric nursing specialist focused on quality elderly care. Provides comprehensive care plans for elderly patients including mobility assistance, medication management, and companionship.",
        experience: 12,
        languages: ["English", "Hausa"],
        specialties: ["Elderly Care", "Geriatric Nursing", "Mobility Assistance"],
        consultationFee: 13000,
        availability: "Available Thursday - Sunday",
        bookingTypes: [
          { name: "Geriatric Assessment", duration: "45 min", type: "In-person" },
          { name: "Home Care Visit", duration: "60 min", type: "In-person" },
          { name: "Care Plan Review", duration: "30 min", type: "Video Call" }
        ]
      },
      { 
        id: 8, 
        name: "Chinedu Okafor", 
        rating: 4.7, 
        specialization: "General Nursing", 
        location: { lat: 6.5244, lng: 3.3792, address: "Ilorin, Nigeria" }, 
        distance: 18.7, 
        profilePicture: "https://images.unsplash.com/photo-1537368910025-700350fe46c7?w=400&h=400&fit=crop&crop=face", 
        verified: false, 
        active: true, 
        bio: "Skilled general nurse with excellent patient communication skills. Able to provide comprehensive nursing care across various specialties with a focus on patient education and empowerment.",
        experience: 6,
        languages: ["English", "Igbo", "Yoruba"],
        specialties: ["General Nursing", "Patient Education", "Health Assessment"],
        consultationFee: 9500,
        availability: "Available Monday - Saturday",
        bookingTypes: [
          { name: "General Consultation", duration: "30 min", type: "Video Call, Audio Call, Text" },
          { name: "Health Assessment", duration: "40 min", type: "In-person" },
          { name: "Follow-up Visit", duration: "20 min", type: "Video Call" }
        ]
      },
    ];

    const nurseId = parseInt(params.id as string);
    const foundNurse = mockNurses.find(n => n.id === nurseId);
    setNurse(foundNurse || null);
    setLoading(false);
  }, [params.id]);

  const handleBookAppointment = () => {
    if (!user) {
      router.push("/login");
      return;
    }
    // Navigate to booking page with nurse ID
    router.push(`/book?nurseId=${nurse?.id}`);
  };

  if (loading) {
    return (
      <div style={{ padding: "40px", textAlign: "center" }}>
        <p>Loading nurse profile...</p>
      </div>
    );
  }

  if (!nurse) {
    return (
      <div style={{ padding: "40px", textAlign: "center" }}>
        <p>Nurse not found</p>
        <button onClick={() => router.push("/")} style={{ marginTop: "16px", padding: "12px 24px", background: "var(--green)", color: "#fff", border: "none", borderRadius: "8px", cursor: "pointer" }}>
          Return Home
        </button>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: "1200px", margin: "0 auto", padding: "20px" }}>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", gap: "16px", marginBottom: "24px", paddingBottom: "16px", borderBottom: "1px solid var(--line)" }}>
        <button 
          onClick={() => router.push("/")}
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
        <h1 style={{ fontSize: "24px", margin: 0, color: "var(--ink)" }}>Nurse Profile</h1>
      </div>

      {/* Profile Header */}
      <div style={{ 
        background: "#fff", 
        borderRadius: "16px", 
        padding: "24px", 
        marginBottom: "24px",
        boxShadow: "0 2px 8px rgba(0,0,0,0.08)"
      }}>
        <div style={{ display: "flex", gap: "24px", alignItems: "flex-start" }}>
          {/* Profile Image */}
          <div style={{ position: "relative", flexShrink: 0 }}>
            <img 
              src={nurse.profilePicture} 
              alt={nurse.name}
              style={{ 
                width: "120px", 
                height: "120px", 
                borderRadius: "50%", 
                objectFit: "cover",
                border: "3px solid var(--mint)"
              }}
            />
            {nurse.verified && (
              <div style={{
                position: "absolute",
                bottom: "8px",
                right: "8px",
                background: "#10b981",
                color: "#fff",
                padding: "4px 8px",
                borderRadius: "20px",
                fontSize: "12px",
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
            <div style={{
              position: "absolute",
              top: "8px",
              right: "8px",
              display: "flex",
              alignItems: "center",
              gap: "6px",
              background: "rgba(255,255,255,0.95)",
              padding: "4px 8px",
              borderRadius: "20px",
              fontSize: "12px",
              fontWeight: "600",
              boxShadow: "0 2px 8px rgba(0,0,0,0.1)"
            }}>
              <span style={{
                width: "8px",
                height: "8px",
                borderRadius: "50%",
                background: nurse.active ? "#10b981" : "#9ca3af"
              }}></span>
              <span style={{ color: nurse.active ? "#10b981" : "#9ca3af" }}>
                {nurse.active ? "Online" : "Offline"}
              </span>
            </div>
          </div>

          {/* Nurse Info */}
          <div style={{ flex: 1 }}>
            <h2 style={{ fontSize: "28px", margin: "0 0 8px 0", color: "var(--ink)" }}>{nurse.name}</h2>
            <p style={{ fontSize: "16px", color: "var(--muted)", margin: "0 0 8px 0" }}>{nurse.specialization}</p>
            <div style={{ display: "flex", alignItems: "center", gap: "16px", flexWrap: "wrap" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                <span className="material-icons" style={{ fontSize: "20px", color: "#f59e0b" }}>star</span>
                <span style={{ fontSize: "16px", fontWeight: "600" }}>{nurse.rating}</span>
                <span style={{ fontSize: "14px", color: "var(--muted)" }}>({Math.floor(nurse.rating * 100)} reviews)</span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                <span className="material-icons" style={{ fontSize: "20px", color: "var(--green)" }}>work</span>
                <span style={{ fontSize: "16px", fontWeight: "600" }}>{nurse.experience} Years experience</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: "24px" }}>
        {/* Left Column */}
        <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
          {/* About */}
          <div style={{ 
            background: "#fff", 
            borderRadius: "16px", 
            padding: "24px",
            boxShadow: "0 2px 8px rgba(0,0,0,0.08)"
          }}>
            <h3 style={{ fontSize: "20px", margin: "0 0 16px 0", color: "var(--ink)" }}>About the nurse</h3>
            <p style={{ fontSize: "15px", lineHeight: "1.6", color: "var(--muted)", margin: 0 }}>
              {nurse.bio}
            </p>
          </div>

          {/* Specialties */}
          <div style={{ 
            background: "#fff", 
            borderRadius: "16px", 
            padding: "24px",
            boxShadow: "0 2px 8px rgba(0,0,0,0.08)"
          }}>
            <h3 style={{ fontSize: "20px", margin: "0 0 16px 0", color: "var(--ink)" }}>Specialties</h3>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
              {nurse.specialties.map((specialty, index) => (
                <span 
                  key={index}
                  style={{ 
                    background: "var(--mint)", 
                    color: "var(--green)", 
                    padding: "8px 16px", 
                    borderRadius: "20px", 
                    fontSize: "14px",
                    fontWeight: "500"
                  }}
                >
                  {specialty}
                </span>
              ))}
            </div>
          </div>

          {/* Languages */}
          <div style={{ 
            background: "#fff", 
            borderRadius: "16px", 
            padding: "24px",
            boxShadow: "0 2px 8px rgba(0,0,0,0.08)"
          }}>
            <h3 style={{ fontSize: "20px", margin: "0 0 16px 0", color: "var(--ink)" }}>Languages</h3>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
              {nurse.languages.map((language, index) => (
                <span 
                  key={index}
                  style={{ 
                    background: "var(--cream)", 
                    color: "var(--ink)", 
                    padding: "8px 16px", 
                    borderRadius: "20px", 
                    fontSize: "14px",
                    fontWeight: "500"
                  }}
                >
                  {language}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column - Booking */}
        <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
          {/* Consultation Fee */}
          <div style={{ 
            background: "#fff", 
            borderRadius: "16px", 
            padding: "24px",
            boxShadow: "0 2px 8px rgba(0,0,0,0.08)"
          }}>
            <h3 style={{ fontSize: "20px", margin: "0 0 16px 0", color: "var(--ink)" }}>Consultation fee</h3>
            <div style={{ fontSize: "32px", fontWeight: "700", color: "var(--green)", marginBottom: "8px" }}>
              ₦{nurse.consultationFee.toLocaleString()}
            </div>
            <p style={{ fontSize: "14px", color: "var(--muted)", margin: 0 }}>
              Prices may vary based on consultation type and duration
            </p>
          </div>

          {/* Book Appointment Button */}
          <button
            onClick={handleBookAppointment}
            style={{
              width: "100%",
              padding: "16px",
              background: "var(--green)",
              color: "#fff",
              border: "none",
              borderRadius: "12px",
              fontSize: "16px",
              fontWeight: "700",
              cursor: "pointer",
              boxShadow: "0 4px 12px rgba(10, 119, 104, 0.3)",
              transition: "all 0.2s ease"
            }}
          >
            Book Appointment
          </button>

          {/* Availability */}
          <div style={{ 
            background: "#fff", 
            borderRadius: "16px", 
            padding: "24px",
            boxShadow: "0 2px 8px rgba(0,0,0,0.08)"
          }}>
            <h3 style={{ fontSize: "20px", margin: "0 0 16px 0", color: "var(--ink)" }}>Availability</h3>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <span className="material-icons" style={{ fontSize: "20px", color: "#10b981" }}>event_available</span>
              <span style={{ fontSize: "16px", color: "var(--ink)", fontWeight: "500" }}>
                {nurse.availability}
              </span>
            </div>
          </div>

          {/* Booking Types */}
          <div style={{ 
            background: "#fff", 
            borderRadius: "16px", 
            padding: "24px",
            boxShadow: "0 2px 8px rgba(0,0,0,0.08)"
          }}>
            <h3 style={{ fontSize: "20px", margin: "0 0 16px 0", color: "var(--ink)" }}>Available Booking Types</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              {nurse.bookingTypes.map((booking, index) => (
                <div 
                  key={index}
                  style={{ 
                    padding: "12px",
                    background: "var(--cream)",
                    borderRadius: "8px",
                    border: "1px solid var(--line)"
                  }}
                >
                  <div style={{ fontSize: "15px", fontWeight: "600", color: "var(--ink)", marginBottom: "4px" }}>
                    {booking.name}
                  </div>
                  <div style={{ fontSize: "13px", color: "var(--muted)" }}>
                    {booking.duration} • {booking.type}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
