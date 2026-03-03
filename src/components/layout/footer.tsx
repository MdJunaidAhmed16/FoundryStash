import Link from "next/link";
import { siteConfig } from "@/config/site";
import { Github } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-border/40 bg-background">
      <div className="container mx-auto max-w-screen-xl px-4 py-8">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
          <div className="col-span-2 md:col-span-1">
            <Link href="/" className="flex items-center gap-2 font-bold">
              <span className="text-primary">⚡</span>
              <span>{siteConfig.shortName}</span>
            </Link>
            <p className="mt-2 text-sm text-muted-foreground">
              The open registry for Claude AI skills.
            </p>
          </div>
          <div>
            <h3 className="text-sm font-semibold mb-3">Registry</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/skills" className="hover:text-foreground">Browse Skills</Link></li>
              <li><Link href="/bundles" className="hover:text-foreground">Bundles</Link></li>
              <li><Link href="/categories" className="hover:text-foreground">Categories</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-semibold mb-3">Contribute</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/submit" className="hover:text-foreground">Submit a Skill</Link></li>
              <li><Link href="/api-docs" className="hover:text-foreground">API Docs</Link></li>
              <li>
                <a
                  href={siteConfig.links.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-foreground flex items-center gap-1"
                >
                  <Github className="h-3 w-3" />
                  GitHub
                </a>
              </li>
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-semibold mb-3">Legal</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/privacy" className="hover:text-foreground">Privacy</Link></li>
              <li><Link href="/terms" className="hover:text-foreground">Terms</Link></li>
            </ul>
          </div>
        </div>
        <div className="mt-8 border-t border-border/40 pt-6 text-center text-xs text-muted-foreground">
          © {new Date().getFullYear()} {siteConfig.name}. Open source under MIT.
        </div>
      </div>
    </footer>
  );
}
