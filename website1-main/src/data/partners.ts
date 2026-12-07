import type { PartnerCategory } from "../types/supabase";

export interface PublicPartner {
  id: string;
  name: string;
  category: PartnerCategory;
  logoUrl: string | null;
  websiteUrl: string | null;
  displayOrder: number;
}

export const STATIC_PARTNERS: PublicPartner[] = [
  {
    id: "siruthuli",
    name: "Siruthuli",
    category: "NGO",
    logoUrl: "/assets/partners/siruthuli-full.svg",
    websiteUrl: "https://siruthuli.com",
    displayOrder: 1,
  },
  {
    id: "no-food-waste",
    name: "No Food Waste",
    category: "NGO",
    logoUrl: "/assets/partners/no-food-waste.png",
    websiteUrl: "https://nofoodwaste.org",
    displayOrder: 2,
  },
  {
    id: "bhumi",
    name: "Bhumi",
    category: "NGO",
    logoUrl: "/assets/partners/bhumi.png",
    websiteUrl: "https://bhumi.ngo",
    displayOrder: 3,
  },
  {
    id: "shanthi-social-services",
    name: "Shanthi Social Services",
    category: "NGO",
    logoUrl: "/assets/partners/shanthi-social-services.jpg",
    websiteUrl: "https://shanthisocialservices.org",
    displayOrder: 4,
  },
  {
    id: "coimbatore-eagles",
    name: "Coimbatore Eagles – New Life Sports Football Academy",
    category: "Community Partner",
    logoUrl: null,
    websiteUrl: null,
    displayOrder: 5,
  },
  {
    id: "rotary-texcity",
    name: "Rotary Club of Coimbatore Texcity",
    category: "Rotary & District",
    logoUrl: "/assets/partners/rotary-texcity.svg",
    websiteUrl: "https://rotarytexcity.com",
    displayOrder: 6,
  },
  {
    id: "rotaract-district-3206",
    name: "Rotaract District 3206",
    category: "Rotary & District",
    logoUrl: "/assets/partners/rotaract-3206-icon.png",
    websiteUrl: "https://rotaract3206.org",
    displayOrder: 7,
  },
  {
    id: "rotaract-snsct",
    name: "Rotaract Club of SNS College of Technology",
    category: "Club Partner",
    logoUrl: "/assets/partners/snsct.png",
    websiteUrl: "https://snsct.org",
    displayOrder: 8,
  },
  {
    id: "rotaract-coimbatore-unity",
    name: "Rotaract Club of Coimbatore Unity",
    category: "Club Partner",
    logoUrl: "/assets/partners/coimbatore-unity.png",
    websiteUrl: "https://rotaractcbeunity.in",
    displayOrder: 9,
  },
  {
    id: "rotaract-kahe",
    name: "Rotaract Club of KAHE",
    category: "Club Partner",
    logoUrl: "/assets/partners/kahe-color.jpg",
    websiteUrl: "https://kahedu.edu.in",
    displayOrder: 10,
  },
  {
    id: "rotaract-hicas",
    name: "Rotaract Club of HICAS",
    category: "Club Partner",
    logoUrl: "/assets/partners/hicas-color.jpg",
    websiteUrl: "https://hicas.ac.in",
    displayOrder: 11,
  },
];
