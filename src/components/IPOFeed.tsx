import { useState } from 'react';
import { Button } from './ui/button';
import { RefreshCw } from 'lucide-react';
import { IPO, IPOApplication } from '../lib/types';
import { IPOCard } from './IPOCard';
import { toast } from 'sonner@2.0.3';

interface IPOFeedProps {
  ipos: IPO[];
  applications: IPOApplication[];
  selectedPAN?: string; // 🆕 Add this prop to identify current PAN
  onApply: (ipo: IPO) => void;
  onViewDetails: (ipo: IPO) => void;
  onRefresh: () => void;
}

export function IPOFeed({ ipos, applications, selectedPAN, onApply, onViewDetails, onRefresh }: IPOFeedProps) {
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    toast.success('Refreshing IPO data...');
    await new Promise(resolve => setTimeout(resolve, 1000));
    onRefresh();
    setIsRefreshing(false);
    toast.success('IPO data updated successfully!');
  };

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl">Live IPO Listings</h2>
          <p className="text-sm text-muted-foreground">
            {ipos.filter(ipo => ipo.status === 'open').length} IPO(s) open for subscription
          </p>
        </div>
        <Button
          size="default"
          onClick={handleRefresh}
          disabled={isRefreshing}
          className="gap-2 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 shadow-md"
        >
          <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
          Refresh Data
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto pr-2 space-y-4">
        {ipos.map((ipo) => {
          // 🧠 Only mark as "Applied" if THIS PAN has applied to THIS IPO
          const application = applications.find(
            app => app.ipoName === ipo.companyName && app.panNumber === selectedPAN
          );

          return (
            <IPOCard
              key={ipo.id}
              ipo={ipo}
              onApply={onApply}
              onViewDetails={onViewDetails}
              applicationStatus={application?.status || null}
            />
          );
        })}
      </div>
    </div>
  );
}
