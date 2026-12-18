
import { useEffect, useRef, useState } from "react";
import { MessageSquare, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useGeminiChat } from "@/hooks/useGeminiChat";
import ChatHeader from "./chat/ChatHeader";
import ChatMessageList from "./chat/ChatMessageList";
import ChatInput from "./chat/ChatInput";

interface AIChatButtonProps {
  inline?: boolean;
}

const AIChatButton = ({ inline = false }: AIChatButtonProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const { 
    messages, 
    isLoading, 
    sendMessage, 
    regenerateLastResponse, 
    clearHistory 
  } = useGeminiChat();
  
  // Check if we should show the regenerate button (when there's at least one user message and one AI response)
  const showRegenerateButton = messages.some(m => m.type === "user") && 
                              messages.some(m => m.type === "ai");

  const closeChat = (restoreFocus = false) => {
    setIsOpen(false);
    if (restoreFocus) {
      window.setTimeout(() => triggerRef.current?.focus(), 0);
    }
  };

  // Close chat when Escape key is pressed, then return focus to its trigger.
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        closeChat(true);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    window.setTimeout(() => {
      panelRef.current?.querySelector<HTMLInputElement | HTMLTextAreaElement>("input, textarea")?.focus();
    }, 80);
  }, [isOpen]);

  return (
    <>
      <Button
        ref={triggerRef}
        variant={inline ? "ghost" : "default"}
        className={cn(
          inline
            ? "h-11 w-11"
            : "fixed bottom-6 right-6 rounded-full p-3 shadow-lg hover:shadow-xl z-50 primary-gradient",
          "transition-all duration-300",
          !inline && isOpen && "bg-destructive hover:bg-destructive/90"
        )}
        onClick={() => (isOpen ? closeChat() : setIsOpen(true))}
        size="icon"
        aria-label={isOpen ? "Close AI assistant" : "Open AI assistant"}
        aria-expanded={isOpen}
      >
        {isOpen ? <X size={inline ? 20 : 24} /> : <MessageSquare size={inline ? 20 : 24} />}
      </Button>

      <div
        ref={panelRef}
        role="dialog"
        aria-label="OneStopDev AI assistant"
        aria-hidden={!isOpen}
        className={cn(
          "fixed bottom-4 right-4 w-[calc(100vw-2rem)] bg-background border rounded-xl shadow-xl z-50 sm:bottom-6 sm:right-6 sm:w-96",
          "flex flex-col overflow-hidden transition-all duration-300 origin-bottom-right",
          isOpen ? "scale-100 opacity-100" : "invisible scale-90 opacity-0 pointer-events-none"
        )}
        style={{ maxHeight: "calc(100vh - 120px)" }}
      >
        <ChatHeader 
          clearHistory={clearHistory} 
          onClose={() => closeChat(true)}
        />
        
        <ChatMessageList 
          messages={messages} 
        />
        
        <ChatInput 
          onSendMessage={sendMessage} 
          onRegenerateResponse={regenerateLastResponse}
          isLoading={isLoading} 
          showRegenerateButton={showRegenerateButton}
        />
      </div>
    </>
  );
};

export default AIChatButton;
