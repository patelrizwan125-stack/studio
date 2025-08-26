"use client";

import { useState } from "react";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Minus, Plus, Sparkles } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { checkEpochEndAction } from "./actions";

const translations = {
  en: {
    title: "Mission 51 Lakhs Durud Sharif",
    description: "Click the buttons to change the count.",
    increment: "Increment",
    decrement: "Decrement",
    aiCheck: "Is this an Epoch End?",
    thinking: "Thinking...",
    epochEnd: "Epoch End Reached! 🎉",
    keepGoing: "Keep Going!",
    error: "Error",
    footer: "Count is saved in your browser's local storage.",
  },
  gu: {
    title: "મિશન ૫૧ લાખ દુરૂદ શરીફ",
    description: "ગણતરી બદલવા માટે બટનો પર ક્લિક કરો.",
    increment: "વધારો",
    decrement: "ઘટાડો",
    aiCheck: "શું આ એક યુગનો અંત છે?",
    thinking: "વિચાર...",
    epochEnd: "યુગનો અંત પહોંચી ગયો! 🎉",
    keepGoing: "ચાલુ રાખો!",
    error: "ભૂલ",
    footer: "ગણતરી તમારા બ્રાઉઝરના સ્થાનિક સ્ટોરેજમાં સાચવવામાં આવી છે.",
  },
};


export default function Home() {
  const [count, setCount] = useLocalStorage<number>("tally-count", 0);
  const [history, setHistory] = useLocalStorage<number[]>("tally-history", []);
  const [isThinking, setIsThinking] = useState(false);
  const [key, setKey] = useState(0); // For re-triggering animation
  const [language, setLanguage] = useState<'en' | 'gu'>('en');
  const { toast } = useToast();

  const t = translations[language];

  const updateHistory = (newCount: number) => {
    setHistory(prevHistory => [...prevHistory, newCount].slice(-20)); // Keep last 20 counts
  };

  const handleIncrement = () => {
    setCount(prevCount => {
      const newCount = prevCount + 1;
      updateHistory(newCount);
      return newCount;
    });
    setKey(prev => prev + 1);
  };

  const handleDecrement = () => {
    setCount(prevCount => {
      const newCount = prevCount - 1;
      updateHistory(newCount);
      return newCount;
    });
    setKey(prev => prev + 1);
  };

  const handleAiCheck = async () => {
    setIsThinking(true);
    const result = await checkEpochEndAction(history, count);
    setIsThinking(false);

    if (result.success && result.data) {
      toast({
        title: result.data.isEpochEnd ? t.epochEnd : t.keepGoing,
        description: result.data.reason,
        duration: 5000,
      });
    } else {
      toast({
        title: t.error,
        description: result.error,
        variant: "destructive",
      });
    }
  };
  
  const fontClass = language === 'gu' ? 'font-noto-gujarati' : '';

  return (
    <main className={`flex min-h-screen w-full flex-col items-center justify-center bg-background p-4 ${fontClass}`}>
      <div className="absolute top-4 right-4 flex gap-2">
        <Button variant={language === 'en' ? 'primary' : 'outline'} onClick={() => setLanguage('en')}>English</Button>
        <Button variant={language === 'gu' ? 'primary' : 'outline'} onClick={() => setLanguage('gu')}>ગુજરાતી</Button>
      </div>
      <Card className="w-full max-w-sm shadow-lg border-2 border-primary/10">
        <CardHeader className="text-center">
          <CardTitle className="text-3xl font-bold tracking-tight">{t.title}</CardTitle>
          <CardDescription>{t.description}</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col items-center gap-8">
          <div className="relative h-40 w-40 flex items-center justify-center">
              <span
                  key={key}
                  className="text-8xl font-bold tracking-tighter text-primary animate-in fade-in zoom-in-75 duration-300"
              >
                  {count}
              </span>
          </div>
          <div className="grid grid-cols-2 gap-4 w-full">
            <Button variant="outline" size="lg" className="py-8 text-3xl rounded-full h-24 w-24 mx-auto" onClick={handleDecrement}>
              <span className="sr-only">{t.decrement}</span>
              <Minus className="h-10 w-10" />
            </Button>
            <Button size="lg" className="py-8 text-3xl rounded-full h-24 w-24 mx-auto" onClick={handleIncrement}>
              <span className="sr-only">{t.increment}</span>
              <Plus className="h-10 w-10" />
            </Button>
          </div>
        </CardContent>
        <CardFooter className="flex flex-col gap-4">
          <Button variant="secondary" className="w-full" onClick={handleAiCheck} disabled={isThinking}>
            {isThinking ? (
              <Sparkles className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="mr-2 h-4 w-4" />
            )}
            {isThinking ? t.thinking : t.aiCheck}
          </Button>
        </CardFooter>
      </Card>
      <footer className="mt-8 text-center text-sm text-muted-foreground">
        <p>{t.footer}</p>
      </footer>
    </main>
  );
}
