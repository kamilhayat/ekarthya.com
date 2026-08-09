import Link from "next/link";
import { Flower2, Heart, Truck, ShieldCheck, Phone, Mail, MapPin } from "lucide-react";
import { FOOTER_NAV_LINKS, FOOTER_CATEGORIES, SITE_CONFIG } from "@/constants";

export default function Footer() {
  return (
    <footer className="bg-[#0F382C] text-white pt-16 pb-12 mt-24 border-t border-emerald-900/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Value Proposition Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pb-12 border-b border-emerald-800/60 mb-12">
          <div className="flex items-center gap-4 p-4 rounded-2xl bg-white/5 backdrop-blur-sm border border-emerald-700/30">
            <div className="p-3 rounded-xl bg-[#D9777F]/20 text-[#D9777F]">
              <Truck className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-serif text-lg font-semibold">Same Day Flower Delivery</h4>
              <p className="text-xs text-emerald-200/80">Fresh handcrafted arrangements delivered with care.</p>
            </div>
          </div>

          <div className="flex items-center gap-4 p-4 rounded-2xl bg-white/5 backdrop-blur-sm border border-emerald-700/30">
            <div className="p-3 rounded-xl bg-[#D4AF37]/20 text-[#D4AF37]">
              <Heart className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-serif text-lg font-semibold">Handmade DIY Crafts</h4>
              <p className="text-xs text-emerald-200/80">100% artisan handcrafted kits & preserved flora.</p>
            </div>
          </div>

          <div className="flex items-center gap-4 p-4 rounded-2xl bg-white/5 backdrop-blur-sm border border-emerald-700/30">
            <div className="p-3 rounded-xl bg-[#8A9A86]/20 text-[#8A9A86]">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-serif text-lg font-semibold">Live Order Tracking</h4>
              <p className="text-xs text-emerald-200/80">Real-time status updates from arrangement to delivery.</p>
            </div>
          </div>
        </div>

        {/* Footer Navigation Columns */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          
          {/* Brand Info */}
          <div className="space-y-4 md:col-span-1">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#D9777F] flex items-center justify-center text-white">
                <Flower2 className="w-5 h-5" />
              </div>
              <span className="font-serif text-2xl font-bold tracking-wide">
                {SITE_CONFIG.siteName}
              </span>
            </div>
            <p className="text-sm text-emerald-100/70 leading-relaxed">
              Crafting unforgettable botanical moments and bespoke handmade treasures for your loved ones.
            </p>
          </div>

          {/* Quick Links from Constants */}
          <div>
            <h5 className="font-serif text-lg font-semibold text-[#D4AF37] mb-4">Quick Navigation</h5>
            <ul className="space-y-2.5 text-sm text-emerald-100/80">
              {FOOTER_NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="hover:text-[#D9777F] transition-colors">
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Categories from Constants */}
          <div>
            <h5 className="font-serif text-lg font-semibold text-[#D4AF37] mb-4">Categories</h5>
            <ul className="space-y-2.5 text-sm text-emerald-100/80">
              {FOOTER_CATEGORIES.map((cat) => (
                <li key={cat}>{cat}</li>
              ))}
            </ul>
          </div>

          {/* Contact Details from Constants */}
          <div>
            <h5 className="font-serif text-lg font-semibold text-[#D4AF37] mb-4">Studio Contact</h5>
            <ul className="space-y-3 text-sm text-emerald-100/80">
              <li className="flex items-center gap-3">
                <MapPin className="w-4 h-4 text-[#D9777F]" />
                <span>{SITE_CONFIG.contact.address}</span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-[#D9777F]" />
                <span>{SITE_CONFIG.contact.phone}</span>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-[#D9777F]" />
                <span>{SITE_CONFIG.contact.email}</span>
              </li>
            </ul>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="pt-12 mt-12 border-t border-emerald-900 flex flex-col md:flex-row items-center justify-between text-xs text-emerald-200/60 gap-4">
          <p>© {new Date().getFullYear()} {SITE_CONFIG.siteName}. All rights reserved.</p>
          <p className="flex items-center gap-1">
            Crafted with <Heart className="w-3.5 h-3.5 text-[#D9777F] fill-[#D9777F]" /> for floral & handmade lovers.
          </p>
        </div>

      </div>
    </footer>
  );
}
