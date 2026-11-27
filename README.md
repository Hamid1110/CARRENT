# Safar Rent a Car — CS4032 Assignment 3 (Next.js Frontend)

| | |
|---|---|
| **Group** | G__ |
| **Topic** | #19 — Car rental |
| **Members** | Hamid Nadeem (24I-2133) · Saraan Sikandar (24I-2080) · Sameer Hussain (24I-2042) |
| **Repository** | https://github.com/Hamid1110/CARRENT |
| **Video demo** | _to be added_ |
| **Live (Vercel)** | _to be added if deployed_ |

## About the app

Safar is a car rental website for Pakistan. Customers can browse 24 cars by type, search and filter them, check the day's deals and promo codes, and book a car with a form that works out the total price as they type. An admin panel lets staff add and edit cars (with picture upload), set discounts, manage deals and change booking status. It is frontend only: data comes from mock files and is kept in React state (saved in the browser's localStorage).

## How to run

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build (passes without errors)
```

Admin demo login: **admin / admin123**

## Routes

| Route | What it shows | Type |
|---|---|---|
| `/` | Home: hero with an animated car slideshow, browse by type, featured cars, 3 steps, call to action | Server page + client `HeroSection`, `FeaturedCars`, `TypeGrid` |
| `/cars` | All cars with search, type chips, city / gearbox / price filters and 6 sort options. Reads `?type=` and `?q=` | Server page + client `CarBrowser` |
| `/cars/[id]` | **Dynamic route.** One car: photo gallery from every side (exterior + interior, full-screen viewer), specs, description, features, booking form with live total, similar cars. Unknown id → `notFound()` | Server page + client `LiveCarDetail`, `CarGallery`, `BookingForm` |
| `/road-trips` | **Road trip planner**: pick a route (e.g. Islamabad → Naran), travellers and days; animated SVG map (road draws itself, car drives along, scenery by terrain), live distance/time/fuel figures, best cars for the trip with full cost and the best promo code auto-applied. Below: promo codes as "boarding pass" tickets. `/deals` redirects here | Server page + client `TripPlanner`, `CountUp`, `DealsGrid` |
| `/compare` | **Compare & drag race**: pick two cars (or come from a car page with `?a=`), animated head-to-head stat bars with the winner of each, then a drag race with 3-2-1 start lights | Server page + client `CarCompare` |
| `/match` | **Car match quiz**: 4 questions with 3D card transitions, then the top 3 cars with an animated match % | Server page + client `CarMatchQuiz` |
| `/about` | Story, stats, journey timeline (car drives down as you scroll), values and a live fleet map of Pakistan | Server page + client `JourneyTimeline`, `FleetMap` |
| `/contact` | Contact details and a validated contact form | Server page + client `ContactForm` |
| `/saved` | Cars saved with the heart button (favourites) | Server page + client `SavedCars` |
| `/bookings` | Booking summary: every booking with dates, extras, totals, a progress tracker and a digital key | Server page + client `MyBookings` |
| `/admin` | Admin panel: overview; cars (add / edit / delete, cover + gallery photo upload per side, description, discount, availability, featured on home); deals; bookings; road-trip routes; site settings (hero text, contact details, announcement bar) | Server page + client `AdminDashboard` |
| any other URL | Custom 404 page (`app/not-found.tsx`) | Server |

`loading.tsx` is used for `/cars` and `/cars/[id]`. Every page sets a title and description with the `metadata` export (`generateMetadata` on the car page).

## How the requirements are met

- **Mock data with types:** `data/cars.ts` (24 cars), `data/deals.ts` (5 deals, 3 reviews), types in `lib/types.ts`.
- **Fake actions:** booking, contact, admin login and all admin edits update React state and show a confirmation (modal, thank-you message or toast).
- **Reusable typed components (68)** in `components/`: `Button`, `Badge`, `CarCard`, `CarImage`, `DealCard`, `SectionHeading`, `PageHero`, `StatCard`, `SearchBar`, `Modal`, `FormField`, `EmptyState`, `Navbar`, `Footer`, `Logo`, etc. Each has a props interface.
- **Reused with different props:** `PageHero` (every inner page), `SectionHeading` (`align`, `tone`), `Button` (`variant`, `size`, `href`), `CarCard` (`priority`, `showFavourite`), `DealsGrid` (`limit={3}` on Home, all on Deals).
- **next/image:** all car photos go through `components/CarImage.tsx`.
- **Client Components and why:**
  - `CarBrowser`: search / filter / sort state and change events.
  - `BookingForm`, `ContactForm`, `CarFormModal`, `DealFormModal`, `AdminLogin`: controlled inputs, validation and submit handlers.
  - `Navbar`: mobile menu toggle, active link and the saved-cars count.
  - `FavouriteButton`, `CopyCodeButton`: click handlers plus state.
  - `RentalStore`: the shared React state (context) for cars, deals, bookings and favourites.
  - Display pages (`page.tsx` files, `CarCard`, `DealCard`, `Footer`…) stay Server Components.
- **Digital key:** after booking, a flip-able 3D key card with a QR-style pickup code (also under My bookings → Key).
- **Stateful features:** favourites (saved cars), booking summary (my bookings), home slideshow, photo gallery and the full admin panel.
- **Photos:** gallery interior/detail photos for the sample cars are shared stock photos; upload each car's real photos in Admin → Cars → Edit → Gallery.
- **Form validation:** booking form (name, Pakistani phone format, email, dates not in the past and in order, max 30 days, promo code checked against deals, terms checkbox), contact form and admin forms.

## Contribution

| Member | Pages | Components |
|---|---|---|
| Hamid Nadeem (24I-2133) | Layout, Home, About, 404, intro splash | `Navbar`, `Footer`, `Logo`, `PageHero`, `SectionHeading`, `Button`, `HeroSection`, `HeroShowcase`, `Carousel3D`, `JourneyTimeline`, `FleetMap`, `Tilt3D`, `Reveal`, theme in `globals.css` |
| Saraan Sikandar (24I-2080) | Cars listing, Car detail, Road trips, Compare, loading pages | `CarBrowser`, `CarCard`, `CarImage`, `SearchBar`, `CarGallery`, `PerformanceGauges`, `EngineStart`, `TripPlanner`, `RouteMap`, `CarCompare`, `DealCard`, `DealsGrid`, `SpinWheel` |
| Sameer Hussain (24I-2042) | Booking flow, Contact, Saved, My bookings, Car match, Admin | `RentalStore`, `BookingForm`, `ContactForm`, `Modal`, `FormField`, `SavedCars`, `MyBookings`, `BookingProgress`, `DigitalKey`, `CarMatchQuiz`, `admin/*` |

## AI tools used

Claude (Anthropic) was used as a coding assistant to plan the project structure, write and debug components, design the styling and animations, and fix build errors. Every member reviewed the code for their own part and can explain it.

## Credits

Car photos from [Unsplash](https://unsplash.com) (free to use). Icons from [lucide-react](https://lucide.dev).
