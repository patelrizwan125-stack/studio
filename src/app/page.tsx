"use client";

import { useState } from "react";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Minus, Plus, RotateCcw, Sparkles } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { checkEpochEndAction } from "./actions";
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
} from "@/components/ui/alert-dialog";

export default function Home() {
  const [count, setCount] = useLocalStorage<number>("tally-count", 0);
  const [history, setHistory] = useLocalStorage<number[]>("tally-history", []);
  const [isThinking, setIsThinking] = useState(false);
  const [key, setKey] = useState(0); // For re-triggering animation
  const { toast } = useToast();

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

  const handleReset = () => {
    setCount(0);
    setHistory([]);
    setKey(prev => prev + 1);
    toast({
      title: "Counter Reset",
      description: "The count has been reset to 0.",
    });
  };

  const handleAiCheck = async () => {
    setIsThinking(true);
    const result = await checkEpochEndAction(history, count);
    setIsThinking(false);

    if (result.success && result.data) {
      toast({
        title: result.data.isEpochEnd ? "Epoch End Reached! 🎉" : "Keep Going!",
        description: result.data.reason,
        duration: 5000,
      });
    } else {
      toast({
        title: "Error",
        description: result.error,
        variant: "destructive",
      });
    }
  };

  return (
    <main className="flex min-h-screen w-full flex-col items-center justify-center bg-background p-4">
      <Card className="w-full max-w-sm shadow-lg border-2 border-primary/10">
        <CardHeader className="text-center">
          <CardTitle className="text-3xl font-bold tracking-tight">Tally Counter</CardTitle>
          <CardDescription>Click the buttons to change the count.</CardDescription>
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
              <span className="sr-only">Decrement</span>
              <Minus className="h-10 w-10" />
            </Button>
            <Button size="lg" className="py-8 text-3xl rounded-full h-24 w-24 mx-auto" onClick={handleIncrement}>
              <span className="sr-only">Increment</span>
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
            {isThinking ? "Thinking..." : "Is this an Epoch End?"}
          </Button>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-destructive">
                <RotateCcw className="mr-2 h-4 w-4" /> Reset Counter
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                <AlertDialogDescription>
                  This action will reset your counter to 0 and clear its history. This cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleReset}>Reset</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </CardFooter>
      </Card>
      <footer className="mt-8 text-center text-sm text-muted-foreground">
        <p>Count is saved in your browser's local storage.</p>
      </footer>
    </main>
  );
}
