import { MainLayout } from "@/components/layout/MainLayout";
import { useAiQuery } from "@workspace/api-client-react";
import { useState, useRef, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Bot, User, Send, Sparkles, AlertCircle } from "lucide-react";
import { ProductCard } from "@/components/ProductCard";
import { useLanguage } from "@/contexts/LanguageContext";

type Message = {
  role: 'user' | 'assistant';
  content: string;
  recommendations?: any[];
  sources?: string[];
  followUps?: string[];
};

export function AiAssistant() {
  const { t, lang } = useLanguage();
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content: t('ai.welcome')
    }
  ]);

  useEffect(() => {
    if (messages.length === 1 && messages[0].role === 'assistant') {
      setMessages([{ role: 'assistant', content: t('ai.welcome') }]);
    }
  }, [lang, t]);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const aiMutation = useAiQuery();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, aiMutation.isPending]);

  const handleSend = (text: string) => {
    if (!text.trim() || aiMutation.isPending) return;

    // Add user message
    const newMessages = [...messages, { role: 'user' as const, content: text }];
    setMessages(newMessages);
    setInput("");

    // Create context string from previous messages (last 3)
    const context = newMessages
      .slice(-3)
      .map(m => `${m.role}: ${m.content}`)
      .join('\n');

    aiMutation.mutate({ 
      data: { question: text, context } 
    }, {
      onSuccess: (data) => {
        setMessages(prev => [...prev, {
          role: 'assistant',
          content: data.answer,
          recommendations: data.recommendations,
          followUps: data.followUpQuestions,
          sources: data.sources
        }]);
      }
    });
  };

  return (
    <MainLayout>
      <div className="max-w-4xl mx-auto flex flex-col h-[calc(100vh-140px)] bg-card border rounded-2xl overflow-hidden shadow-sm">
        {/* Header */}
        <div className="h-16 border-b flex items-center px-6 bg-muted/20">
          <div className="flex items-center gap-3">
            <div className="bg-primary/20 p-2 rounded-lg">
              <Bot className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h2 className="font-bold font-display">{t('ai.title')}</h2>
              <div className="text-xs text-emerald-500 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> {t('ai.online')}
              </div>
            </div>
          </div>
        </div>

        {/* Chat Area */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {messages.map((msg, i) => (
            <div key={i} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
              <div className={`flex items-start gap-3 max-w-[85%] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                
                <div className={`shrink-0 h-8 w-8 rounded-full flex items-center justify-center ${msg.role === 'user' ? 'bg-secondary text-secondary-foreground' : 'bg-primary text-primary-foreground'}`}>
                  {msg.role === 'user' ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
                </div>
                
                <div className={`space-y-4 ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                  <div className={`p-4 rounded-2xl ${msg.role === 'user' ? 'bg-secondary text-secondary-foreground rounded-tr-sm rtl:rounded-tr-2xl rtl:rounded-tl-sm' : 'bg-muted/40 border border-border/50 rounded-tl-sm rtl:rounded-tl-2xl rtl:rounded-tr-sm'}`}>
                    <div className="whitespace-pre-wrap leading-relaxed">{msg.content}</div>
                  </div>
                  
                  {/* Assistant Attachments */}
                  {msg.role === 'assistant' && (
                    <>
                      {msg.recommendations && msg.recommendations.length > 0 && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4 w-[600px] max-w-full">
                          {msg.recommendations.map(prod => (
                            <div key={prod.id} className="scale-95 origin-top-start">
                              <ProductCard product={prod} />
                            </div>
                          ))}
                        </div>
                      )}
                      
                      {msg.followUps && msg.followUps.length > 0 && i === messages.length - 1 && (
                        <div className="flex flex-wrap gap-2 mt-4">
                          {msg.followUps.map((q, j) => (
                            <button 
                              key={j}
                              onClick={() => handleSend(q)}
                              className="text-xs bg-muted hover:bg-primary/20 hover:text-primary transition-colors px-3 py-1.5 rounded-full border border-border/50"
                            >
                              {q}
                            </button>
                          ))}
                        </div>
                      )}
                    </>
                  )}
                </div>
              </div>
            </div>
          ))}
          
          {aiMutation.isPending && (
            <div className="flex items-start gap-3">
              <div className="shrink-0 h-8 w-8 rounded-full bg-primary flex items-center justify-center text-primary-foreground">
                <Bot className="h-4 w-4" />
              </div>
              <div className="bg-muted/40 border border-border/50 p-4 rounded-2xl rounded-tl-sm flex items-center gap-2 text-muted-foreground rtl:rounded-tl-2xl rtl:rounded-tr-sm">
                <Sparkles className="h-4 w-4 animate-pulse" /> {t('ai.thinking')}
              </div>
            </div>
          )}
          
          {aiMutation.isError && (
            <div className="flex items-start gap-3">
              <div className="bg-destructive/10 text-destructive border border-destructive/20 p-4 rounded-2xl rounded-tl-sm flex items-center gap-2 rtl:rounded-tl-2xl rtl:rounded-tr-sm">
                <AlertCircle className="h-4 w-4" /> {t('ai.error')}
              </div>
            </div>
          )}
          
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-4 border-t bg-card">
          <form 
            onSubmit={(e) => { e.preventDefault(); handleSend(input); }}
            className="relative flex items-center"
          >
            <Input 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t('ai.placeholder')}
              className="pe-12 h-14 rounded-xl bg-muted/30 border-primary/20 focus-visible:ring-primary focus-visible:border-primary"
              disabled={aiMutation.isPending}
            />
            <Button 
              type="submit" 
              size="icon" 
              className="absolute end-2 h-10 w-10 rounded-lg rtl:-scale-x-100"
              disabled={!input.trim() || aiMutation.isPending}
            >
              <Send className="h-4 w-4" />
            </Button>
          </form>
        </div>
      </div>
    </MainLayout>
  );
}
