"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "./auth-context";

// Check if we're on mobile/tablet (screen width < 768px)
const useIsMobile = () => {
  const [isMobile, setIsMobile] = useState(false);
  
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    
    return () => window.removeEventListener('resize', checkMobile);
  }, []);
  
  return isMobile;
};

type Appointment = {
  id: number;
  nurseName: string;
  serviceName: string;
  date: string;
  time: string;
  mode: string;
  status: "pending" | "confirmed" | "processing" | "in_progress" | "completed" | "cancelled";
  nurseId: number;
  totalAmount: number;
  paymentStatus: string;
  patientNotes?: string;
  location?: string;
};

export default function PatientDashboard({ onBack }: { onBack: () => void }) {
  const router = useRouter();
  const { user } = useAuth();
  const isMobile = useIsMobile();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);
  const [activeTab, setActiveTab] = useState<"upcoming" | "past" | "all">("upcoming");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeBottomNav, setActiveBottomNav] = useState("dashboard");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeBottomNav, setActiveBottomNav] = useState("dashboard");

  useEffect(() => {
    async function fetchAppointments() {
      if (!user) return;
      try {
        const response = await fetch(`/api/appointments?userId=${user.id}`);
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
  }, [user]);

  const filteredAppointments = appointments.filter(appointment => {
    if (activeTab === "all") return true;
    if (activeTab === "upcoming") {
      return ["pending", "confirmed", "processing", "in_progress"].includes(appointment.status);
    }
    if (activeTab === "past") {
      return ["completed", "cancelled"].includes(appointment.status);
    }
    return true;
  });

  const upcomingAppointments = appointments.filter(a => ["pending", "confirmed", "processing", "in_progress"].includes(a.status));
  const pastAppointments = appointments.filter(a => ["completed", "cancelled"].includes(a.status));

  const handleBookAppointment = () => {
    router.push("/book");
  };

  const quickActions = [
    { icon: "calendar_month", label: "Book Appointment", description: "Schedule a new healthcare service", action: () => router.push("/book") },
    { icon: "receipt_long", label: "Payment History", description: "View past transactions", action: () => alert("Payment history coming soon") },
    { icon: "folder_open", label: "Medical Records", description: "Access your health documents", action: () => alert("Medical records coming soon") },
    { icon: "settings", label: "Settings", description: "Manage your account preferences", action: () => alert("Settings coming soon") },
  ];

  const sidebarItems = [
    { icon: "home", label: "Dashboard", active: true },
    { icon: "event", label: "Appointments", active: false },
    { icon: "videocam", label: "Consultations", active: false },
    { icon: "description", label: "Medical Records", active: false },
    { icon: "payments", label: "Payments", active: false },
    { icon: "settings", label: "Settings", active: false },
  ];

  const bottomNavItems = [
    { id: "dashboard", icon: "home", label: "Dashboard" },
    { id: "appointments", icon: "event", label: "Appointments" },
    { id: "consultations", icon: "videocam", label: "Consultations" },
    { id: "records", icon: "folder", label: "Records" },
    { id: "payments", icon: "credit_card", label: "Payments" },
  ];

  return (
    <div className="dashboard-container" style={{ display: "flex", minHeight: "100vh", background: "#f5f5f5" }}>
      {/* Desktop Sidebar - Only render on desktop */}
      {!isMobile && (
      <div className="desktop-sidebar-wrapper">
        <div className="desktop-sidebar" style={{
          width: "280px",
          background: "#fff",
          borderRight: "1px solid #e5e7eb",
          position: "fixed",
          height: "100vh",
          left: 0,
          top: 0,
          zIndex: 100
        }}>
        {/* Logo */}
        <div className="sidebar-logo" style={{ padding: "24px", borderBottom: "1px solid #e5e7eb" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <div style={{
              width: "40px",
              height: "40px",
              background: "#10b981",
              borderRadius: "10px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center"
            }}>
              <span className="material-icons" style={{ color: "#fff", fontSize: "24px" }}>add</span>
            </div>
            <span style={{ fontSize: "18px", fontWeight: "700", color: "#1f2937" }}>Mobile NurseCare</span>
          </div>
        </div>

        {/* Navigation */}
        <div className="sidebar-nav" style={{ flex: 1, padding: "24px" }}>
          <div style={{ fontSize: "12px", fontWeight: "600", color: "#6b7280", marginBottom: "16px", letterSpacing: "0.1em" }}>
            PATIENT PORTAL
          </div>
          {sidebarItems.map((item, index) => (
            <button
              key={index}
              onClick={() => item.label === "Dashboard" ? null : alert(`${item.label} coming soon`)}
              style={{
                width: "100%",
                padding: "12px 16px",
                borderRadius: "12px",
                border: "none",
                background: item.active ? "#e6f4f1" : "transparent",
                color: item.active ? "#10b981" : "#6b7280",
                fontSize: "14px",
                fontWeight: "600",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: "12px",
                marginBottom: "8px",
                transition: "all 0.2s ease"
              }}
            >
              <span className="material-icons" style={{ fontSize: "20px" }}>{item.icon}</span>
              {item.label}
            </button>
          ))}
        </div>

        {/* Bottom Section */}
        <div className="sidebar-bottom" style={{ padding: "24px", borderTop: "1px solid #e5e7eb" }}>
          <div style={{
            background: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
            padding: "20px",
            borderRadius: "16px",
            color: "#fff"
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "12px" }}>
              <span className="material-icons" style={{ fontSize: "32px" }}>phone_in_talk</span>
              <div>
                <div style={{ fontSize: "16px", fontWeight: "700", marginBottom: "4px" }}>Get care on the go</div>
                <div style={{ fontSize: "12px", opacity: 0.9 }}>Download our mobile app</div>
              </div>
            </div>
            <button style={{
              width: "100%",
              padding: "10px",
              background: "#fff",
              color: "#10b981",
              border: "none",
              borderRadius: "8px",
              fontSize: "14px",
              fontWeight: "600",
              cursor: "pointer"
            }}>
              Download App
            </button>
          </div>
        </div>
      </div>
      </div>
      )}

      {/* Mobile Header - Only render on mobile */}
      {isMobile && (
      <div className="mobile-header" style={{
        display: "none",
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        height: "64px",
        background: "#fff",
        borderBottom: "1px solid #e5e7eb",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "0 16px",
        zIndex: 1000
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <button
            onClick={() => setMobileMenuOpen(true)}
            style={{ background: "none", border: "none", cursor: "pointer", padding: "8px" }}
          >
            <span className="material-icons" style={{ fontSize: "24px", color: "#1f2937" }}>menu</span>
          </button>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <div style={{
              width: "36px",
              height: "36px",
              background: "#10b981",
              borderRadius: "8px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center"
            }}>
              <span className="material-icons" style={{ color: "#fff", fontSize: "20px" }}>add</span>
            </div>
            <span style={{ fontSize: "16px", fontWeight: "700", color: "#1f2937" }}>Mobile NurseCare</span>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <button style={{ background: "none", border: "none", cursor: "pointer", padding: "8px", position: "relative" }}>
            <span className="material-icons" style={{ fontSize: "24px", color: "#6b7280" }}>notifications</span>
            <span style={{
              position: "absolute",
              top: "6px",
              right: "6px",
              width: "8px",
              height: "8px",
              background: "#ef4444",
              borderRadius: "50%"
            }}></span>
          </button>
          <div style={{
            width: "36px",
            height: "36px",
            borderRadius: "50%",
            background: "#8b5cf6",
            color: "#fff",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "14px",
            fontWeight: "600"
          }}>
            {user?.name?.charAt(0) || "G"}
          </div>
        </div>
      </div>
      )}

      {/* Mobile Menu Overlay - Only render on mobile */}
      {isMobile && mobileMenuOpen && (
        <div
          onClick={() => setMobileMenuOpen(false)}
          className="mobile-menu-overlay"
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.5)",
            zIndex: 1500
          }}
        />
      )}

      {/* Mobile Menu Drawer - Only render on mobile */}
      {isMobile && (
        <div className={`mobile-menu-drawer ${mobileMenuOpen ? "open" : ""}`} style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "280px",
        height: "100vh",
        background: "#fff",
        zIndex: 1600,
        transform: mobileMenuOpen ? "translateX(0)" : "translateX(-100%)",
        transition: "transform 0.3s ease",
        display: "none"
      }}>
        <div style={{ padding: "24px", borderBottom: "1px solid #e5e7eb", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <div style={{
              width: "40px",
              height: "40px",
              background: "#10b981",
              borderRadius: "10px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center"
            }}>
              <span className="material-icons" style={{ color: "#fff", fontSize: "24px" }}>add</span>
            </div>
            <span style={{ fontSize: "18px", fontWeight: "700", color: "#1f2937" }}>Mobile NurseCare</span>
          </div>
          <button onClick={() => setMobileMenuOpen(false)} style={{ background: "none", border: "none", cursor: "pointer", padding: "8px" }}>
            <span className="material-icons" style={{ fontSize: "24px", color: "#6b7280" }}>close</span>
          </button>
        </div>
        <div style={{ padding: "24px" }}>
          {sidebarItems.map((item, index) => (
            <button
              key={index}
              onClick={() => {
                if (item.label === "Dashboard") {
                  setMobileMenuOpen(false);
                } else {
                  alert(`${item.label} coming soon`);
                }
              }}
              style={{
                width: "100%",
                padding: "16px",
                borderRadius: "12px",
                border: "none",
                background: item.active ? "#e6f4f1" : "transparent",
                color: item.active ? "#10b981" : "#1f2937",
                fontSize: "16px",
                fontWeight: "600",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: "12px",
                marginBottom: "8px",
                transition: "all 0.2s ease"
              }}
            >
              <span className="material-icons" style={{ fontSize: "24px" }}>{item.icon}</span>
              {item.label}
            </button>
          ))}
          <button
            onClick={() => {
              alert("Sign out coming soon");
              setMobileMenuOpen(false);
            }}
            style={{
              width: "100%",
              padding: "16px",
              borderRadius: "12px",
              border: "none",
              background: "transparent",
              color: "#ef4444",
              fontSize: "16px",
              fontWeight: "600",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: "12px",
              marginTop: "16px"
            }}
          >
            <span className="material-icons" style={{ fontSize: "24px" }}>logout</span>
            Sign out
          </button>
        </div>
      </div>
      )}

      {/* Main Content */}
      <div className="main-content" style={{ flex: 1, marginLeft: isMobile ? "0" : "280px" }}>
        {/* Dashboard Content */}
        <div className="dashboard-content" style={{ padding: isMobile ? "16px" : "32px", paddingTop: isMobile ? "80px" : "32px" }}>
          {/* Welcome Section - Desktop Only */}
          {!isMobile && (
          <div className="welcome-section" style={{ marginBottom: "32px" }}>
            <h1 className="dashboard-welcome-title" style={{ fontSize: "32px", fontWeight: "700", color: "#1f2937", marginBottom: "8px" }}>
              Welcome back, {user?.name || "George"} 👋
            </h1>
            <p className="dashboard-welcome-subtitle" style={{ fontSize: "16px", color: "#6b7280" }}>
              Manage your healthcare appointments, consultations and health records all in one place.
            </p>
          </div>
          )}

          {/* PATIENT PORTAL Label - Mobile Only */}
          {isMobile && (
          <div className="patient-portal-label" style={{ fontSize: "12px", fontWeight: "600", color: "#6b7280", marginBottom: "12px", letterSpacing: "0.1em" }}>
            PATIENT PORTAL
          </div>
          )}
            PATIENT PORTAL
          </div>

          {/* Summary Cards */}
          <div className="summary-cards" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "24px", marginBottom: "32px" }}>
            <div className="summary-card" style={{ background: "#fff", borderRadius: "16px", padding: "24px", border: "1px solid #e5e7eb" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "16px" }}>
                <div style={{ width: "48px", height: "48px", borderRadius: "12px", background: "#e6f4f1", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <span className="material-icons" style={{ fontSize: "24px", color: "#10b981" }}>event</span>
                </div>
                <div>
                  <div style={{ fontSize: "14px", color: "#6b7280", marginBottom: "4px" }}>Upcoming appointments</div>
                  <div style={{ fontSize: "28px", fontWeight: "700", color: "#1f2937" }}>{upcomingAppointments.length}</div>
                </div>
              </div>
            </div>
            <div className="summary-card" style={{ background: "#fff", borderRadius: "16px", padding: "24px", border: "1px solid #e5e7eb" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "16px" }}>
                <div style={{ width: "48px", height: "48px", borderRadius: "12px", background: "#d1fae5", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <span className="material-icons" style={{ fontSize: "24px", color: "#10b981" }}>check_circle</span>
                </div>
                <div>
                  <div style={{ fontSize: "14px", color: "#6b7280", marginBottom: "4px" }}>Completed</div>
                  <div style={{ fontSize: "28px", fontWeight: "700", color: "#1f2937" }}>{pastAppointments.length}</div>
                </div>
              </div>
            </div>
            <div className="summary-card" style={{ background: "#fff", borderRadius: "16px", padding: "24px", border: "1px solid #e5e7eb" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "16px" }}>
                <div style={{ width: "48px", height: "48px", borderRadius: "12px", background: "#ede9fe", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <span className="material-icons" style={{ fontSize: "24px", color: "#8b5cf6" }}>videocam</span>
                </div>
                <div>
                  <div style={{ fontSize: "14px", color: "#6b7280", marginBottom: "4px" }}>Video consultations</div>
                  <div style={{ fontSize: "28px", fontWeight: "700", color: "#1f2937" }}>{appointments.filter(a => a.mode === "Online").length}</div>
                </div>
              </div>
            </div>
            <div className="summary-card" style={{ background: "#fff", borderRadius: "16px", padding: "24px", border: "1px solid #e5e7eb" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "16px" }}>
                <div style={{ width: "48px", height: "48px", borderRadius: "12px", background: "#fef3c7", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <span className="material-icons" style={{ fontSize: "24px", color: "#f59e0b" }}>schedule</span>
                </div>
                <div>
                  <div style={{ fontSize: "14px", color: "#6b7280", marginBottom: "4px" }}>Next appointment</div>
                  <div style={{ fontSize: "28px", fontWeight: "700", color: "#1f2937" }}>{upcomingAppointments[0]?.time || "---"}</div>
                </div>
              </div>
            </div>
          </div>

          {/* Main Grid */}
          <div className="main-grid" style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: "24px" }}>
            {/* Appointments Section */}
            <div className="appointments-section" style={{ background: "#fff", borderRadius: "16px", padding: "24px", border: "1px solid #e5e7eb" }}>
              <div className="appointments-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" }}>
                <h2 className="appointments-title" style={{ fontSize: "20px", fontWeight: "700", color: "#1f2937", margin: 0 }}>My Appointments</h2>
                <div className="appointment-tabs" style={{ display: "flex", gap: "8px" }}>
                  <button
                    onClick={() => setActiveTab("upcoming")}
                    style={{
                      padding: "8px 16px",
                      borderRadius: "8px",
                      border: "none",
                      background: activeTab === "upcoming" ? "#10b981" : "transparent",
                      color: activeTab === "upcoming" ? "#fff" : "#6b7280",
                      fontSize: "14px",
                      fontWeight: "600",
                      cursor: "pointer"
                    }}
                  >
                    Upcoming
                  </button>
                  <button
                    onClick={() => setActiveTab("past")}
                    style={{
                      padding: "8px 16px",
                      borderRadius: "8px",
                      border: "none",
                      background: activeTab === "past" ? "#10b981" : "transparent",
                      color: activeTab === "past" ? "#fff" : "#6b7280",
                      fontSize: "14px",
                      fontWeight: "600",
                      cursor: "pointer"
                    }}
                  >
                    Past
                  </button>
                  <button
                    onClick={() => setActiveTab("all")}
                    style={{
                      padding: "8px 16px",
                      borderRadius: "8px",
                      border: "none",
                      background: activeTab === "all" ? "#10b981" : "transparent",
                      color: activeTab === "all" ? "#fff" : "#6b7280",
                      fontSize: "14px",
                      fontWeight: "600",
                      cursor: "pointer"
                    }}
                  >
                    All
                  </button>
                </div>
              </div>

              {loading ? (
                <div style={{ textAlign: "center", padding: "40px", color: "#6b7280" }}>
                  Loading appointments...
                </div>
              ) : filteredAppointments.length === 0 ? (
                <div style={{ 
                  textAlign: "center", 
                  padding: "60px 20px", 
                  background: "#f9fafb", 
                  borderRadius: "16px",
                  border: "2px dashed #e5e7eb"
                }}>
                  <div style={{ width: "80px", height: "80px", borderRadius: "50%", background: "#e6f4f1", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px" }}>
                    <span className="material-icons" style={{ fontSize: "40px", color: "#10b981" }}>event</span>
                  </div>
                  <h3 style={{ fontSize: "18px", fontWeight: "600", color: "#1f2937", marginBottom: "8px" }}>No appointments found</h3>
                  <p style={{ fontSize: "14px", color: "#6b7280", marginBottom: "24px" }}>
                    You don't have any upcoming appointments. Book a new appointment to get started.
                  </p>
                  <button
                    onClick={handleBookAppointment}
                    style={{
                      padding: "12px 24px",
                      background: "#10b981",
                      color: "#fff",
                      border: "none",
                      borderRadius: "8px",
                      fontSize: "14px",
                      fontWeight: "600",
                      cursor: "pointer",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "8px"
                    }}
                  >
                    <span className="material-icons" style={{ fontSize: "18px" }}>add</span>
                    Book an appointment
                  </button>
                </div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                  {filteredAppointments.map((appointment) => (
                    <div
                      key={appointment.id}
                      style={{
                        background: "#f9fafb",
                        borderRadius: "12px",
                        padding: "20px",
                        border: "1px solid #e5e7eb"
                      }}
                    >
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "12px" }}>
                        <div>
                          <h3 style={{ fontSize: "16px", fontWeight: "600", color: "#1f2937", marginBottom: "4px" }}>
                            {appointment.serviceName}
                          </h3>
                          <div style={{ fontSize: "14px", color: "#6b7280" }}>
                            {appointment.nurseName} • {appointment.date} at {appointment.time}
                          </div>
                        </div>
                        <span style={{
                          padding: "4px 12px",
                          borderRadius: "20px",
                          fontSize: "12px",
                          fontWeight: "600",
                          background: "#e6f4f1",
                          color: "#10b981"
                        }}>
                          {appointment.status}
                        </span>
                      </div>
                      <div style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "14px", color: "#6b7280" }}>
                        <span className="material-icons" style={{ fontSize: "16px" }}>{appointment.mode === "Online" ? "videocam" : "home"}</span>
                        {appointment.mode}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Quick Actions */}
            <div className="quick-actions-section" style={{ background: "#fff", borderRadius: "16px", padding: "24px", border: "1px solid #e5e7eb" }}>
              <h2 style={{ fontSize: "20px", fontWeight: "700", color: "#1f2937", marginBottom: "24px" }}>Quick Actions</h2>
              <div className="quick-actions-list" style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                {quickActions.map((action, index) => (
                  <button
                    key={index}
                    onClick={action.action}
                    style={{
                      width: "100%",
                      padding: "16px",
                      borderRadius: "12px",
                      border: "1px solid #e5e7eb",
                      background: "#fff",
                      color: "#1f2937",
                      fontSize: "14px",
                      fontWeight: "500",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      gap: "12px",
                      transition: "all 0.2s ease"
                    }}
                  >
                    <div style={{ width: "40px", height: "40px", borderRadius: "10px", background: "#f3f4f6", display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <span className="material-icons" style={{ fontSize: "20px", color: "#6b7280" }}>{action.icon}</span>
                    </div>
                    <div style={{ textAlign: "left", flex: 1 }}>
                      <div style={{ fontSize: "14px", fontWeight: "600", marginBottom: "2px" }}>{action.label}</div>
                      <div style={{ fontSize: "12px", color: "#6b7280" }}>{action.description}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Download App Banner - Mobile Only */}
          <div className="download-banner" style={{
            display: "none",
            background: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
            padding: "20px",
            borderRadius: "16px",
            marginTop: "16px",
            color: "#fff"
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "12px" }}>
              <span className="material-icons" style={{ fontSize: "32px" }}>phone_in_talk</span>
              <div>
                <div style={{ fontSize: "16px", fontWeight: "700", marginBottom: "4px" }}>Get care on the go</div>
                <div style={{ fontSize: "12px", opacity: 0.9 }}>Download our mobile app</div>
              </div>
            </div>
            <button style={{
              width: "100%",
              padding: "12px",
              background: "#fff",
              color: "#10b981",
              border: "none",
              borderRadius: "8px",
              fontSize: "14px",
              fontWeight: "600",
              cursor: "pointer"
            }}>
              Download App
            </button>
          </div>
        </div>

        {/* Bottom padding for mobile content */}
        {isMobile && <div style={{ height: "80px" }}></div>}
      </div>

      {/* Mobile Bottom Navigation - Only render on mobile */}
      {isMobile && (
        <div className="mobile-bottom-nav" style={{
        display: "none",
        position: "fixed",
        bottom: 0,
        left: 0,
        right: 0,
        height: "64px",
        background: "#fff",
        borderTop: "1px solid #e5e7eb",
        zIndex: 2000,
        paddingBottom: "env(safe-area-inset-bottom, 0px)"
      }}>
        <div style={{ display: "flex", justifyContent: "space-around", alignItems: "center", height: "100%" }}>
          {bottomNavItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveBottomNav(item.id)}
              style={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: "4px",
                background: "none",
                border: "none",
                cursor: "pointer",
                padding: "8px",
                minWidth: "44px",
                minHeight: "44px"
              }}
            >
              <div style={{
                width: "36px",
                height: "36px",
                borderRadius: "18px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: activeBottomNav === item.id ? "#e6f4f1" : "transparent"
              }}>
                <span className="material-icons" style={{ 
                  fontSize: "20px", 
                  color: activeBottomNav === item.id ? "#10b981" : "#6b7280" 
                }}>
                  {item.icon}
                </span>
              </div>
              <span style={{ 
                fontSize: "11px", 
                fontWeight: "500",
                color: activeBottomNav === item.id ? "#10b981" : "#6b7280" 
              }}>
                {item.label}
              </span>
            </button>
          ))}
        </div>
      </div>
      )}
    </div>
  );
}
