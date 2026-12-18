import { contact } from "@/lib/config";

export function WhatsappFab() {
  return (
    <a
      href={`https://wa.me/52${contact.whatsapp}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Escribir por WhatsApp"
      className="fixed right-4.5 bottom-4.5 z-30 grid size-13.5 place-items-center rounded-full bg-[#25d366] shadow-lg shadow-[#25d366]/30 ring-4 ring-background/90 transition hover:-translate-y-0.5 hover:scale-105 hover:shadow-xl active:scale-95"
    >
      <svg viewBox="0 0 24 24" fill="#0b2a17" className="size-7">
        <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18a8 8 0 0 1-4.1-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8 8 0 1 1 12 20zm4.4-5.9c-.2-.1-1.4-.7-1.7-.8s-.4-.1-.5.1-.6.8-.8 1-.3.2-.5.1a6.6 6.6 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3a.4.4 0 0 0 0-.4l-.8-1.8c-.2-.5-.4-.4-.5-.4h-.5a.9.9 0 0 0-.7.3 2.8 2.8 0 0 0-.9 2.1 4.9 4.9 0 0 0 1 2.6 11.2 11.2 0 0 0 4.3 3.8c1.6.7 2.2.7 3 .6a2.6 2.6 0 0 0 1.7-1.2 2.1 2.1 0 0 0 .2-1.2c-.1-.1-.2-.2-.5-.3z" />
      </svg>
    </a>
  );
}
