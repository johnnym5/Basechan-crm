"use client";

import { useState } from "react";
import { Plus, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { useToast } from "@/hooks/use-toast";

const AVAILABLE_TAGS = [
  "B2B",
  "B2C",
  "TA: 3",
  "SOP PENDING",
  "HIGH PRIORITY",
  "MISSING LOR",
  "VISA AT RISK",
];

export function ApplicationTags({ initialTags = ["B2B"] }: { initialTags?: string[] }) {
  const [tags, setTags] = useState<string[]>(initialTags);
  const [open, setOpen] = useState(false);
  const { toast } = useToast();

  const handleAddTag = (tag: string) => {
    if (!tags.includes(tag)) {
      setTags([...tags, tag]);
      toast({
        title: "Tag Assigned",
        description: `Successfully assigned the "${tag}" tag.`,
      });
    }
    setOpen(false);
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter((tag) => tag !== tagToRemove));
    toast({
      title: "Tag Removed",
      description: `Removed the "${tagToRemove}" tag.`,
    });
  };

  return (
    <div className="flex flex-wrap items-center gap-2 mt-3">
      {tags.map((tag) => (
        <Badge
          key={tag}
          variant="secondary"
          className="rounded-full bg-[#F7F2FA] text-[#4F378B] hover:bg-[#EADDFF] px-3 py-1 font-medium transition-colors"
        >
          {tag}
          <button
            onClick={() => handleRemoveTag(tag)}
            className="ml-1 rounded-full p-0.5 hover:bg-[#4F378B]/10 focus:outline-none"
          >
            <X className="h-3 w-3" />
          </button>
        </Badge>
      ))}

      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            size="sm"
            className="h-[26px] rounded-full border-dashed px-3 text-xs font-medium text-slate-500 hover:text-slate-900"
          >
            <Plus className="mr-1 h-3 w-3" />
            Add Tag
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-56 p-0 rounded-2xl" align="start">
          <Command>
            <CommandInput placeholder="Search tags..." className="h-10 text-sm" />
            <CommandList>
              <CommandEmpty>No tags found.</CommandEmpty>
              <CommandGroup>
                {AVAILABLE_TAGS.filter((t) => !tags.includes(t)).map((tag) => (
                  <CommandItem
                    key={tag}
                    value={tag}
                    onSelect={(currentValue) => {
                      handleAddTag(tag);
                    }}
                    className="text-sm rounded-xl cursor-pointer"
                  >
                    {tag}
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
    </div>
  );
}
