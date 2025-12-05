import { Button } from './ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Badge } from './ui/badge';
import { Calendar, TrendingUp, Building2, IndianRupee, ExternalLink } from 'lucide-react';
import { IPO } from '../lib/types';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface IPODetailsModalProps {
  ipo: IPO | null;
  isOpen: boolean;
  onClose: () => void;
}

export function IPODetailsModal({ ipo, isOpen, onClose }: IPODetailsModalProps) {
  if (!ipo) return null;

  // Mock GMP trend data
  const gmpData = [
    { day: 'Day 1', gmp: ipo.gmp * 0.7 },
    { day: 'Day 2', gmp: ipo.gmp * 0.8 },
    { day: 'Day 3', gmp: ipo.gmp * 0.85 },
    { day: 'Day 4', gmp: ipo.gmp * 0.95 },
    { day: 'Today', gmp: ipo.gmp },
  ];

  const getStatusBadge = () => {
    if (ipo.status === 'open') {
      return <Badge className="bg-green-600">Open for Subscription</Badge>;
    } else if (ipo.status === 'upcoming') {
      return <Badge className="bg-blue-600">Upcoming</Badge>;
    } else {
      return <Badge variant="secondary">Closed</Badge>;
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-start justify-between">
            <div>
              <DialogTitle className="text-2xl mb-2">{ipo.companyName}</DialogTitle>
              <div className="flex items-center gap-2 flex-wrap">
                {getStatusBadge()}
                <Badge variant="outline">{ipo.sector}</Badge>
              </div>
            </div>
          </div>
        </DialogHeader>

        <Tabs defaultValue="overview" className="mt-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="financials">Financials</TabsTrigger>
            <TabsTrigger value="timeline">Timeline</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6 mt-6">
            {/* Key Details */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-muted/50 p-4 rounded-lg">
                <p className="text-xs text-muted-foreground mb-1">Price Band</p>
                <p>{ipo.priceBand}</p>
              </div>
              <div className="bg-muted/50 p-4 rounded-lg">
                <p className="text-xs text-muted-foreground mb-1">IPO Size</p>
                <p>{ipo.ipoSize}</p>
              </div>
              <div className="bg-muted/50 p-4 rounded-lg">
                <p className="text-xs text-muted-foreground mb-1">Lot Size</p>
                <p>{ipo.lotSize} shares</p>
              </div>
              <div className="bg-muted/50 p-4 rounded-lg">
                <p className="text-xs text-muted-foreground mb-1">GMP</p>
                <p className="text-green-600">₹{ipo.gmp}</p>
              </div>
            </div>

            {/* GMP Trend */}
            <div className="bg-muted/30 p-6 rounded-lg">
              <div className="flex items-center gap-2 mb-4">
                <TrendingUp className="w-5 h-5 text-blue-600" />
                <h3>Grey Market Premium Trend</h3>
              </div>
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={gmpData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="day" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="gmp" stroke="#2563eb" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </div>

            {/* Company Profile */}
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Building2 className="w-5 h-5 text-blue-600" />
                <h3>Company Profile</h3>
              </div>
              <p className="text-muted-foreground leading-relaxed">
                {ipo.companyProfile}
              </p>
            </div>

            {/* Business Overview */}
            <div>
              <h3 className="mb-3">Business Overview</h3>
              <p className="text-muted-foreground leading-relaxed">
                {ipo.businessOverview}
              </p>
            </div>

            {/* External Links */}
            <div className="flex gap-3">
              <Button variant="outline" className="gap-2">
                <ExternalLink className="w-4 h-4" />
                Company Website
              </Button>
              <Button variant="outline" className="gap-2">
                <ExternalLink className="w-4 h-4" />
                DRHP Document
              </Button>
            </div>
          </TabsContent>

          <TabsContent value="financials" className="space-y-6 mt-6">
            <div className="flex items-center gap-2 mb-4">
              <IndianRupee className="w-5 h-5 text-blue-600" />
              <h3>Financial Highlights</h3>
            </div>

            <div className="grid gap-4">
              <div className="border border-border rounded-lg p-6">
                <div className="flex items-center justify-between mb-4">
                  <p className="text-muted-foreground">Total Revenue</p>
                  <p className="text-2xl">{ipo.financials.revenue}</p>
                </div>
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <div className="h-full bg-blue-600 w-3/4"></div>
                </div>
              </div>

              <div className="border border-border rounded-lg p-6">
                <div className="flex items-center justify-between mb-4">
                  <p className="text-muted-foreground">Net Profit</p>
                  <p className="text-2xl text-green-600">{ipo.financials.profit}</p>
                </div>
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <div className="h-full bg-green-600 w-2/3"></div>
                </div>
              </div>

              <div className="border border-border rounded-lg p-6">
                <div className="flex items-center justify-between">
                  <p className="text-muted-foreground">Earnings Per Share (EPS)</p>
                  <p className="text-2xl">{ipo.financials.eps}</p>
                </div>
              </div>
            </div>

            <div className="bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
              <p className="text-sm text-blue-900 dark:text-blue-100">
                💡 <strong>Note:</strong> Financial data is based on the latest audited statements available in the prospectus.
              </p>
            </div>
          </TabsContent>

          <TabsContent value="timeline" className="space-y-4 mt-6">
            <div className="flex items-center gap-2 mb-4">
              <Calendar className="w-5 h-5 text-blue-600" />
              <h3>Important Dates</h3>
            </div>

            <div className="space-y-3">
              {[
                { label: 'IPO Opens', date: ipo.openDate, status: new Date(ipo.openDate) <= new Date() ? 'completed' : 'upcoming' },
                { label: 'IPO Closes', date: ipo.closeDate, status: new Date(ipo.closeDate) < new Date() ? 'completed' : new Date(ipo.openDate) <= new Date() ? 'current' : 'upcoming' },
                { label: 'Allotment Date', date: ipo.allotmentDate, status: new Date(ipo.allotmentDate) <= new Date() ? 'completed' : 'upcoming' },
                { label: 'Refund Initiation', date: ipo.refundDate, status: new Date(ipo.refundDate) <= new Date() ? 'completed' : 'upcoming' },
                { label: 'Listing Date', date: ipo.listingDate, status: new Date(ipo.listingDate) <= new Date() ? 'completed' : 'upcoming' },
              ].map((item, index) => (
                <div key={index} className="flex items-center gap-4 p-4 border border-border rounded-lg">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                    item.status === 'completed' ? 'bg-green-100 text-green-600' :
                    item.status === 'current' ? 'bg-blue-100 text-blue-600' :
                    'bg-muted text-muted-foreground'
                  }`}>
                    {item.status === 'completed' ? '✓' : index + 1}
                  </div>
                  <div className="flex-1">
                    <p>{item.label}</p>
                    <p className="text-sm text-muted-foreground">
                      {new Date(item.date).toLocaleDateString('en-IN', { 
                        day: 'numeric', 
                        month: 'long', 
                        year: 'numeric' 
                      })}
                    </p>
                  </div>
                  {item.status === 'current' && (
                    <Badge className="bg-blue-600">Active</Badge>
                  )}
                </div>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
