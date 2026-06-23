import { FaWhatsapp } from 'react-icons/fa'

export default function WhatsAppButton() {
  const whatsappLink = `https://wa.me/${process.env.NEXT_PUBLIC_WHATSAPP_SUPPORT_NUMBER}`

  return (
    <a
      href={whatsappLink}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-6 left-6 bg-whatsapp text-white p-4 rounded-full shadow-lg hover:scale-110 transition-transform duration-300 z-50"
      aria-label="Chat on WhatsApp"
    >
      <FaWhatsapp className="text-3xl" />
    </a>
  )
}
