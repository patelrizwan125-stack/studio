
"use client";

import { useState, useEffect, useCallback, useTransition } from "react";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Minus, Plus, Settings, LoaderCircle } from "lucide-react";
import { doc, onSnapshot, setDoc, runTransaction } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { cn } from "@/lib/utils";

const COUNTER_ID = "global_counter";
const TARGET_COUNT = 5100000;

const translations = {
  en: {
    title: "Mission 51 lakhs Durud Sharif",
    description: "The count is synced in real-time.",
    settings: "Settings",
    manualEntry: "Manual Entry",
    manualEntryDescription: "Add a value to the current count or set it to a new value.",
    valueLabel: "Value",
    addToCount: "Add to Count",
    setCount: "Set Count",
    decrement: "Decrement",
    increment: "Increment",
    loading: "Loading...",
    targetValue: "Target Value",
    remaining: "Remaining",
  },
  gu: {
    title: "મિશન 51 લાખ દુરૂદ શરીફ",
    description: "ગણતરી રીઅલ-ટાઇમમાં સિંક થાય છે.",
    settings: "સેટિંગ્સ",
    manualEntry: "મેન્યુઅલ એન્ટ્રી",
    manualEntryDescription: "વર્તમાન ગણતરીમાં મૂલ્ય ઉમેરો અથવા તેને નવા મૂલ્ય પર સેટ કરો.",
    valueLabel: "મૂલ્ય",
    addToCount: "ગણતરીમાં ઉમેરો",
    setCount: "ગણતરી સેટ કરો",
    decrement: "ઘટાડો",
    increment: "વધારો",
    loading: "લોડ કરી રહ્યું છે...",
    targetValue: "લક્ષ્ય મૂલ્ય",
    remaining: "બાકી",
  },
};

export default function Home() {
  const [count, setCount] = useState<number | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const [key, setKey] = useState(0);
  const [inputValue, setInputValue] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [language, setLanguage] = useState<"en" | "gu">("en");

  const t = translations[language];
  const isMutating = isUpdating || isPending;
  const remainingCount = count !== null ? Math.max(0, TARGET_COUNT - count) : null;
  const numberFormatter = new Intl.NumberFormat(language === 'gu' ? 'gu-IN' : 'en-US', { numberingSystem: language === 'gu' ? 'gujr' : 'latn' });

  useEffect(() => {
    const docRef = doc(db, "counters", COUNTER_ID);
    const unsubscribe = onSnapshot(docRef, (docSnap) => {
      if (docSnap.exists()) {
        const newCount = docSnap.data().value;
        setCount(newCount);
        startTransition(() => {
          setKey(prev => prev + 1);
        });
      } else {
        // Doc doesn't exist, so create it.
        setDoc(docRef, { value: 0 });
      }
    });
    return () => unsubscribe();
  }, []);

  const updateCountInDb = useCallback(async (newCount: number | ((prev: number) => number)) => {
    if (isMutating) return;
    setIsUpdating(true);
    const docRef = doc(db, "counters", COUNTER_ID);
    try {
       await runTransaction(db, async (transaction) => {
        const docSnap = await transaction.get(docRef);
        let prevCount = 0;
        if (docSnap.exists()) {
          prevCount = docSnap.data().value;
        }
        const nextCount = typeof newCount === 'function' ? newCount(prevCount) : newCount;
        transaction.set(docRef, { value: nextCount }, { merge: true });
      });
    } catch (error) {
      console.error("Failed to update count:", error);
    } finally {
      setIsUpdating(false);
    }
  }, [isMutating]);

  const handleIncrement = () => {
    updateCountInDb(prev => prev + 1);
  };

  const handleDecrement = () => {
    if ((count ?? 0) <= 0) return;
    updateCountInDb(prev => prev - 1);
  };

  const handleManualAdd = () => {
    const valueToAdd = parseInt(inputValue, 10);
    if (!isNaN(valueToAdd)) {
      updateCountInDb(prev => prev + valueToAdd);
      setInputValue("");
    }
  };

  const handleManualSet = () => {
    const valueToSet = parseInt(inputValue, 10);
    if (!isNaN(valueToSet)) {
      updateCountInDb(valueToSet);
      setInputValue("");
    }
  };


  return (
    <main className="relative flex min-h-screen w-full flex-col items-center justify-center p-4">
       <Image
          src="https://picsum.photos/1920/1080"
          alt="Madina Sharif"
          fill
          className="object-cover -z-10 brightness-50"
          data-ai-hint="green dome"
        />
      <Card className="w-full max-w-sm shadow-lg bg-card/80 backdrop-blur-sm">
        <CardHeader className="flex flex-col gap-4">
          <div className="flex flex-row items-center justify-between">
            <div className={cn(language === 'gu' && 'font-noto-gujarati')}>
              <CardTitle className="text-3xl font-bold tracking-tight">{t.title}</CardTitle>
              <CardDescription>{t.description}</CardDescription>
            </div>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button variant="ghost" size="icon">
                  <Settings className="h-6 w-6" />
                  <span className="sr-only">{t.settings}</span>
                </Button>
              </DialogTrigger>
              <DialogContent className={cn("sm:max-w-[425px]", language === 'gu' && 'font-noto-gujarati')}>
                <DialogHeader>
                  <DialogTitle>{t.manualEntry}</DialogTitle>
                  <DialogDescription>
                    {t.manualEntryDescription}
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="manual-value" className="text-right">
                      {t.valueLabel}
                    </Label>
                    <Input
                      id="manual-value"
                      type="number"
                      value={inputValue}
                      onChange={(e) => setInputValue(e.target.value)}
                      className="col-span-3"
                      disabled={isMutating}
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={handleManualAdd} disabled={isMutating || !inputValue}>
                    {isMutating ? <LoaderCircle className="mr-2 h-4 w-4 animate-spin" /> : null}
                    {t.addToCount}
                  </Button>
                  <Button onClick={handleManualSet} disabled={isMutating || !inputValue}>
                    {isMutating ? <LoaderCircle className="mr-2 h-4 w-4 animate-spin" /> : null}
                    {t.setCount}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
          <div className="flex gap-2">
            <Button variant={language === 'en' ? 'default' : 'outline'} onClick={() => setLanguage('en')}>English</Button>
            <Button variant={language === 'gu' ? 'default' : 'outline'} onClick={() => setLanguage('gu')} className="font-noto-gujarati">ગુજરાતી</Button>
          </div>
        </CardHeader>
        <CardContent className="flex flex-col items-center gap-8">
          <div className="relative w-full flex items-center justify-center">
            {count === null ? (
              <LoaderCircle className="h-16 w-16 animate-spin text-primary" />
            ) : (
              <span
                key={key}
                className="text-6xl md:text-7xl font-bold tracking-tighter text-primary animate-in fade-in zoom-in-75 duration-300"
              >
                {numberFormatter.format(count)}
              </span>
            )}
          </div>

          <div className={cn("grid grid-cols-2 gap-4 w-full text-center", language === 'gu' && 'font-noto-gujarati')}>
            <div>
              <p className="text-sm text-muted-foreground">{t.targetValue}</p>
              <p className="text-2xl font-bold">{numberFormatter.format(TARGET_COUNT)}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">{t.remaining}</p>
              <p className="text-2xl font-bold">{remainingCount !== null ? numberFormatter.format(remainingCount) : '...'}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 w-full">
            <Button
              variant="outline"
              size="lg"
              className="py-8 text-3xl rounded-full h-24 w-24 mx-auto"
              onClick={handleDecrement}
              disabled={isMutating || count === null || count <= 0}
            >
              <span className="sr-only">{t.decrement}</span>
              {isMutating && count !== null ? <LoaderCircle className="h-10 w-10 animate-spin" /> : <Minus className="h-10 w-10" />}
            </Button>
            <Button
              size="lg"
              className="py-8 text-3xl rounded-full h-24 w-24 mx-auto"
              onClick={handleIncrement}
              disabled={isMutating || count === null}
            >
              <span className="sr-only">{t.increment}</span>
              {isMutating && count !== null ? <LoaderCircle className="h-10 w-10 animate-spin" /> : <Plus className="h-10 w-10" />}
            </Button>
          </div>
        </CardContent>
      </Card>
    </main>
  );

    