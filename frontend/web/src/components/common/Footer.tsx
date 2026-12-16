import React from 'react';
import { Link } from 'react-router-dom';
import { Github, Linkedin, Instagram, Heart } from 'lucide-react';
import { useTranslation } from '@/hooks/useTranslation';

export const Footer: React.FC = () => {
  const { t } = useTranslation();
  return (
    <footer className="border-t border-surface-border dark:border-slate-800 bg-white dark:bg-slate-900 mt-auto transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-8">
          {/* Brand Summary */}
          <div className="col-span-2 lg:col-span-2 space-y-4">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-brand-500 flex items-center justify-center text-white font-bold text-sm shadow-soft-sm">
                SB
              </div>
              <span className="font-extrabold text-xl tracking-tight text-slate-900 dark:text-white">
                Skill<span className="text-brand-500">Bridge</span>
              </span>
            </Link>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-xs leading-relaxed">
              Where Skills Meet Opportunities. Complete AI-powered freelancing ecosystem with
              milestone escrows, intelligent talent matching, and unified project workspaces.
            </p>
            <div className="flex items-center gap-2 text-slate-400 dark:text-slate-500">
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noreferrer"
                aria-label="LinkedIn"
                className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-brand-500 transition-colors"
              >
                <Linkedin className="w-4 h-4" />
              </a>
              <a
                href="https://github.com/gondchawarswaraj45/SkillBridge"
                target="_blank"
                rel="noreferrer"
                aria-label="GitHub"
                className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-brand-500 transition-colors"
              >
                <Github className="w-4 h-4" />
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
                className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-brand-500 transition-colors"
              >
                <Instagram className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Platform */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white">
              Platform
            </h4>
            <ul className="mt-4 space-y-2.5 text-xs text-slate-500 dark:text-slate-400">
              <li><Link to="/" className="hover:text-brand-500 transition-colors">{t('nav.home')}</Link></li>
              <li><Link to="/about" className="hover:text-brand-500 transition-colors">{t('nav.aboutUs')}</Link></li>
              <li><Link to="/features" className="hover:text-brand-500 transition-colors">Features</Link></li>
              <li><Link to="/pricing" className="hover:text-brand-500 transition-colors">Pricing</Link></li>
            </ul>
          </div>

          {/* For Clients */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white">
              For Clients
            </h4>
            <ul className="mt-4 space-y-2.5 text-xs text-slate-500 dark:text-slate-400">
              <li><Link to="/freelancers" className="hover:text-brand-500 transition-colors">{t('nav.findFreelancers')}</Link></li>
              <li><Link to="/client/post-job" className="hover:text-brand-500 transition-colors">{t('sidebar.postProject')}</Link></li>
              <li><Link to="/how-it-works" className="hover:text-brand-500 transition-colors">{t('nav.howItWorks')}</Link></li>
              <li><Link to="/client/contracts" className="hover:text-brand-500 transition-colors">{t('sidebar.contracts')}</Link></li>
            </ul>
          </div>

          {/* For Freelancers */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white">
              For Freelancers
            </h4>
            <ul className="mt-4 space-y-2.5 text-xs text-slate-500 dark:text-slate-400">
              <li><Link to="/projects" className="hover:text-brand-500 transition-colors">{t('nav.findProjects')}</Link></li>
              <li><Link to="/register?role=freelancer" className="hover:text-brand-500 transition-colors">Create Profile</Link></li>
              <li><Link to="/ai-features" className="hover:text-brand-500 transition-colors">AI Features</Link></li>
              <li><Link to="/freelancer/earnings" className="hover:text-brand-500 transition-colors">Earnings</Link></li>
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white">
              Resources
            </h4>
            <ul className="mt-4 space-y-2.5 text-xs text-slate-500 dark:text-slate-400">
              <li><Link to="/help" className="hover:text-brand-500 transition-colors">Help Center</Link></li>
              <li><Link to="/faq" className="hover:text-brand-500 transition-colors">{t('nav.faq')}</Link></li>
              <li><Link to="/blog" className="hover:text-brand-500 transition-colors">Blog</Link></li>
              <li><Link to="/testimonials" className="hover:text-brand-500 transition-colors">Testimonials</Link></li>
            </ul>
          </div>

          {/* Legal & Contact */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white">
              Legal &amp; Support
            </h4>
            <ul className="mt-4 space-y-2.5 text-xs text-slate-500 dark:text-slate-400">
              <li><Link to="/terms" className="hover:text-brand-500 transition-colors">Terms</Link></li>
              <li><Link to="/privacy" className="hover:text-brand-500 transition-colors">Privacy</Link></li>
              <li><Link to="/cookies" className="hover:text-brand-500 transition-colors">Cookie Policy</Link></li>
              <li><Link to="/contact" className="hover:text-brand-500 transition-colors">Contact Us</Link></li>
              <li><Link to="/support" className="hover:text-brand-500 transition-colors">Support</Link></li>
              <li><Link to="/admin/login" className="hover:text-brand-500 transition-colors">Admin Portal</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <p>&copy; {new Date().getFullYear()} SkillBridge Platform Inc. All rights reserved.</p>
          <p className="flex items-center gap-1">
            Engineered with <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" /> for global talent.
          </p>
        </div>
      </div>
    </footer>
  );
};
