import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { FileText } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2 font-display text-lg font-bold text-primary">
      <span className="grid h-8 w-8 place-items-center rounded-md bg-primary text-primary-foreground"><FileText className="h-4 w-4" /></span>
      ResumeCraft <span className="text-brand">AI</span>
    </Link>
  );
}

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b bg-background/85 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4">
        <Logo />
        <nav aria-label="Main" className="hidden items-center gap-6 text-sm font-medium text-muted-foreground md:flex">
          <Link to="/templates" className="hover:text-foreground" activeProps={{ className: "text-foreground" }}>Templates</Link>
          <Link to="/resumes" className="hover:text-foreground" activeProps={{ className: "text-foreground" }}>My Resumes</Link>
          <Link to="/help" className="hover:text-foreground" activeProps={{ className: "text-foreground" }}>Help</Link>
        </nav>
        <div className="flex items-center gap-2">
          <Button asChild variant="ghost" size="sm" className="md:hidden"><Link to="/resumes">My Resumes</Link></Button>
          <Button asChild size="sm"><Link to="/create">Create resume</Link></Button>
        </div>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t bg-card">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-10 text-sm text-muted-foreground md:flex-row md:items-center md:justify-between">
        <Logo />
        <nav aria-label="Footer" className="flex flex-wrap gap-5">
          <Link to="/templates" className="hover:text-foreground">Templates</Link>
          <Link to="/help" className="hover:text-foreground">Help & contact</Link>
          <Link to="/privacy" className="hover:text-foreground">Privacy</Link>
          <Link to="/terms" className="hover:text-foreground">Terms</Link>
        </nav>
        <p>© {new Date().getFullYear()} ResumeCraft AI</p>
      </div>
    </footer>
  );
}

export function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main id="main" className="flex-1">{children}</main>
      <SiteFooter />
    </div>
  );
}
