import { IPO, PANCard, IPOApplication } from './types';

export const mockIPOs: IPO[] = [
  {
    id: '1',
    companyName: 'Apex Cloud & AI Systems Ltd',
    gmp: 118,
    subscription: '38.4x',
    subscriptionBreakdown: {
      qib: '48.2x',
      nii: '41.6x',
      retail: '24.5x',
      total: '38.4x'
    },
    priceBand: '₹310 - ₹328',
    ipoSize: '₹2,150 Cr',
    openDate: '2026-12-10',
    closeDate: '2026-12-14',
    allotmentDate: '2026-12-16',
    refundDate: '2026-12-17',
    listingDate: '2026-12-18',
    status: 'open',
    lotSize: 45,
    companyProfile: 'Apex Cloud & AI Systems builds enterprise observability, FinOps automation, and sovereign cloud workloads for banks and digital enterprises.',
    businessOverview: 'Serves 190+ enterprise accounts across India, Southeast Asia, and MENA with 94% net dollar retention and multi-year cloud contracts.',
    financials: {
      revenue: '₹1,420 Cr (FY26)',
      profit: '₹234 Cr (FY26)',
      eps: '₹21.40'
    },
    sector: 'Enterprise Cloud & AI'
  },
  {
    id: '2',
    companyName: 'Suryodaya Grid & Storage Ltd',
    gmp: 74,
    subscription: '24.9x',
    subscriptionBreakdown: {
      qib: '31.0x',
      nii: '26.4x',
      retail: '17.2x',
      total: '24.9x'
    },
    priceBand: '₹440 - ₹462',
    ipoSize: '₹3,400 Cr',
    openDate: '2026-12-11',
    closeDate: '2026-12-15',
    allotmentDate: '2026-12-17',
    refundDate: '2026-12-18',
    listingDate: '2026-12-21',
    status: 'open',
    lotSize: 32,
    companyProfile: 'Suryodaya Grid & Storage develops utility-scale battery energy storage systems (BESS), EHV transmission lines, and solar-wind hybrid assets.',
    businessOverview: 'Operates 1.8 GW of renewable and storage capacity with 3.2 GW under execution backed by long-term state and central discom PPAs.',
    financials: {
      revenue: '₹3,180 Cr (FY26)',
      profit: '₹468 Cr (FY26)',
      eps: '₹27.85'
    },
    sector: 'Power & Grid Storage'
  },
  {
    id: '3',
    companyName: 'Kaveri Precision MedTech Ltd',
    gmp: 92,
    subscription: '54.2x',
    subscriptionBreakdown: {
      qib: '66.8x',
      nii: '58.1x',
      retail: '36.9x',
      total: '54.2x'
    },
    priceBand: '₹245 - ₹260',
    ipoSize: '₹680 Cr',
    openDate: '2026-12-04',
    closeDate: '2026-12-08',
    allotmentDate: '2026-12-10',
    refundDate: '2026-12-11',
    listingDate: '2026-12-14',
    status: 'closed',
    lotSize: 57,
    companyProfile: 'Kaveri Precision MedTech manufactures minimally invasive surgical instruments, diagnostic cartridges, and hospital sterilization systems.',
    businessOverview: 'Supplies to 650+ multi-specialty hospitals and exports to 28 countries with ISO-13485 and CDSCO-certified manufacturing facilities.',
    financials: {
      revenue: '₹790 Cr (FY26)',
      profit: '₹128 Cr (FY26)',
      eps: '₹16.90'
    },
    sector: 'Medical Devices'
  },
  {
    id: '4',
    companyName: 'Narmada Rail & Freight Infra Ltd',
    gmp: 64,
    subscription: 'Not Open',
    subscriptionBreakdown: {
      qib: '0.0x',
      nii: '0.0x',
      retail: '0.0x',
      total: 'Not Open'
    },
    priceBand: '₹188 - ₹198',
    ipoSize: '₹1,290 Cr',
    openDate: '2026-12-17',
    closeDate: '2026-12-19',
    allotmentDate: '2026-12-22',
    refundDate: '2026-12-23',
    listingDate: '2026-12-24',
    status: 'upcoming',
    lotSize: 75,
    companyProfile: 'Narmada Rail & Freight Infra operates container rail terminals, multimodal logistics parks, and automated port-link sidings.',
    businessOverview: 'Manages 14 inland container depots and 4.6 million sq. ft. of bonded warehousing along western and central freight corridors.',
    financials: {
      revenue: '₹1,645 Cr (FY26)',
      profit: '₹205 Cr (FY26)',
      eps: '₹14.60'
    },
    sector: 'Logistics & Rail Infra'
  },
  {
    id: '5',
    companyName: 'Vardhman Specialty Alloys SME',
    gmp: 48,
    subscription: '19.6x',
    subscriptionBreakdown: {
      qib: '14.2x',
      nii: '24.8x',
      retail: '19.8x',
      total: '19.6x'
    },
    priceBand: '₹132 - ₹140',
    ipoSize: '₹64 Cr',
    openDate: '2026-12-10',
    closeDate: '2026-12-14',
    allotmentDate: '2026-12-16',
    refundDate: '2026-12-17',
    listingDate: '2026-12-18',
    status: 'open',
    lotSize: 1000,
    companyProfile: 'Vardhman Specialty Alloys produces high-grade aerospace, defense, and automotive forgings and precision castings.',
    businessOverview: 'Approved vendor for Tier-1 auto ancillaries and defense PSUs with high-margin custom alloy formulations.',
    financials: {
      revenue: '₹212 Cr (FY26)',
      profit: '₹31 Cr (FY26)',
      eps: '₹11.20'
    },
    sector: 'Specialty Manufacturing (SME)'
  },
  {
    id: '6',
    companyName: 'Arogya Digital Health & Labs Ltd',
    gmp: 81,
    subscription: 'Not Open',
    subscriptionBreakdown: {
      qib: '0.0x',
      nii: '0.0x',
      retail: '0.0x',
      total: 'Not Open'
    },
    priceBand: '₹375 - ₹395',
    ipoSize: '₹1,520 Cr',
    openDate: '2026-12-18',
    closeDate: '2026-12-22',
    allotmentDate: '2026-12-24',
    refundDate: '2026-12-28',
    listingDate: '2026-12-30',
    status: 'upcoming',
    lotSize: 38,
    companyProfile: 'Arogya Digital Health operates tech-enabled diagnostic labs, preventive health packages, and home-sample collection networks.',
    businessOverview: '320+ automated labs and 2,400+ collection touchpoints across Tier-1 to Tier-3 cities with sub-6-hour digital report turnaround.',
    financials: {
      revenue: '₹1,115 Cr (FY26)',
      profit: '₹174 Cr (FY26)',
      eps: '₹19.80'
    },
    sector: 'Healthcare & Diagnostics'
  }
];

export const demoPanCards: PANCard[] = [
  {
    id: 'pan-1',
    userId: 'demo-investor',
    panNumber: 'ABCDE1234F',
    holderName: 'Raghavendra Kulkarni',
    phone: '+91 98290 41230',
    dmatAccount: '1208160048291045',
    verified: true,
    createdAt: '2026-11-20T10:15:00.000Z'
  },
  {
    id: 'pan-2',
    userId: 'demo-investor',
    panNumber: 'PQRST5678M',
    holderName: 'Meenakshi Kulkarni',
    phone: '+91 98290 77812',
    dmatAccount: '1208160091827364',
    verified: true,
    createdAt: '2026-11-28T16:40:00.000Z'
  }
];

export const demoApplications: IPOApplication[] = [
  {
    id: 'app-101',
    userId: 'demo-investor',
    panNumber: 'ABCDE1234F',
    dmatAccount: '1208160048291045',
    ipoName: 'Apex Cloud & AI Systems Ltd',
    lotSize: 45,
    price: 328,
    upiId: 'raghav.k@okicici',
    createdAt: '2026-12-11T09:45:00.000Z',
    status: 'Pending',
    registrar: 'KFin Technologies Ltd',
    sme: false
  },
  {
    id: 'app-102',
    userId: 'demo-investor',
    panNumber: 'PQRST5678M',
    dmatAccount: '1208160091827364',
    ipoName: 'Kaveri Precision MedTech Ltd',
    lotSize: 57,
    price: 260,
    upiId: 'meenakshi.k@ybl',
    createdAt: '2026-12-06T14:20:00.000Z',
    status: 'Allotted',
    registrar: 'Link Intime India Pvt Ltd',
    sme: false
  }
];