import { useState, useEffect, useRef } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { MapPin, Send, Sparkles, Lightbulb, Target, TrendingUp, LogOut } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

const AIChat = () => {
  const [messages, setMessages] = useState<any[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState<any>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) {
        navigate("/auth");
      } else {
        setUser(session.user);
        loadChatHistory(session.user.id);
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (!session) {
        navigate("/auth");
      } else {
        setUser(session.user);
      }
    });

    return () => subscription.unsubscribe();
  }, [navigate]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const loadChatHistory = async (userId: string) => {
    const { data, error } = await supabase
      .from('chat_messages')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: true })
      .limit(50);

    if (error) {
      console.error('Error loading chat history:', error);
      setMessages([{
        role: "assistant",
        content: "Hi! I'm your AI Career Advisor. I can help you with career planning, skill development, resume tips, and more. What would you like to know today?"
      }]);
    } else if (data && data.length > 0) {
      setMessages(data);
    } else {
      const welcomeMessage = {
        role: "assistant",
        content: "Hi! I'm your AI Career Advisor. I can help you with career planning, skill development, resume tips, and more. What would you like to know today?"
      };
      setMessages([welcomeMessage]);
      
      await supabase.from('chat_messages').insert({
        user_id: userId,
        role: "assistant",
        content: welcomeMessage.content,
      });
    }
  };

  const suggestions = [
    { icon: Target, text: "What skills do I need for Product Management?", color: "text-primary" },
    { icon: Lightbulb, text: "How do I describe my capstone project for consulting?", color: "text-secondary" },
    { icon: TrendingUp, text: "Which emerging tech should I focus on?", color: "text-accent-foreground" },
    { icon: Sparkles, text: "Help me stand out in tech interviews", color: "text-primary" }
  ];

  const handleSend = async () => {
    if (!input.trim() || !user || loading) return;
    
    const userMessage = { role: "user", content: input };
    setMessages(prev => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    try {
      await supabase.from('chat_messages').insert({
        user_id: user.id,
        role: "user",
        content: userMessage.content,
      });

      const { data, error } = await supabase.functions.invoke('chat-advisor', {
        body: { 
          messages: [...messages, userMessage].map(m => ({ 
            role: m.role, 
            content: m.content 
          }))
        },
      });

      if (error) throw error;

      const assistantMessage = {
        role: "assistant",
        content: data.choices[0].message.content,
      };

      setMessages(prev => [...prev, assistantMessage]);

      await supabase.from('chat_messages').insert({
        user_id: user.id,
        role: "assistant",
        content: assistantMessage.content,
      });
    } catch (error: any) {
      console.error('Error calling AI:', error);
      toast({
        title: "Error",
        description: "Failed to get response from AI advisor",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    navigate("/auth");
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <MapPin className="w-8 h-8 text-primary" />
            <h1 className="text-2xl font-bold text-foreground">Veridian Path</h1>
          </div>
          <nav className="flex items-center gap-4">
            <Link to="/dashboard">
              <Button variant="ghost">Dashboard</Button>
            </Link>
            <Link to="/planner">
              <Button variant="ghost">Career Planner</Button>
            </Link>
            <Link to="/chat">
              <Button variant="ghost">AI Advisor</Button>
            </Link>
            <Link to="/resume">
              <Button variant="ghost">Resume Builder</Button>
            </Link>
            <Button variant="ghost" size="icon" onClick={handleSignOut}>
              <LogOut className="w-4 h-4" />
            </Button>
          </nav>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <Sparkles className="w-8 h-8 text-primary" />
            <h2 className="text-3xl font-bold text-foreground">AI Career Advisor</h2>
          </div>
          <p className="text-muted-foreground">Get personalized career guidance powered by AI</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Chat Area */}
          <div className="lg:col-span-3">
            <Card className="shadow-[var(--shadow-card)] flex flex-col h-[600px]">
              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                {messages.map((message, idx) => (
                  <div key={idx} className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[80%] rounded-lg p-4 ${
                      message.role === 'user' 
                        ? 'bg-primary text-primary-foreground' 
                        : 'bg-accent text-accent-foreground'
                    }`}>
                      <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                    </div>
                  </div>
                ))}
                {loading && (
                  <div className="flex justify-start">
                    <div className="max-w-[80%] rounded-lg p-4 bg-accent text-accent-foreground">
                      <p className="text-sm">Thinking...</p>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Input */}
              <div className="border-t border-border p-4">
                <div className="flex gap-2">
                  <Input
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && !loading && handleSend()}
                    placeholder="Ask me anything about your career..."
                    className="flex-1"
                    disabled={loading}
                  />
                  <Button onClick={handleSend} disabled={loading}>
                    <Send className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </Card>
          </div>

          {/* Suggestions Sidebar */}
          <div className="space-y-4">
            <Card className="p-6 shadow-[var(--shadow-card)]">
              <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
                <Lightbulb className="w-5 h-5 text-primary" />
                Quick Questions
              </h3>
              <div className="space-y-3">
                {suggestions.map((suggestion, idx) => (
                  <button
                    key={idx}
                    onClick={() => setInput(suggestion.text)}
                    className="w-full text-left p-3 rounded-lg bg-accent hover:bg-accent/80 transition-[var(--transition-smooth)]"
                  >
                    <div className="flex items-start gap-2">
                      <suggestion.icon className={`w-4 h-4 mt-0.5 ${suggestion.color}`} />
                      <span className="text-sm text-foreground">{suggestion.text}</span>
                    </div>
                  </button>
                ))}
              </div>
            </Card>

            <Card className="p-6 shadow-[var(--shadow-card)] bg-[var(--gradient-hero)]">
              <h3 className="font-semibold text-foreground mb-2">💡 Pro Tip</h3>
              <p className="text-sm text-muted-foreground">
                The more specific your questions, the better guidance I can provide. Include your goals, timeline, and current skills!
              </p>
            </Card>

            <Card className="p-6 shadow-[var(--shadow-card)]">
              <h3 className="font-semibold text-foreground mb-3">What I Can Help With</h3>
              <div className="space-y-2">
                <Badge variant="outline" className="w-full justify-start">Career Path Planning</Badge>
                <Badge variant="outline" className="w-full justify-start">Skill Development</Badge>
                <Badge variant="outline" className="w-full justify-start">Resume Writing</Badge>
                <Badge variant="outline" className="w-full justify-start">Interview Prep</Badge>
                <Badge variant="outline" className="w-full justify-start">Industry Insights</Badge>
              </div>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
};

export default AIChat;
