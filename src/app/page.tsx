
"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Minus, Plus } from "lucide-react";

export default function Home() {
  const [count, setCount] = useState<number>(0);
  const [key, setKey] = useState(0); 

  const handleIncrement = () => {
    setCount(prevCount => prevCount + 1);
    setKey(prev => prev + 1);
  };

  const handleDecrement = () => {
    if (count <= 0) return;
    setCount(prevCount => prevCount - 1);
    setKey(prev => prev + 1);
  };

  return (
    <main className="flex min-h-screen w-full flex-col items-center justify-center bg-background p-4">
      <Card className="w-full max-w-sm shadow-lg">
        <CardHeader className="text-center">
          <CardTitle className="text-3xl font-bold tracking-tight">Simple Counter</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col items-center gap-8">
          <div className="relative h-40 w-40 flex items-center justify-center">
              <span
                  key={key}
                  className="text-8xl font-bold tracking-tighter text-primary animate-in fade-in zoom-in-75 duration-300"
              >
                  {new Intl.NumberFormat().format(count)}
              </span>
          </div>
          <div className="grid grid-cols-2 gap-4 w-full">
            <Button variant="outline" size="lg" className="py-8 text-3xl rounded-full h-24 w-24 mx-auto" onClick={handleDecrement} disabled={count <= 0}>
              <span className="sr-only">Decrement</span>
              <Minus className="h-10 w-10" />
            </Button>
            <Button size="lg" className="py-8 text-3xl rounded-full h-24 w-24 mx-auto" onClick={handleIncrement}>
              <span className="sr-only">Increment</span>
              <Plus className="h-10 w-10" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
