import { MessageCircle } from "lucide-react";
import { useContent } from "../../context/ContentContext";
import { waLink } from "../../lib/whatsapp";
import { trackWhatsApp } from "./Analytics";

export default function WhatsAppFloat() {
  const { settings } = useContent();
  return (
    <a
      href={waLink(settings?.whatsapp_number)}
      target="_blank"
      rel="noreferrer"
      onClick={() => trackWhatsApp("float")}
      data-analytics="whatsapp"
      data-testid="whatsapp-float"
      aria-label="Konsultasi via WhatsApp"
      className="fixed bottom-6 right-6 z-40 grid h-14 w-14 place-items-center rounded-full bg-[#C8F53D] text-[#080D10] shadow-[0_0_24px_rgba(200,245,61,0.22)] transition-all hover:brightness-110 active:scale-95"
    >
      <MessageCircle className="w-6 h-6" />
    </a>
  );
}
