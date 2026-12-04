"use client";

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { faqs, supportTopics } from "@/lib/data/content";

export function FaqBoard() {
  return (
    <Tabs defaultValue={supportTopics[0]}>
      <div className="overflow-x-auto">
        <TabsList className="h-auto w-max min-w-full justify-start">
          {supportTopics.map((topic) => (
            <TabsTrigger key={topic} value={topic} className="h-9 px-3">
              {topic}
            </TabsTrigger>
          ))}
        </TabsList>
      </div>
      {supportTopics.map((topic) => (
        <TabsContent key={topic} value={topic} className="pt-4">
          <Accordion type="single" collapsible className="rounded-2xl bg-white/[0.03] px-4 ring-1 ring-white/10">
            {faqs
              .filter((item) => item.category === topic)
              .map((item) => (
                <AccordionItem key={item.question} value={item.question}>
                  <AccordionTrigger className="text-left text-base text-white">{item.question}</AccordionTrigger>
                  <AccordionContent className="text-sm leading-relaxed text-zinc-300">{item.answer}</AccordionContent>
                </AccordionItem>
              ))}
          </Accordion>
        </TabsContent>
      ))}
    </Tabs>
  );
}
