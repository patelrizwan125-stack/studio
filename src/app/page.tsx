
"use client";

import { useState, useEffect } from "react";
import { doc, getDoc, setDoc, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Minus, Plus, Settings } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";

const translations = {
  en: {
    title: "Mission 51 Lakhs Durud Sharif",
    description: "Count is updated in real-time for all users.",
    increment: "Increment",
    decrement: "Decrement",
    settings: "Settings",
    manualUpdateTitle: "Manual Count Update",
    enterNumber: "Enter a number",
    addCount: "Add to Count",
    setCount: "Set Count",
    updateSuccess: "Success",
    updateSuccessDesc: "The count has been updated successfully.",
    updateError: "Error",
    updateErrorDesc: "Could not update the count.",
  },
  gu: {
    title: "મિશન ૫૧ લાખ દુરૂદ શરીફ",
    description: "ગણતરી બધા વપરાશકર્તાઓ માટે વાસ્તવિક સમયમાં અપડેટ થાય છે.",
    increment: "વધારો",
    decrement: "ઘટાડો",
    settings: "સેટિંગ્સ",
    manualUpdateTitle: "મેન્યુઅલ ગણતરી અપડેટ",
    enterNumber: "નંબર દાખલ કરો",
    addCount: "ગણતરીમાં ઉમેરો",
    setCount: "ગણતરી સેટ કરો",
    updateSuccess: "સફળતા",
    updateSuccessDesc: "ગણતરી સફળતાપૂર્વક અપડેટ કરવામાં આવી છે.",
    updateError: "ભૂલ",
    updateErrorDesc: "ગણતરી અપડેટ કરી શકાઈ નથી.",
  },
};

const COUNTER_ID = "global_counter";

export default function Home() {
  const [count, setCount] = useState<number>(0);
  const [manualCount, setManualCount] = useState<string>("");
  const [key, setKey] = useState(0); // For re-triggering animation
  const [language, setLanguage] = useState<'en' | 'gu'>('en');
  const [isUpdating, setIsUpdating] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const { toast } = useToast();

  const t = translations[language];

  // Subscribe to real-time updates from Firestore
  useEffect(() => {
    const docRef = doc(db, "counters", COUNTER_ID);
    const unsubscribe = onSnapshot(docRef, (docSnap) => {
      if (docSnap.exists()) {
        setCount(docSnap.data().value);
      } else {
        // If the document doesn't exist, create it.
        setDoc(docRef, { value: 0 });
      }
    });

    // Cleanup subscription on unmount
    return () => unsubscribe();
  }, []);

  const updateCountInDb = async (newCount: number, showToast: boolean = true) => {
    setIsUpdating(true);
    try {
      const docRef = doc(db, "counters", COUNTER_ID);
      await setDoc(docRef, { value: newCount });
      if (showToast) {
        toast({
            title: t.updateSuccess,
            description: t.updateSuccessDesc,
        });
      }
      setManualCount("");
      return { success: true };
    } catch (error) {
      console.error("Error updating document: ", error);
      if (showToast) {
        toast({
            title: t.updateError,
            description: t.updateErrorDesc,
            variant: "destructive",
        });
      }
      return { success: false, error: "Failed to update count." };
    } finally {
      setIsUpdating(false);
    }
  };


  const handleIncrement = async () => {
    const newCount = count + 1;
    await updateCountInDb(newCount, false);
    setKey(prev => prev + 1);
  };

  const handleDecrement = async () => {
    if (count <= 0) return;
    const newCount = count - 1;
    await updateCountInDb(newCount, false);
    setKey(prev => prev + 1);
  };
  
  const handleAddValue = async () => {
    const valueToAdd = parseInt(manualCount, 10);
    if (!isNaN(valueToAdd)) {
        const newCount = count + valueToAdd;
        await updateCountInDb(newCount);
    }
  };

  const handleSetValue = async () => {
    const valueToSet = parseInt(manualCount, 10);
    if (!isNaN(valueToSet)) {
        await updateCountInDb(valueToSet);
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
            <Button variant="outline" size="lg" className="py-8 text-3xl rounded-full h-24 w-24 mx-auto" onClick={handleDecrement} disabled={isUpdating || count <= 0}>
              <span className="sr-only">{t.decrement}</span>
              <Minus className="h-10 w-10" />
            </Button>
            <Button size="lg" className="py-8 text-3xl rounded-full h-24 w-24 mx-auto" onClick={handleIncrement} disabled={isUpdating}>
              <span className="sr-only">{t.increment}</span>
              <Plus className="h-10 w-10" />
            </Button>
          </div>
        </CardContent>
        <CardFooter>
          <Dialog open={isSettingsOpen} onOpenChange={setIsSettingsOpen}>
            <DialogTrigger asChild>
              <Button variant="ghost" className="w-full">
                <Settings className="mr-2 h-4 w-4" />
                {t.settings}
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>{t.manualUpdateTitle}</DialogTitle>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <Input
                  id="manual-count"
                  type="number"
                  placeholder={t.enterNumber}
                  value={manualCount}
                  onChange={(e) => setManualCount(e.target.value)}
                  disabled={isUpdating}
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button onClick={handleAddValue} disabled={isUpdating || !manualCount}>
                  {isUpdating ? "..." : t.addCount}
                </Button>
                <Button onClick={handleSetValue} disabled={isUpdating || !manualCount}>
                  {isUpdating ? "..." : t.setCount}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </CardFooter>
      </Card>
    </main>
  );
}
