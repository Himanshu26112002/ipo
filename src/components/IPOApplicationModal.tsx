import { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { CheckCircle2, TrendingUp, AlertCircle } from 'lucide-react';
import { IPO, PANCard, IPOApplication } from '../lib/types';
import { motion, AnimatePresence } from 'motion/react';
import { 
  submitIPOApplication, 
  isValidAngelOneDmat,
  getAngelOneIPORedirectURL 
} from '../services/angelOneService';
import { supabase } from '../lib/supabase';

interface IPOApplicationModalProps {
  ipo: IPO | null;
  isOpen: boolean;
  onClose: () => void;
  panCards: PANCard[];
  onSubmit: (application: IPOApplication) => void;
  userId: string;
}

export function IPOApplicationModal({ 
  ipo, 
  isOpen, 
  onClose, 
  panCards, 
  onSubmit,
  userId 
}: IPOApplicationModalProps) {
  const [selectedPAN, setSelectedPAN] = useState('');
  const [lotSize, setLotSize] = useState('1');
  const [upiId, setUpiId] = useState('');
  const [error, setError] = useState('');
  const [showSuccess, setShowSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [useAngelOne, setUseAngelOne] = useState(false);

  if (!ipo) return null;

  const verifiedPANs = panCards.filter(pan => pan.verified);
  const selectedPANCard = panCards.find(pan => pan.panNumber === selectedPAN);
  const isAngelOneAccount = selectedPANCard ? isValidAngelOneDmat(selectedPANCard.dmatAccount) : false;
  
  // Calculate price (using upper band)
  const upperPrice = parseInt(ipo.priceBand.split('-')[1].replace(/[₹,\s]/g, ''));
  const totalAmount = upperPrice * parseInt(lotSize || '1') * ipo.lotSize;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    if (verifiedPANs.length === 0) {
      setError('Please add and verify a PAN card first');
      setIsSubmitting(false);
      return;
    }

    if (!selectedPAN) {
      setError('Please select a PAN card');
      setIsSubmitting(false);
      return;
    }

    if (!selectedPANCard) {
      setError('Selected PAN card not found');
      setIsSubmitting(false);
      return;
    }

    // If Angel One account, submit through Angel One API
    if (isAngelOneAccount && useAngelOne) {
      try {
        const result = await submitIPOApplication(userId, {
          clientCode: selectedPANCard.dmatAccount,
          ipoName: ipo.companyName,
          ipoSymbol: ipo.symbol || 'UNKNOWN',
          dematAccount: selectedPANCard.dmatAccount,
          panNumber: selectedPAN,
          lotSize: parseInt(lotSize),
          price: upperPrice,
          category: 'Retail',
        });

        if (result.success) {
          setShowSuccess(true);
          // Redirect to Angel One after 2 seconds
          setTimeout(() => {
            if (result.redirectUrl) {
              window.open(result.redirectUrl, '_blank');
            } else {
              window.open(
                getAngelOneIPORedirectURL(ipo.symbol || 'UNKNOWN', selectedPANCard.dmatAccount),
                '_blank'
              );
            }
            setShowSuccess(false);
            setSelectedPAN('');
            setLotSize('1');
            setUpiId('');
            onClose();
          }, 2500);
        } else {
          setError(result.error || 'Failed to submit application');
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to submit application');
      }
      setIsSubmitting(false);
      return;
    }

    // Standard application submission (backward compatibility)
    if (!upiId || !upiId.includes('@')) {
      setError('Please enter a valid UPI ID');
      setIsSubmitting(false);
      return;
    }

    if (parseInt(lotSize) < 1) {
      setError('Lot size must be at least 1');
      setIsSubmitting(false);
      return;
    }

    const application: IPOApplication = {
      id: crypto.randomUUID(),
      userId,
      panNumber: selectedPAN,
      dmatAccount: selectedPANCard.dmatAccount,
      ipoName: ipo.companyName,
      lotSize: parseInt(lotSize),
      price: upperPrice,
      upiId,
      createdAt: new Date().toISOString(),
      status: 'Pending',
    };

    // Also save to Supabase
    try {
      await supabase.from('ipo_applications').insert({
        user_id: userId,
        pan_number: selectedPAN,
        dmat_account: selectedPANCard.dmatAccount,
        ipo_name: ipo.companyName,
        lot_size: parseInt(lotSize),
        price: upperPrice,
        upi_id: upiId,
        status: 'Pending',
        created_at: new Date().toISOString(),
      });
    } catch (err) {
      console.error('Error saving to Supabase:', err);
    }

    onSubmit(application);
    setShowSuccess(true);

    // Reset form after 2 seconds and close
    setTimeout(() => {
      setShowSuccess(false);
      setSelectedPAN('');
      setLotSize('1');
      setUpiId('');
      onClose();
    }, 2500);

    setIsSubmitting(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <AnimatePresence mode="wait">
          {!showSuccess ? (
            <motion.div
              key="form"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <DialogHeader>
                <div className="flex justify-center mb-4">
                  <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center">
                    <TrendingUp className="w-6 h-6 text-blue-600" />
                  </div>
                </div>
                <DialogTitle className="text-center">Apply for IPO</DialogTitle>
                <DialogDescription className="text-center">
                  {ipo.companyName}
                </DialogDescription>
              </DialogHeader>

              <form onSubmit={handleSubmit} className="space-y-4 py-4">
                {verifiedPANs.length === 0 && (
                  <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 text-sm">
                    ⚠️ You need to add and verify a PAN card first
                  </div>
                )}

                <div className="space-y-2">
                  <Label htmlFor="pan">Select PAN Card</Label>
                  <Select value={selectedPAN} onValueChange={setSelectedPAN} disabled={verifiedPANs.length === 0}>
                    <SelectTrigger id="pan">
                      <SelectValue placeholder="Choose a verified PAN" />
                    </SelectTrigger>
                    <SelectContent>
                      {verifiedPANs.map((pan) => (
                        <SelectItem key={pan.id} value={pan.panNumber}>
                          {pan.panNumber} - {pan.holderName}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Angel One Account Detected */}
                {isAngelOneAccount && (
                  <div className="p-4 rounded-lg bg-green-50 border border-green-200">
                    <div className="flex items-center gap-2 mb-2">
                      <CheckCircle2 className="w-5 h-5 text-green-600" />
                      <span className="font-semibold text-green-900">Angel One Account Detected</span>
                    </div>
                    <p className="text-sm text-green-800 mb-3">
                      This DMAT account is linked to Angel One. You can apply directly through Angel One's platform for a seamless experience.
                    </p>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={useAngelOne}
                        onChange={(e) => setUseAngelOne(e.target.checked)}
                        className="w-4 h-4"
                      />
                      <span className="text-sm">Apply through Angel One</span>
                    </label>
                  </div>
                )}

                <div className="space-y-2">
                  <Label htmlFor="ipoName">IPO Name</Label>
                  <Input
                    id="ipoName"
                    value={ipo.companyName}
                    disabled
                    className="bg-muted"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="lotSize">Number of Lots</Label>
                    <Input
                      id="lotSize"
                      type="number"
                      min="1"
                      value={lotSize}
                      onChange={(e) => setLotSize(e.target.value)}
                      required
                    />
                    <p className="text-xs text-muted-foreground">
                      1 lot = {ipo.lotSize} shares
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="price">Price Band</Label>
                    <Input
                      id="price"
                      value={ipo.priceBand}
                      disabled
                      className="bg-muted"
                    />
                  </div>
                </div>

                <div className="bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Total Amount</span>
                    <span className="text-blue-600">
                      ₹{totalAmount.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    {lotSize} lot(s) × {ipo.lotSize} shares × ₹{upperPrice}
                  </p>
                </div>

                {/* UPI field only for non-Angel One or if Angel One not selected */}
                {(!isAngelOneAccount || !useAngelOne) && (
                  <div className="space-y-2">
                    <Label htmlFor="upi">UPI ID</Label>
                    <Input
                      id="upi"
                      type="text"
                      placeholder="yourname@upi"
                      value={upiId}
                      onChange={(e) => setUpiId(e.target.value)}
                      required={!isAngelOneAccount || !useAngelOne}
                    />
                    <p className="text-xs text-muted-foreground">
                      UPI mandate request will be sent to this ID
                    </p>
                  </div>
                )}

                {error && (
                  <div className="p-3 rounded-lg bg-destructive/10 text-destructive text-sm flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <div className="flex gap-3 pt-2">
                  <Button type="button" variant="outline" onClick={onClose} className="flex-1" disabled={isSubmitting}>
                    Cancel
                  </Button>
                  <Button 
                    type="submit" 
                    className="flex-1 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700"
                    disabled={verifiedPANs.length === 0 || isSubmitting}
                  >
                    {isSubmitting ? 'Processing...' : useAngelOne ? 'Go to Angel One' : 'Apply for IPO'}
                  </Button>
                </div>
              </form>
            </motion.div>
          ) : (
            <motion.div
              key="success"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="py-12 text-center"
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
                className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-6"
              >
                <CheckCircle2 className="w-12 h-12 text-green-600" />
              </motion.div>
              <h3 className="text-xl mb-2">Application Submitted!</h3>
              <p className="text-muted-foreground">
                Your IPO application for {ipo.companyName} has been submitted successfully.
              </p>
              {useAngelOne ? (
                <p className="text-sm text-muted-foreground mt-2">
                  Redirecting to Angel One platform...
                </p>
              ) : (
                <p className="text-sm text-muted-foreground mt-2">
                  Check your UPI app for the mandate request.
                </p>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </DialogContent>
    </Dialog>
  );
}
