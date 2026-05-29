import { BookOpen } from "lucide-react";
import playbookMd from "../../../knowledge/geo-playbook.md?raw";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { ScrollArea } from "@/components/ui/scroll-area";

export function PlaybookDrawer() {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="outline" size="sm">
          <BookOpen className="h-4 w-4 mr-2" />
          GEO Playbook
        </Button>
      </SheetTrigger>
      <SheetContent className="w-full sm:max-w-lg">
        <SheetHeader>
          <SheetTitle>GEO Playbook</SheetTitle>
          <SheetDescription>
            Methodology reference — journey stages, prompt anatomy, trust signals.
          </SheetDescription>
        </SheetHeader>
        <ScrollArea className="h-[calc(100vh-8rem)] mt-4 pr-4">
          <article className="prose prose-sm dark:prose-invert max-w-none whitespace-pre-wrap text-sm">
            {playbookMd}
          </article>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
}
