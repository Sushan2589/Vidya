export interface Partner {
  name: string;
  subtitle: string;
  href: string;
  logo: string;
  alt: string;
}

export const partners: Partner[] = [
  {
    name: "Nepal Astronomical Society",
    subtitle: "NASO (Nepal)",
    href: "https://www.nepalastronomicalsociety.org/",
    logo: "/assests/partners/naso.png",
    alt: "Nepal Astronomical Society (NASO)",
  },
  {
    name: "AI Olympiad of Nepal",
    subtitle: "AION (Nepal)",
    href: "https://aionepal.org/",
    logo: "/assests/partners/aion.png",
    alt: "AI Olympiad of Nepal (AION)",
  },
  {
    name: "Himalayan Linguistics Olympiad",
    subtitle: "HLON (Nepal)",
    href: "http://hlon.org/",
    logo: "/assests/partners/hlon.png",
    alt: "Himalayan Linguistics Olympiad (HLON Nepal)",
  },
  {
    name: "Nepal Economics Olympiad",
    subtitle: "NEO (Nepal)",
    href: "https://ecolympnepal.org/",
    logo: "/assests/partners/neo.png",
    alt: "Nepal Economics Olympiad (NEO)",
  },
];
