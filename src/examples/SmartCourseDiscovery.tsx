"use client";

import React, { useState } from "react";
import { useNetworkStatus } from "@/hooks/useNetworkStatus";
import { Sparkles, Search, CloudOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function SmartCourseDiscovery() {
  const { isOnline } = useNetworkStatus();
  
  // AI State
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResults, setAiResults] = useState<string[]>([]);
  const [aiPrompt, setAiPrompt] = useState("");

  // Manual Fallback State
  const [manualQuery, setManualQuery] = useState("");
  const [manualResults, setManualResults] = useState<string[]>([]);

  // Simulate an AI call via Genkit
  const runAiDiscovery = async () => {
    if (!isOnline) return;
    setAiLoading(true);
    try {
      // Simulate Genkit AI network call
      await new Promise(resolve => setTimeout(resolve, 1500));
      setAiResults(["BSc Computer Science - MIT", "MSc Software Engineering - Stanford"]);
    } catch (error) {
      console.error("AI matching failed", error);
    } finally {
      setAiLoading(false);
    }
  };

  // Simulate a manual search
  const runManualSearch = () => {
    setManualResults([`Manual Result for "${manualQuery}"`]);
  };

  return (
    <div className="p-6 bg-surface-container rounded-[24px] max-w-2xl mx-auto shadow-sm">
      <h2 className="text-xl font-bold tracking-tight mb-4">Course Discovery</h2>

      {/* 
        Graceful Degradation:
        If the network is online, we show the Genkit AI interface.
        If the network is offline, we downgrade to the manual standard search interface.
      */}
      {isOnline ? (
        <div className="flex flex-col gap-4 animate-in fade-in">
          <div className="flex items-center gap-3 p-4 bg-primary-container text-on-primary-container rounded-2xl">
            <Sparkles className="w-5 h-5 text-primary" />
            <span className="font-semibold text-sm">AI Smart Matcher Enabled</span>
          </div>
          
          <div className="flex gap-2">
            <Input 
              value={aiPrompt}
              onChange={(e) => setAiPrompt(e.target.value)}
              placeholder="e.g. 'I want to study tech in the US with a $50k budget'" 
              className="rounded-full bg-surface"
            />
            <Button onClick={runAiDiscovery} disabled={aiLoading} className="rounded-full px-6">
              {aiLoading ? "Thinking..." : "Discover"}
            </Button>
          </div>

          {aiResults.length > 0 && (
            <ul className="mt-4 space-y-2">
              {aiResults.map((r, i) => (
                <li key={i} className="p-3 bg-surface rounded-xl text-sm font-medium">{r}</li>
              ))}
            </ul>
          )}
        </div>
      ) : (
        <div className="flex flex-col gap-4 animate-in fade-in">
          <div className="flex items-center gap-3 p-4 bg-secondary-container text-on-secondary-container rounded-2xl">
            <CloudOff className="w-5 h-5 text-secondary" />
            <span className="font-semibold text-sm">Offline: Manual Search Active</span>
          </div>

          <div className="flex gap-2">
            <Input 
              value={manualQuery}
              onChange={(e) => setManualQuery(e.target.value)}
              placeholder="Search exact course name..." 
              className="rounded-full bg-surface"
            />
            <Button onClick={runManualSearch} variant="secondary" className="rounded-full px-6">
              <Search className="w-4 h-4 mr-2" />
              Search
            </Button>
          </div>

          {manualResults.length > 0 && (
            <ul className="mt-4 space-y-2">
              {manualResults.map((r, i) => (
                <li key={i} className="p-3 bg-surface rounded-xl text-sm font-medium">{r}</li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
