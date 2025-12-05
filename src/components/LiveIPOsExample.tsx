import { useIPOData } from '../hooks/useIPOData';
import { Card, CardHeader, CardTitle, CardContent } from './ui/card';
import { Badge } from './ui/badge';

/**
 * Example component showing how to use the IPO data hook
 * This component displays live IPO data with real-time updates
 */
export function LiveIPOsExample() {
  const { ipos, loading, error, refreshIPOs } = useIPOData();

  if (loading && ipos.length === 0) {
    return (
      <Card>
        <CardContent className="p-6 text-center">
          <p className="text-muted-foreground">Loading live IPO data...</p>
        </CardContent>
      </Card>
    );
  }

  if (error && ipos.length === 0) {
    return (
      <Card>
        <CardContent className="p-6">
          <p className="text-red-500">Error: {error}</p>
          <button
            onClick={refreshIPOs}
            className="mt-2 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
          >
            Retry
          </button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-center">
          <CardTitle>Live IPO Data</CardTitle>
          <button
            onClick={refreshIPOs}
            className="px-3 py-1 text-sm bg-blue-500 text-white rounded hover:bg-blue-600"
            disabled={loading}
          >
            {loading ? 'Updating...' : 'Refresh Now'}
          </button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 gap-4">
          {ipos.map((ipo) => (
            <div
              key={ipo.id}
              className="border rounded-lg p-4 hover:shadow-md transition-shadow"
            >
              <div className="flex justify-between items-start mb-2">
                <div>
                  <h3 className="font-bold text-lg">{ipo.name}</h3>
                  <p className="text-sm text-muted-foreground">
                    Symbol: {ipo.symbol}
                  </p>
                </div>
                <div className="flex gap-2">
                  {ipo.sme && (
                    <Badge className="bg-purple-600">SME</Badge>
                  )}
                  <Badge
                    className={
                      ipo.status === 'Open'
                        ? 'bg-green-600'
                        : ipo.status === 'Closed'
                        ? 'bg-red-600'
                        : 'bg-yellow-600'
                    }
                  >
                    {ipo.status}
                  </Badge>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-muted-foreground">Price</p>
                  <p className="font-semibold">₹{ipo.price.toFixed(2)}</p>
                </div>

                {ipo.gmp !== undefined && ipo.gmp !== null ? (
                  <div>
                    <p className="text-muted-foreground">GMP</p>
                    <p className="font-semibold text-green-600">
                      ₹{ipo.gmp.toFixed(2)}
                    </p>
                  </div>
                ) : (
                  <div>
                    <p className="text-muted-foreground">GMP</p>
                    <p className="text-muted-foreground">Loading...</p>
                  </div>
                )}

                {ipo.openDate && (
                  <div>
                    <p className="text-muted-foreground">Open Date</p>
                    <p className="font-semibold">{ipo.openDate}</p>
                  </div>
                )}

                {ipo.closeDate && (
                  <div>
                    <p className="text-muted-foreground">Close Date</p>
                    <p className="font-semibold">{ipo.closeDate}</p>
                  </div>
                )}

                {ipo.listingDate && (
                  <div>
                    <p className="text-muted-foreground">Listing Date</p>
                    <p className="font-semibold">{ipo.listingDate}</p>
                  </div>
                )}

                {ipo.sector && (
                  <div>
                    <p className="text-muted-foreground">Sector</p>
                    <p className="font-semibold">{ipo.sector}</p>
                  </div>
                )}
              </div>

              {error && (
                <p className="text-xs text-yellow-600 mt-2">
                  ⚠️ {error}
                </p>
              )}
            </div>
          ))}
        </div>

        {ipos.length === 0 && !loading && (
          <p className="text-center text-muted-foreground py-8">
            No IPOs found. Check your API configuration.
          </p>
        )}
      </CardContent>
    </Card>
  );
}
