import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { MapPin, Send, Sparkles, Lightbulb, Target, TrendingUp } from "lucide-react";
import { Link } from "react-router-dom";

const AIChat = () => {
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content: "Hi Alex! I'm your AI Career Advisor. I can help you with career planning, skill development, resume tips, and more. What would you like to know today?"
    }
  ]);
  const [input, setInput] = useState("");

  const suggestions = [
    { icon: Target, text: "What skills do I need for Product Management?", color: "text-primary" },
    { icon: Lightbulb, text: "How do I describe my capstone project for consulting?", color: "text-secondary" },
    { icon: TrendingUp, text: "Which emerging tech should I focus on?", color: "text-accent-foreground" },
    { icon: Sparkles, text: "Help me stand out in tech interviews", color: "text-primary" }
  ];

  const handleSend = () => {
    if (!input.trim()) return;
    
    setMessages([...messages, { role: "user", content: input }]);
    setInput("");
    
    // Simulate AI response
    setTimeout(() => {
      setMessages(prev => [...prev, {
        role: "assistant",
        content: "Great question! Based on your current coursework and career goals, I'd recommend focusing on these key areas. Let me break this down for you..."
      }]);
    }, 1000);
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
            <Link to="/">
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
                      <p className="text-sm">{message.content}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Input */}
              <div className="border-t border-border p-4">
                <div className="flex gap-2">
                  <Input
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                    placeholder="Ask me anything about your career..."
                    className="flex-1"
                  />
                  <Button onClick={handleSend}>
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
