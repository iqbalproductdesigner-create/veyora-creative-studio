import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

import HomepagePanel from "../../components/admin/HomepagePanel";
import ServicesPanel from "../../components/admin/ServicesPanel";
import PortfolioPanel from "../../components/admin/PortfolioPanel";
import CategoriesPanel from "../../components/admin/CategoriesPanel";
import FaqPanel from "../../components/admin/FaqPanel";
import SettingsPanel from "../../components/admin/SettingsPanel";

const menuItems = [
  { id: "homepage", label: "Homepage" },
  { id: "services", label: "Layanan Jasa" },
  { id: "portfolio", label: "Portofolio & Karya" },
  { id: "categories", label: "Kategori" },
  { id: "faq", label: "FAQ" },
  { id: "settings", label: "Pengaturan" },
];

export default function AdminDashboard() {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const [activeTab, setActiveTab] = useState("homepage");

  const handleLogout = () => {
    logout();
    navigate("/admin/login", { replace: true });
  };

  const renderPanel = () => {
    switch (activeTab) {
      case "homepage":
        return <HomepagePanel />;

      case "services":
        return <ServicesPanel />;

      case "portfolio":
        return <PortfolioPanel />;

      case "categories":
        return <CategoriesPanel />;

      case "faq":
        return <FaqPanel />;

      case "settings":
        return <SettingsPanel />;

      default:
        return <HomepagePanel />;
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        backgroundColor: "#080D10",
        color: "#D9DEE6",
        display: "flex",
        fontFamily: "sans-serif",
      }}
    >
      <aside
        style={{
          width: "260px",
          backgroundColor: "#121417",
          borderRight: "1px solid #23262B",
          padding: "24px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          flexShrink: 0,
        }}
      >
        <div>
          <h2
            style={{
              color: "#FFF",
              fontWeight: "bold",
              fontSize: "20px",
              letterSpacing: "2px",
              marginBottom: "4px",
            }}
          >
            VEYORA
          </h2>

          <p
            style={{
              color: "#A3AAB4",
              fontSize: "10px",
              textTransform: "uppercase",
              marginBottom: "32px",
            }}
          >
            CMS Admin Panel
          </p>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "8px",
            }}
          >
            {menuItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                style={{
                  padding: "12px 16px",
                  borderRadius: "10px",
                  border: "none",
                  textAlign: "left",
                  cursor: "pointer",
                  fontSize: "13px",
                  fontWeight: "bold",
                  backgroundColor:
                    activeTab === item.id ? "#5C6773" : "transparent",
                  color:
                    activeTab === item.id ? "#FFF" : "#A3AAB4",
                }}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <button
            onClick={() => navigate("/")}
            style={{
              width: "100%",
              padding: "10px",
              borderRadius: "8px",
              backgroundColor: "#23262B",
              color: "#D9DEE6",
              border: "none",
              cursor: "pointer",
              fontSize: "12px",
              marginBottom: "8px",
            }}
          >
            Lihat Website Utama ↗
          </button>

          <button
            onClick={handleLogout}
            style={{
              width: "100%",
              padding: "10px",
              borderRadius: "8px",
              backgroundColor: "#3A1C1C",
              color: "#FF8888",
              border: "none",
              cursor: "pointer",
              fontSize: "12px",
              fontWeight: "bold",
            }}
          >
            Keluar (Logout)
          </button>
        </div>
      </aside>

      <main
        style={{
          flex: 1,
          padding: "40px",
          overflowY: "auto",
          minWidth: 0,
        }}
      >
        <div
          style={{
            paddingBottom: "16px",
            borderBottom: "1px solid #23262B",
            marginBottom: "24px",
          }}
        >
          <h1
            style={{
              color: "#FFF",
              fontSize: "24px",
              margin: 0,
            }}
          >
            Admin Panel Veyora
          </h1>

          <p
            style={{
              color: "#A3AAB4",
              fontSize: "12px",
              marginTop: "4px",
            }}
          >
            Status Login:{" "}
            <span style={{ color: "#4ADE80" }}>
              ● Terautentikasi (Aktif)
            </span>
          </p>
        </div>

        {renderPanel()}
      </main>
    </div>
  );
}
