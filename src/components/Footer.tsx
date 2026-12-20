
import { Github } from "lucide-react";
import { Link } from "react-router-dom";

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="md:col-span-1">
            <h3 className="mb-4 flex items-center gap-2 text-lg font-semibold tracking-[-0.01em] text-foreground">
              <span className="h-2.5 w-2.5 rounded-sm bg-primary" aria-hidden="true" />
              OneStopDev
            </h3>
            <p className="mb-4 max-w-xs text-sm leading-6 text-muted-foreground">
              Developer utilities, AI references, API links and perks in one fast workspace.
            </p>
            <div className="flex space-x-4">
              <a href="https://github.com/srikrishnadeveloper/ONESTOPDEV" target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-foreground transition-colors inline-flex items-center justify-center p-1 -m-1 min-h-6 min-w-6" aria-label="OneStopDev on GitHub">
                <Github size={20} />
              </a>
            </div>
          </div>

          <div>
            <h4 className="font-medium mb-4">Resources</h4>
            <ul className="space-y-2">
              <li>
                <Link to="/documentation" className="inline-flex min-h-6 items-center text-sm text-muted-foreground hover:text-foreground transition-colors">
                  Documentation
                </Link>
              </li>
              <li>
                <Link to="/developer-apis" className="inline-flex min-h-6 items-center text-sm text-muted-foreground hover:text-foreground transition-colors">
                  Developer APIs
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-medium mb-4">Categories</h4>
            <ul className="space-y-2">
              <li>
                <Link to="/tools" className="inline-flex min-h-6 items-center text-sm text-muted-foreground hover:text-foreground transition-colors">
                  Local utilities
                </Link>
              </li>
              <li>
                <Link to="/ai-hub" className="inline-flex min-h-6 items-center text-sm text-muted-foreground hover:text-foreground transition-colors">
                  AI Hub
                </Link>
              </li>
              <li>
                <Link to="/api-vault" className="inline-flex min-h-6 items-center text-sm text-muted-foreground hover:text-foreground transition-colors">
                  API Vault
                </Link>
              </li>
              <li>
                <Link to="/dev-perks" className="inline-flex min-h-6 items-center text-sm text-muted-foreground hover:text-foreground transition-colors">
                  Dev Perks
                </Link>
              </li>
              <li>
                <Link to="/tools/developer-tools" className="inline-flex min-h-6 items-center text-sm text-muted-foreground hover:text-foreground transition-colors">
                  Developer services
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-sm text-muted-foreground">
              © {currentYear} OneStopDev. All rights reserved.
            </p>
            <div className="text-sm text-muted-foreground">
              Built for developers
            </div>
            <div className="flex space-x-6">
              <Link 
                to="/privacy-policy" 
                className="inline-flex min-h-6 items-center text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                Privacy Policy
              </Link>
              <Link 
                to="/terms-of-service" 
                className="inline-flex min-h-6 items-center text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                Terms of Service
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
