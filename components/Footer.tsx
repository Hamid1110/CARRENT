import Link from "next/link";
import Logo from "./Logo";
import ContactInfo from "./ContactInfo";
import FooterRoad from "./FooterRoad";
import Particles from "./Particles";

interface FooterColumn {
  title: string;
  links: { href: string; label: string }[];
}

const columns: FooterColumn[] = [
  {
    title: "Rent",
    links: [
      { href: "/cars", label: "All cars" },
      { href: "/cars?type=SUV", label: "SUVs" },
      { href: "/cars?type=Luxury", label: "Luxury cars" },
      { href: "/road-trips", label: "Road trips & offers" },
    ],
  },
  {
    title: "Company",
    links: [
      { href: "/about", label: "About us" },
      { href: "/contact", label: "Contact" },
      { href: "/dashboard/bookings", label: "My bookings" },
      { href: "/register", label: "List your car" },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="relative overflow-hidden bg-navy text-white">
      <FooterRoad />
      <Particles count={12} />
      <div className="relative mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr] lg:px-8">
        <div>
          <Logo tone="dark" />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/60">
            Clean, checked cars at clear prices. Book online in minutes and drive anywhere in Pakistan.
          </p>
        </div>

        {columns.map((col) => (
          <div key={col.title}>
            <h3 className="text-sm font-semibold tracking-[0.14em] text-white/40 uppercase">{col.title}</h3>
            <ul className="mt-4 space-y-2.5">
              {col.links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-sm text-white/75 transition-colors hover:text-accent">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}

        <div>
          <h3 className="text-sm font-semibold tracking-[0.14em] text-white/40 uppercase">Get in touch</h3>
          <ContactInfo variant="list" />
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-5 text-xs text-white/45 sm:flex-row sm:justify-between sm:px-6 lg:px-8">
          <p>© 2026 Safar Rent a Car. All rights reserved.</p>
          <p>Car photos from Unsplash.</p>
        </div>
      </div>
    </footer>
  );
}
