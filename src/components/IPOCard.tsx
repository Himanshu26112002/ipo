import { Button } from './ui/button';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Calendar, TrendingUp, Users, Info, CheckCircle2 } from 'lucide-react';
import { IPO } from '../lib/types';

interface IPOCardProps {
  ipo: IPO;
  onApply: (ipo: IPO) => void;
  onViewDetails: (ipo: IPO) => void;
  applicationStatus?: 'Pending' | 'Allotted' | 'Not Allotted' | null;
}

export function IPOCard({ ipo, onApply, onViewDetails, applicationStatus }: IPOCardProps) {
  const getStatusColor = () => {
    if (ipo.status === 'open') return 'bg-green-600';
    if (ipo.status === 'upcoming') return 'bg-blue-600';
    return 'bg-gray-600';
  };

  const getStatusText = () => {
    if (ipo.status === 'open') return 'Open';
    if (ipo.status === 'upcoming') return 'Upcoming';
    return 'Closed';
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
  };

  const getApplicationStatusColor = () => {
    if (applicationStatus === 'Allotted') return 'bg-green-600';
    if (applicationStatus === 'Pending') return 'bg-blue-600';
    if (applicationStatus === 'Not Allotted') return 'bg-red-600';
    return 'bg-gray-600';
  };

  return (
    <Card className="p-5 hover:shadow-lg transition-all border-l-4 border-l-blue-600">
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2 flex-wrap">
            <h3 className="text-lg">{ipo.companyName}</h3>
            <Badge className={getStatusColor()}>{getStatusText()}</Badge>
            {applicationStatus && (
              <Badge className={getApplicationStatusColor()}>
                <CheckCircle2 className="w-3 h-3 mr-1" />
                {applicationStatus}
              </Badge>
            )}
          </div>
          <p className="text-sm text-muted-foreground">{ipo.sector}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-4">
        <div className="bg-muted/50 p-3 rounded-lg">
          <div className="flex items-center gap-2 mb-1">
            <TrendingUp className="w-4 h-4 text-green-600" />
            <p className="text-xs text-muted-foreground">GMP</p>
          </div>
          <p className="text-green-600">₹{ipo.gmp}</p>
        </div>

        <div className="bg-muted/50 p-3 rounded-lg">
          <div className="flex items-center gap-2 mb-1">
            <Users className="w-4 h-4 text-blue-600" />
            <p className="text-xs text-muted-foreground">Subscription</p>
          </div>
          <p>{ipo.subscription}</p>
        </div>

        <div className="bg-muted/50 p-3 rounded-lg">
          <p className="text-xs text-muted-foreground mb-1">Price Band</p>
          <p>{ipo.priceBand}</p>
        </div>

        <div className="bg-muted/50 p-3 rounded-lg">
          <p className="text-xs text-muted-foreground mb-1">IPO Size</p>
          <p>{ipo.ipoSize}</p>
        </div>
      </div>

      <div className="border-t border-border pt-4 mb-4">
        <div className="grid grid-cols-2 gap-3 text-xs">
          <div className="flex items-center gap-2">
            <Calendar className="w-3 h-3 text-muted-foreground" />
            <div>
              <p className="text-muted-foreground">Open</p>
              <p>{formatDate(ipo.openDate)}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="w-3 h-3 text-muted-foreground" />
            <div>
              <p className="text-muted-foreground">Close</p>
              <p>{formatDate(ipo.closeDate)}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="w-3 h-3 text-muted-foreground" />
            <div>
              <p className="text-muted-foreground">Allotment</p>
              <p>{formatDate(ipo.allotmentDate)}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="w-3 h-3 text-muted-foreground" />
            <div>
              <p className="text-muted-foreground">Listing</p>
              <p>{formatDate(ipo.listingDate)}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="flex gap-2">
        <Button
          variant="outline"
          size="sm"
          className="flex-1 gap-2"
          onClick={() => onViewDetails(ipo)}
        >
          <Info className="w-4 h-4" />
          View Details
        </Button>
        <Button
          size="sm"
          className="flex-1 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700"
          onClick={() => onApply(ipo)}
          disabled={ipo.status !== 'open' || !!applicationStatus}
        >
          {applicationStatus ? 'Applied' : ipo.status === 'open' ? 'Apply Now' : 'Not Available'}
        </Button>
      </div>
    </Card>
  );
}
