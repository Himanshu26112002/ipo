import { IPO } from './types';

export const mockIPOs: IPO[] = [
  {
    id: '1',
    companyName: 'TechVista Solutions Ltd',
    gmp: 125,
    subscription: '45.8x',
    priceBand: '₹285 - ₹300',
    ipoSize: '₹2,450 Cr',
    openDate: '2024-11-05',
    closeDate: '2024-11-07',
    allotmentDate: '2024-11-12',
    refundDate: '2024-11-13',
    listingDate: '2024-11-15',
    status: 'open',
    lotSize: 50,
    companyProfile: 'TechVista Solutions is a leading provider of enterprise software solutions, specializing in cloud infrastructure and AI-powered analytics platforms.',
    businessOverview: 'The company operates in the B2B SaaS segment with clients across BFSI, healthcare, and manufacturing sectors. Strong recurring revenue model with 95% customer retention.',
    financials: {
      revenue: '₹1,245 Cr (FY24)',
      profit: '₹189 Cr (FY24)',
      eps: '₹18.50'
    },
    sector: 'Information Technology'
  },
  {
    id: '2',
    companyName: 'GreenEnergy Infrastructure',
    gmp: 85,
    subscription: '32.4x',
    priceBand: '₹420 - ₹445',
    ipoSize: '₹3,800 Cr',
    openDate: '2024-11-06',
    closeDate: '2024-11-08',
    allotmentDate: '2024-11-13',
    refundDate: '2024-11-14',
    listingDate: '2024-11-16',
    status: 'open',
    lotSize: 35,
    companyProfile: 'GreenEnergy Infrastructure develops and operates renewable energy projects including solar, wind, and hybrid power plants across India.',
    businessOverview: 'Portfolio of 2.5 GW operational capacity with signed PPAs. Strong pipeline of 4 GW projects under development. Focus on green hydrogen initiatives.',
    financials: {
      revenue: '₹2,856 Cr (FY24)',
      profit: '₹412 Cr (FY24)',
      eps: '₹24.30'
    },
    sector: 'Renewable Energy'
  },
  {
    id: '3',
    companyName: 'FinSecure Insurance Ltd',
    gmp: 95,
    subscription: '28.6x',
    priceBand: '₹540 - ₹570',
    ipoSize: '₹1,950 Cr',
    openDate: '2024-11-04',
    closeDate: '2024-11-06',
    allotmentDate: '2024-11-11',
    refundDate: '2024-11-12',
    listingDate: '2024-11-14',
    status: 'closed',
    lotSize: 25,
    companyProfile: 'FinSecure is a technology-driven insurance company offering life, health, and general insurance products through digital channels.',
    businessOverview: 'Digital-first approach with 78% of policies sold online. Strong underwriting discipline with combined ratio of 98%. Growing customer base of 4.2M.',
    financials: {
      revenue: '₹4,567 Cr (FY24)',
      profit: '₹289 Cr (FY24)',
      eps: '₹32.10'
    },
    sector: 'Financial Services'
  },
  {
    id: '4',
    companyName: 'MediCare Diagnostics',
    gmp: 110,
    subscription: 'Not Open',
    priceBand: '₹195 - ₹210',
    ipoSize: '₹890 Cr',
    openDate: '2024-11-11',
    closeDate: '2024-11-13',
    allotmentDate: '2024-11-18',
    refundDate: '2024-11-19',
    listingDate: '2024-11-21',
    status: 'upcoming',
    lotSize: 70,
    companyProfile: 'MediCare operates a chain of diagnostic centers offering pathology, radiology, and preventive health checkup services.',
    businessOverview: 'Pan-India presence with 450+ diagnostic centers. Focus on Tier-2 and Tier-3 cities. Home collection services in 200+ cities.',
    financials: {
      revenue: '₹1,089 Cr (FY24)',
      profit: '₹145 Cr (FY24)',
      eps: '₹15.80'
    },
    sector: 'Healthcare'
  },
  {
    id: '5',
    companyName: 'Urban Logistics Network',
    gmp: 72,
    subscription: 'Not Open',
    priceBand: '₹315 - ₹335',
    ipoSize: '₹1,650 Cr',
    openDate: '2024-11-12',
    closeDate: '2024-11-14',
    allotmentDate: '2024-11-19',
    refundDate: '2024-11-20',
    listingDate: '2024-11-22',
    status: 'upcoming',
    lotSize: 45,
    companyProfile: 'Urban Logistics provides last-mile delivery and warehousing solutions for e-commerce and retail companies.',
    businessOverview: 'Network of 85 fulfillment centers across 40 cities. Tech-enabled route optimization. Avg delivery time of 24 hours in metros.',
    financials: {
      revenue: '₹2,234 Cr (FY24)',
      profit: '₹167 Cr (FY24)',
      eps: '₹19.40'
    },
    sector: 'Logistics'
  },
  {
    id: '6',
    companyName: 'NutriFood Products Ltd',
    gmp: 58,
    subscription: '19.2x',
    priceBand: '₹265 - ₹280',
    ipoSize: '₹725 Cr',
    openDate: '2024-11-05',
    closeDate: '2024-11-07',
    allotmentDate: '2024-11-12',
    refundDate: '2024-11-13',
    listingDate: '2024-11-15',
    status: 'open',
    lotSize: 55,
    companyProfile: 'NutriFood manufactures and distributes packaged health foods, protein supplements, and organic snacks.',
    businessOverview: 'Portfolio of 120+ SKUs across nutrition, wellness, and organic segments. Strong presence in modern trade and e-commerce channels.',
    financials: {
      revenue: '₹892 Cr (FY24)',
      profit: '₹98 Cr (FY24)',
      eps: '₹12.70'
    },
    sector: 'FMCG'
  }
];
