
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
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
  } from "@/components/ui/alert-dialog"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Minus, Plus, Settings, LoaderCircle, Users, AlertCircle, Undo2, LogIn, LogOut, Edit, CalendarIcon, ChevronDown } from "lucide-react";
import { doc, onSnapshot, setDoc, runTransaction, collection, addDoc, serverTimestamp, query, orderBy, limit, deleteDoc, Timestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { cn } from "@/lib/utils";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useToast } from "@/hooks/use-toast";
import { Toaster } from "@/components/ui/toaster";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { format } from "date-fns";


const COUNTER_ID = "global_counter";
const TARGET_COUNT = 5100000;
const ADMIN_USERNAME = "Haldarva";
const ADMIN_PASSWORD = "Haldarva@123";

interface ManualEntry {
  id: string;
  name: string;
  value: number;
  timestamp: {
    seconds: number;
    nanoseconds: number;
  } | null;
}

const translations = {
  en: {
    title: "Mission 51 lakhs Durud Sharif",
    salawat: "اللَّهُمَّ صَلِّ عَلَىٰ سَیِّدِنَا مُحَمَّدٍ النَّبِيِّ الْأُمِّيِّ وَعَلَىٰ آلِهِ وَصَحْبِهِ وَسَلِّمْ",
    description: "",
    settings: "Admin Actions",
    manualEntry: "Manual Entry",
    manualEntryDescription: "Add a new value to the current count.",
    setCountTitle: "Set Total Count",
    setCountDescription: "Set the counter to a specific value without logging in 'Last Updates'.",
    valueLabel: "Value",
    nameLabel: "Name",
    dateLabel: "Date",
    addToCount: "Add to Count",
    setCount: "Set Count",
    decrement: "Decrement",
    increment: "Increment",
    loading: "Loading...",
    targetValue: "Target Value",
    remaining: "Remaining",
    recentEntries: "Last Updates",
    added: "added",
    revert: "Revert",
    revertConfirmTitle: "Are you sure?",
    revertConfirmDescription: "This will subtract {value} from the total count. This action cannot be undone.",
    cancel: "Cancel",
    continue: "Continue",
    revertSuccess: "Entry reverted successfully.",
    revertError: "Failed to revert entry.",
    errorTitle: "Connection Error",
    errorDescription: "Could not connect to the database. Please check Firestore security rules and internet connection.",
    adminLogin: "Admin Login",
    logout: "Logout",
    usernameLabel: "Username",
    passwordLabel: "Password",
    login: "Login",
    loginError: "Invalid username or password.",
    authRequired: "You must be logged in to make changes.",
    total: "Total",
  },
  gu: {
    title: "મિશન 51 લાખ દુરૂદ શરીફ",
    salawat: "اللَّهُمَّ صَلِّ عَلَىٰ سَیِّدِنَا مُحَمَّدٍ النَّبِيِّ الْأُمِّيِّ وَعَلَىٰ آلِهِ وَصَحْبِهِ وَسَلِّمْ",
    description: "",
    settings: "એડમિન ક્રિયાઓ",
    manualEntry: "મેન્યુઅલ એન્ટ્રી",
    manualEntryDescription: "વર્તમાન ગણતરીમાં નવું મૂલ્ય ઉમેરો.",
    setCountTitle: "કુલ ગણતરી સેટ કરો",
    setCountDescription: "'છેલ્લા અપડેટ્સ'માં લૉગ કર્યા વિના કાઉન્ટરને ચોક્કસ મૂલ્ય પર સેટ કરો.",
    valueLabel: "મૂલ્ય",
    nameLabel: "નામ",
    dateLabel: "તારીખ",
    addToCount: "ગણતરીમાં ઉમેરો",
    setCount: "ગણતરી સેટ કરો",
    decrement: "ઘટાડો",
    increment: "વધારો",
    loading: "લોડ કરી રહ્યું છે...",
    targetValue: "લક્ષ્ય મૂલ્ય",
    remaining: "બાકી",
    recentEntries: "છેલ્લા અપડેટ્સ",
    added: "ઉમેર્યું",
    revert: "પૂર્વવત્ કરો",
    revertConfirmTitle: "તમે ખાતરી કરો છો?",
    revertConfirmDescription: "આ કુલ ગણતરીમાંથી {value} બાદ કરશે. આ ક્રિયા પૂર્વવત્ કરી શકાતી નથી.",
    cancel: "રદ કરો",
    continue: "ચાલુ રાખો",
    revertSuccess: "એન્ટ્રી સફળતાપૂર્વક પૂર્વવત્ કરવામાં આવી.",
    revertError: "એન્ટ્રી પૂર્વવત્ કરવામાં નિષ્ફળ.",
    errorTitle: "કનેક્શન ભૂલ",
    errorDescription: "ડેટાબેઝ સાથે કનેક્ટ થઈ શક્યું નથી. કૃપા કરીને ફાયરસ્ટોર સુરક્ષા નિયમો અને ઇન્ટરનેટ કનેક્શન તપાસો.",
    adminLogin: "એડમિન લોગિન",
    logout: "લોગઆઉટ",
    usernameLabel: "વપરાશકર્તા નામ",
    passwordLabel: "પાસવર્ડ",
    login: "લોગિન",
    loginError: "અમાન્ય વપરાશકર્તા નામ અથવા પાસવર્ડ.",
    authRequired: "ફેરફારો કરવા માટે તમારે લોગ ઇન કરવું આવશ્યક છે.",
    total: "કુલ",
  },
};

export default function Home() {
  const [count, setCount] = useState<number | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const [key, setKey] = useState(0);
  const [inputValue, setInputValue] = useState("");
  const [nameValue, setNameValue] = useState("Admin");
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const [isAddEntryOpen, setIsAddEntryOpen] = useState(false);
  const [isSetCountOpen, setIsSetCountOpen] = useState(false);
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [language, setLanguage] = useState<"en" | "gu">("en");
  const [recentEntries, setRecentEntries] = useState<ManualEntry[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [openCollapsibles, setOpenCollapsibles] = useState<Record<string, boolean>>({});
  const { toast } = useToast();
  
  const t = translations[language];
  const numberFormatter = new Intl.NumberFormat(language === 'gu' ? 'gu-IN' : 'en-US');

  const handleLogin = () => {
    if (username === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
      setIsLoggedIn(true);
      setIsLoginOpen(false);
      setUsername("");
      setPassword("");
    } else {
      toast({ title: t.loginError, variant: "destructive" });
    }
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
  };

  useEffect(() => {
    const docRef = doc(db, "counters", COUNTER_ID);
    const unsubscribe = onSnapshot(docRef,
      (docSnap) => {
        setError(null);
        if (docSnap.exists()) {
          const newCount = docSnap.data().value;
          setCount(newCount);
          startTransition(() => {
            setKey(prev => prev + 1);
          });
        } else {
           setDoc(docRef, { value: 0 }).catch(e => {
              console.error("Failed to initialize counter:", e);
              setError(t.errorDescription);
           });
        }
      },
      (err) => {
        console.error("Error listening to counter:", err);
        setError(t.errorDescription);
        setCount(0);
      }
    );
    return () => unsubscribe();
  }, [t.errorDescription]);

  useEffect(() => {
    const entriesRef = collection(db, "counters", COUNTER_ID, "manual_entries");
    const q = query(entriesRef, orderBy("timestamp", "desc"), limit(100)); // Fetch more entries
    const unsubscribe = onSnapshot(q,
      (querySnapshot) => {
        const entries: ManualEntry[] = [];
        querySnapshot.forEach((doc) => {
          const data = doc.data();
          // Filter out simple increments
          if(data.value !== 1 || data.name !== 'Increment') {
             entries.push({ id: doc.id, ...data } as ManualEntry);
          }
        });
        setRecentEntries(entries);
      },
      (err) => {
        console.error("Error listening to manual entries:", err);
        setRecentEntries([]);
      }
    );
    return () => unsubscribe();
  }, []);

  const updateCountInDb = useCallback(async (newCount: number | ((prev: number) => number), entry?: {name: string, value: number, date?: Date}) => {
    if (isUpdating || isPending) {
        return;
    }
    if (!isLoggedIn) {
        toast({ title: t.authRequired, variant: "destructive"});
        return;
    }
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

      if (entry) {
        const entriesRef = collection(db, "counters", COUNter_ID, "manual_entries");
        const { date, ...restOfEntry } = entry;
        const timestamp = date ? Timestamp.fromDate(date) : serverTimestamp();
        await addDoc(entriesRef, { ...restOfEntry, timestamp });
      }

    } catch (e) {
      console.error("Failed to update count:", e);
      toast({ title: t.errorDescription, variant: "destructive" });
    } finally {
      setIsUpdating(false);
      setInputValue("");
      setIsAddEntryOpen(false);
      setIsSetCountOpen(false);
    }
  }, [isUpdating, isPending, isLoggedIn, t.authRequired, t.errorDescription, toast]);

  const handleIncrement = () => {
    updateCountInDb(prev => prev + 1, { name: 'Increment', value: 1 });
  };

  const handleDecrement = () => {
    if ((count ?? 0) <= 0) return;
    updateCountInDb(prev => prev - 1);
  };

  const handleManualAdd = () => {
    const valueToAdd = parseInt(inputValue, 10);
    const name = nameValue.trim() || "Admin";
    const date = selectedDate || new Date();
    if (!isNaN(valueToAdd)) {
      updateCountInDb(prev => prev + valueToAdd, { name, value: valueToAdd, date });
    }
  };

  const handleManualSet = () => {
    const valueToSet = parseInt(inputValue, 10);
    if (!isNaN(valueToSet)) {
      updateCountInDb(valueToSet);
    }
  };

  const handleRevertEntry = async (entry: ManualEntry) => {
    if (isUpdating || isPending) return;
    if (!isLoggedIn) {
        toast({ title: t.authRequired, variant: "destructive"});
        return;
    };
    setIsUpdating(true);
    const counterDocRef = doc(db, "counters", COUNTER_ID);
    const entryDocRef = doc(db, "counters", COUNTER_ID, "manual_entries", entry.id);
  
    try {
      await runTransaction(db, async (transaction) => {
        const counterDoc = await transaction.get(counterDocRef);
        if (!counterDoc.exists()) {
          throw "Counter document does not exist!";
        }
        const currentCount = counterDoc.data().value;
        const newCount = currentCount - entry.value;
        transaction.update(counterDocRef, { value: newCount });
        transaction.delete(entryDocRef);
      });
      toast({ title: t.revertSuccess, variant: "default" });
    } catch (e) {
      console.error("Failed to revert entry:", e);
      toast({ title: t.revertError, variant: "destructive" });
    } finally {
      setIsUpdating(false);
    }
  };

  const formatTimeAgo = (timestamp: ManualEntry['timestamp']) => {
    if (!timestamp) return '';
    const date = new Date(timestamp.seconds * 1000);
    const now = new Date();
    const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    let interval = seconds / 31536000;
    if (interval > 1) return `${Math.floor(interval)}y ago`;
    interval = seconds / 2592000;
    if (interval > 1) return `${Math.floor(interval)}mo ago`;
    interval = seconds / 86400;
    if (interval > 1) return `${Math.floor(interval)}d ago`;
    interval = seconds / 3600;
    if (interval > 1) return `${Math.floor(interval)}h ago`;
    interval = seconds / 60;
    if (interval > 1) return `${Math.floor(interval)}m ago`;
    return `${Math.floor(seconds)}s ago`;
  };

  const groupEntriesByDate = (entries: ManualEntry[]) => {
    const grouped = entries.reduce((acc, entry) => {
      if (!entry.timestamp) return acc;
      const date = new Date(entry.timestamp.seconds * 1000).toLocaleDateString(language === 'gu' ? 'gu-IN' : 'en-CA', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
      if (!acc[date]) {
        acc[date] = [];
      }
      acc[date].push(entry);
      return acc;
    }, {} as Record<string, ManualEntry[]>);

    // Initialize collapsibles state
    const initialOpenState: Record<string, boolean> = {};
    Object.keys(grouped).forEach(date => {
        initialOpenState[date] = openCollapsibles[date] ?? true; // Default to open
    });
    // Check if we need to update the state
    if (Object.keys(initialOpenState).length !== Object.keys(openCollapsibles).length || 
        Object.keys(initialOpenState).some(key => initialOpenState[key] !== openCollapsibles[key])) {
      // Use a timeout to avoid being in the middle of a render
      setTimeout(() => setOpenCollapsibles(initialOpenState), 0);
    }

    return grouped;
  };
  
  const isMutating = isUpdating || isPending;
  const remainingCount = count !== null ? Math.max(0, TARGET_COUNT - count) : null;
  const groupedEntries = groupEntriesByDate(recentEntries);

  return (
    <>
    <Toaster />
    <main className="relative flex min-h-screen w-full flex-col items-center justify-center p-4 bg-gray-50">
      <Card className="w-full max-w-md shadow-lg">
        <CardHeader className="flex flex-col gap-2">
          <div className="flex flex-row items-start justify-between">
            <div className={cn("text-center w-full", language === 'gu' && 'font-noto-gujarati')}>
              <CardTitle className="text-3xl font-bold tracking-tight">{t.title}</CardTitle>
              <CardDescription className="text-lg mt-1">{t.salawat}</CardDescription>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 items-center pt-4">
            <Button variant={language === 'en' ? 'default' : 'outline'} onClick={() => setLanguage('en')}>English</Button>
            <Button variant={language === 'gu' ? 'default' : 'outline'} onClick={() => setLanguage('gu')} className="font-noto-gujarati">ગુજરાતી</Button>
             <div className="flex-grow" />
             {isLoggedIn ? (
                <>
                <Dialog open={isAddEntryOpen} onOpenChange={setIsAddEntryOpen}>
                  <DialogTrigger asChild>
                      <Button variant="outline" size="sm">
                          <Plus className="h-4 w-4" />
                          <span className="ml-2 hidden sm:inline">{t.manualEntry}</span>
                      </Button>
                  </DialogTrigger>
                  <DialogContent className={cn("sm:max-w-[425px]", language === 'gu' && 'font-noto-gujarati')}>
                      <DialogHeader>
                      <DialogTitle>{t.manualEntry}</DialogTitle>
                      <DialogDescription>{t.manualEntryDescription}</DialogDescription>
                      </DialogHeader>
                      <div className="grid gap-4 py-4">
                      <div className="grid grid-cols-4 items-center gap-4">
                          <Label htmlFor="manual-name" className="text-right">{t.nameLabel}</Label>
                          <Input id="manual-name" value={nameValue} onChange={(e) => setNameValue(e.target.value)} className="col-span-3" placeholder="e.g. Admin" disabled={isMutating} />
                      </div>
                      <div className="grid grid-cols-4 items-center gap-4">
                          <Label htmlFor="manual-value" className="text-right">{t.valueLabel}</Label>
                          <Input id="manual-value" type="number" value={inputValue} onChange={(e) => setInputValue(e.target.value)} className="col-span-3" placeholder="e.g. 1000" disabled={isMutating} />
                      </div>
                      <div className="grid grid-cols-4 items-center gap-4">
                          <Label htmlFor="manual-date" className="text-right">{t.dateLabel}</Label>
                          <Popover>
                              <PopoverTrigger asChild>
                                  <Button
                                  variant={"outline"}
                                  className={cn(
                                      "col-span-3 justify-start text-left font-normal",
                                      !selectedDate && "text-muted-foreground"
                                  )}
                                  >
                                  <CalendarIcon className="mr-2 h-4 w-4" />
                                  {selectedDate ? format(selectedDate, "PPP") : <span>Pick a date</span>}
                                  </Button>
                              </PopoverTrigger>
                              <PopoverContent className="w-auto p-0">
                                  <Calendar
                                  mode="single"
                                  selected={selectedDate}
                                  onSelect={setSelectedDate}
                                  initialFocus
                                  />
                              </PopoverContent>
                          </Popover>
                      </div>
                      </div>
                      <DialogFooter>
                      <Button onClick={handleManualAdd} disabled={isMutating || !inputValue}>
                          {isMutating ? <LoaderCircle className="mr-2 h-4 w-4 animate-spin" /> : null}
                          {t.addToCount}
                      </Button>
                      </DialogFooter>
                  </DialogContent>
                </Dialog>

                <Dialog open={isSetCountOpen} onOpenChange={setIsSetCountOpen}>
                    <DialogTrigger asChild>
                        <Button variant="outline" size="sm">
                            <Edit className="h-4 w-4" />
                            <span className="ml-2 hidden sm:inline">{t.setCount}</span>
                        </Button>
                    </DialogTrigger>
                    <DialogContent className={cn("sm:max-w-[425px]", language === 'gu' && 'font-noto-gujarati')}>
                        <DialogHeader>
                        <DialogTitle>{t.setCountTitle}</DialogTitle>
                        <DialogDescription>{t.setCountDescription}</DialogDescription>
                        </DialogHeader>
                        <div className="grid gap-4 py-4">
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="set-value" className="text-right">{t.valueLabel}</Label>
                            <Input id="set-value" type="number" value={inputValue} onChange={(e) => setInputValue(e.target.value)} className="col-span-3" placeholder="e.g. 50000" disabled={isMutating} />
                        </div>
                        </div>
                        <DialogFooter>
                        <Button onClick={handleManualSet} disabled={isMutating || !inputValue}>
                            {isMutating ? <LoaderCircle className="mr-2 h-4 w-4 animate-spin" /> : null}
                            {t.setCount}
                        </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>

                <Button variant="outline" size="sm" onClick={handleLogout}>
                    <LogOut className="h-4 w-4" />
                    <span className="ml-2 hidden sm:inline">{t.logout}</span>
                </Button>
                </>
                ) : (
                <Dialog open={isLoginOpen} onOpenChange={setIsLoginOpen}>
                    <DialogTrigger asChild>
                        <Button variant="outline" size="sm">
                            <LogIn className="h-4 w-4" />
                            <span className="ml-2">{t.adminLogin}</span>
                        </Button>
                    </DialogTrigger>
                    <DialogContent className={cn("sm:max-w-[425px]", language === 'gu' && 'font-noto-gujarati')}>
                        <DialogHeader>
                            <DialogTitle>{t.adminLogin}</DialogTitle>
                        </DialogHeader>
                        <div className="grid gap-4 py-4">
                            <div className="grid grid-cols-4 items-center gap-4">
                                <Label htmlFor="username">{t.usernameLabel}</Label>
                                <Input
                                    id="username"
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    className="col-span-3"
                                />
                            </div>
                            <div className="grid grid-cols-4 items-center gap-4">
                                <Label htmlFor="password">{t.passwordLabel}</Label>
                                <Input
                                    id="password"
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="col-span-3"
                                />
                            </div>
                        </div>
                        <DialogFooter>
                            <Button onClick={handleLogin}>{t.login}</Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            )}
          </div>
           {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>{t.errorTitle}</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
        </CardHeader>
        <CardContent className="flex flex-col items-center gap-8">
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
          <div className="relative w-full flex items-center justify-center">
            {count === null ? (
              <LoaderCircle className="h-16 w-16 animate-spin text-primary" />
            ) : (
              <span
                key={key}
                className={cn(
                    "text-6xl md:text-7xl font-bold tracking-tighter text-primary animate-in fade-in zoom-in-75 duration-300",
                    language === 'gu' && 'font-noto-gujarati'
                )}
              >
                {numberFormatter.format(count ?? 0)}
              </span>
            )}
          </div>

          {isLoggedIn && (
            <div className="grid grid-cols-2 gap-4 w-full">
              <Button
                variant="outline"
                size="lg"
                className="py-8 text-3xl rounded-full h-24 w-24 mx-auto"
                onClick={handleDecrement}
                disabled={isMutating || count === null || count <= 0 || !!error}
              >
                <span className="sr-only">{t.decrement}</span>
                {isUpdating && count !== null ? <LoaderCircle className="h-10 w-10 animate-spin" /> : <Minus className="h-10 w-10" />}
              </Button>
              <Button
                size="lg"
                className="py-8 text-3xl rounded-full h-24 w-24 mx-auto"
                onClick={handleIncrement}
                disabled={isMutating || count === null || !!error}
              >
                <span className="sr-only">{t.increment}</span>
                {isUpdating && count !== null ? <LoaderCircle className="h-10 w-10 animate-spin" /> : <Plus className="h-10 w-10" />}
              </Button>
            </div>
          )}
        </CardContent>
        {recentEntries.length > 0 && (
          <CardFooter className="flex-col items-start gap-4">
            <Separator />
            <div className={cn("w-full space-y-2", language === 'gu' && 'font-noto-gujarati')}>
                <h3 className="text-md font-medium flex items-center gap-2">
                    <Users className="h-4 w-4 text-muted-foreground"/>
                    {t.recentEntries}
                </h3>
                <ScrollArea className="h-[24rem] w-full rounded-md border p-2">
                    <div className="space-y-4">
                        {Object.entries(groupedEntries).map(([date, entries]) => {
                           const dailyTotal = entries.reduce((sum, entry) => sum + entry.value, 0);
                           return (
                            <Collapsible
                                key={date}
                                open={openCollapsibles[date]}
                                onOpenChange={(isOpen) => setOpenCollapsibles(prev => ({ ...prev, [date]: isOpen }))}
                                className="space-y-2"
                            >
                                <CollapsibleTrigger className="w-full">
                                    <div className="text-sm font-semibold text-muted-foreground p-2 flex justify-between items-center rounded-md hover:bg-gray-100 w-full">
                                      <div className="flex items-center gap-2">
                                        <ChevronDown className={cn("h-4 w-4 transition-transform", openCollapsibles[date] && "rotate-180")} />
                                        <span>{date}</span>
                                      </div>
                                      <span className={cn("font-bold", language === 'gu' && 'font-noto-gujarati')}>{t.total}: {numberFormatter.format(dailyTotal)}</span>
                                    </div>
                                </CollapsibleTrigger>
                                <CollapsibleContent>
                                    <div className="space-y-1 pl-6">
                                        {entries.map((entry) => (
                                            <div key={entry.id} className="text-sm flex justify-between items-center p-1 rounded-md">
                                                <div className={cn("flex items-center gap-2", language === 'gu' && 'font-noto-gujarati')}>
                                                    <span className="font-semibold w-24 text-right">{numberFormatter.format(entry.value)}</span>
                                                    <span className="text-muted-foreground">{entry.name}</span>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                <span className="text-xs text-muted-foreground">{formatTimeAgo(entry.timestamp)}</span>
                                                {isLoggedIn && (
                                                <AlertDialog>
                                                    <AlertDialogTrigger asChild>
                                                        <Button variant="ghost" size="icon" className="h-6 w-6" disabled={isMutating}>
                                                            <Undo2 className="h-4 w-4 text-destructive" />
                                                        </Button>
                                                    </AlertDialogTrigger>
                                                    <AlertDialogContent className={cn(language === 'gu' && 'font-noto-gujarati')}>
                                                        <AlertDialogHeader>
                                                        <AlertDialogTitle>{t.revertConfirmTitle}</AlertDialogTitle>
                                                        <AlertDialogDescription>
                                                            {t.revertConfirmDescription.replace('{value}', numberFormatter.format(entry.value))}
                                                        </AlertDialogDescription>
                                                        </AlertDialogHeader>
                                                        <AlertDialogFooter>
                                                        <AlertDialogCancel>{t.cancel}</AlertDialogCancel>
                                                        <AlertDialogAction onClick={() => handleRevertEntry(entry)} className="bg-destructive hover:bg-destructive/90">{t.continue}</AlertDialogAction>
                                                        </AlertDialogFooter>
                                                    </AlertDialogContent>
                                                </AlertDialog>
                                                )}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </CollapsibleContent>
                            </Collapsible>
                           )
                        })}
                    </div>
                </ScrollArea>
            </div>
          </CardFooter>
        )}
      </Card>
    </main>
    </>
  );
}
