export interface User {
  id: string;
  userId: string;
  email: string;
  fullName: string;
}

export interface PANCard {
  id: string;
  userId: string;
  panNumber: string;
  holderName: string;
  phone: string;
  dmatAccount: string;
  verified: boolean;
  createdAt: string;
}

export interface SubscriptionBreakdown {
  qib: string;
  nii: string;
  retail: string;
  total: string;
}

export interface IPO {
  id: string;
  companyName: string;
  gmp: number;
  subscription: string;
  subscriptionBreakdown?: SubscriptionBreakdown;
  priceBand: string;
  ipoSize: string;
  openDate: string;
  closeDate: string;
  allotmentDate: string;
  refundDate: string;
  listingDate: string;
  status: 'upcoming' | 'open' | 'closed';
  lotSize: number;
  companyProfile: string;
  businessOverview: string;
  financials: {
    revenue: string;
    profit: string;
    eps: string;
  };
  sector: string;
}

export interface IPOApplication {
  id: string;
  userId: string;
  panNumber: string;
  dmatAccount: string;
  ipoName: string;
  lotSize: number;
  price: number;
  upiId: string;
  createdAt: string;
  status: 'Pending' | 'Allotted' | 'Not Allotted';
  registrar?: string;
  sme?: boolean;
}