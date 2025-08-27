
"use client";

import { useState, useEffect, useCallback, useTransition } from "react";
import { Button } from "@/components/ui/button";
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
import { doc, onSnapshot, setDoc, getDoc, runTransaction } from "firebase/firestore";
import { db } from "@/lib/firebase";

const COUNTER_ID = "global_counter";

export default function Home() {
  const [count, setCount] = useState<number | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const [key, setKey] = useState(0);
  const [inputValue, setInputValue] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  const isMutating = isUpdating || isPending;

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
        // If the document doesn't exist, create it.
        setDoc(docRef, { value: 0 });
      }
    });

    // Cleanup subscription on unmount
    return () => unsubscribe();
  }, []);

  const updateCountInDb = useCallback(async (newCount: number | ((prev: number) => number)) => {
    if (isMutating) return;
    setIsUpdating(true);
    const docRef = doc(db, "counters", COUNTER_ID);
    try {
      if (typeof newCount === 'function') {
        await runTransaction(db, async (transaction) => {
          const docSnap = await transaction.get(docRef);
          let prevCount = 0;
          if (docSnap.exists()) {
            prevCount = docSnap.data().value;
          }
          const nextCount = newCount(prevCount);
          transaction.set(docRef, { value: nextCount });
        });
      } else {
        await setDoc(docRef, { value: newCount });
      }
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
    <main className="flex min-h-screen w-full flex-col items-center justify-center bg-background p-4">
      <Card className="w-full max-w-sm shadow-lg">
        <CardHeader className="flex flex-row items-center justify-between">
          <div className="text-center">
            <CardTitle className="text-3xl font-bold tracking-tight">Cloud Counter</CardTitle>
            <CardDescription>The count is synced in real-time.</CardDescription>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="ghost" size="icon">
                <Settings className="h-6 w-6" />
                <span className="sr-only">Settings</span>
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>Manual Entry</DialogTitle>
                <DialogDescription>
                  Add a value to the current count or set it to a new value.
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="manual-value" className="text-right">
                    Value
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
                  Add to Count
                </Button>
                <Button onClick={handleManualSet} disabled={isMutating || !inputValue}>
                  {isMutating ? <LoaderCircle className="mr-2 h-4 w-4 animate-spin" /> : null}
                  Set Count
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </CardHeader>
        <CardContent className="flex flex-col items-center gap-8">
          <div className="relative h-40 w-40 flex items-center justify-center">
            {count === null ? (
              <LoaderCircle className="h-16 w-16 animate-spin text-primary" />
            ) : (
              <span
                key={key}
                className="text-8xl font-bold tracking-tighter text-primary animate-in fade-in zoom-in-75 duration-300"
              >
                {new Intl.NumberFormat().format(count)}
              </span>
            )}
          </div>
          <div className="grid grid-cols-2 gap-4 w-full">
            <Button
              variant="outline"
              size="lg"
              className="py-8 text-3xl rounded-full h-24 w-24 mx-auto"
              onClick={handleDecrement}
              disabled={isMutating || count === null || count <= 0}
            >
              <span className="sr-only">Decrement</span>
              {isMutating && count !== null ? <LoaderCircle className="h-10 w-10 animate-spin" /> : <Minus className="h-10 w-10" />}
            </Button>
            <Button
              size="lg"
              className="py-8 text-3xl rounded-full h-24 w-24 mx-auto"
              onClick={handleIncrement}
              disabled={isMutating || count === null}
            >
              <span className="sr-only">Increment</span>
              {isMutating && count !== null ? <LoaderCircle className="h-10 w-10 animate-spin" /> : <Plus className="h-10 w-10" />}
            </Button>
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
