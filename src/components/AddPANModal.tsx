import { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './ui/dialog';
import { CreditCard } from 'lucide-react';
import { PANCard } from '../lib/types';

interface AddPANModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (panData: Omit<PANCard, 'id' | 'userId' | 'verified' | 'createdAt'>) => void;
}

export function AddPANModal({ isOpen, onClose, onSubmit }: AddPANModalProps) {
  const [panNumber, setPanNumber] = useState('');
  const [holderName, setHolderName] = useState('');
  const [phone, setPhone] = useState('');
  const [dmatAccount, setDmatAccount] = useState('');
  const [error, setError] = useState('');

  const validatePAN = (pan: string) => {
    const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
    return panRegex.test(pan);
  };

  const validateDMAT = (dmat: string) => {
    // DMAT format is typically 16 digits
    return /^\d{16}$/.test(dmat);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Validate PAN format
    if (!validatePAN(panNumber.toUpperCase())) {
      setError('Invalid PAN format. Format: ABCDE1234F');
      return;
    }

    // Validate phone
    if (phone.length !== 10 || !/^\d+$/.test(phone)) {
      setError('Please enter a valid 10-digit mobile number');
      return;
    }

    // Validate DMAT
    if (!validateDMAT(dmatAccount)) {
      setError('Invalid DMAT account number. Must be 16 digits');
      return;
    }

    onSubmit({
      panNumber: panNumber.toUpperCase(),
      holderName,
      phone,
      dmatAccount,
    });

    // Reset form
    setPanNumber('');
    setHolderName('');
    setPhone('');
    setDmatAccount('');
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="flex justify-center mb-4">
            <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center">
              <CreditCard className="w-6 h-6 text-blue-600" />
            </div>
          </div>
          <DialogTitle className="text-center">Add PAN & DMAT Account</DialogTitle>
          <DialogDescription className="text-center">
            Enter PAN and DMAT details to apply for IPOs
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="panNumber">PAN Number</Label>
            <Input
              id="panNumber"
              type="text"
              placeholder="ABCDE1234F"
              value={panNumber}
              onChange={(e) => setPanNumber(e.target.value.toUpperCase())}
              maxLength={10}
              required
              className="uppercase"
            />
            <p className="text-xs text-muted-foreground">
              Format: 5 letters, 4 digits, 1 letter
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="holderName">PAN Holder Name</Label>
            <Input
              id="holderName"
              type="text"
              placeholder="As per PAN card"
              value={holderName}
              onChange={(e) => setHolderName(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="dmatAccount">DMAT Account Number</Label>
            <Input
              id="dmatAccount"
              type="text"
              placeholder="16-digit DMAT account"
              value={dmatAccount}
              onChange={(e) => setDmatAccount(e.target.value.replace(/\D/g, ''))}
              maxLength={16}
              required
            />
            <p className="text-xs text-muted-foreground">
              Required for IPO allotment tracking
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="phone">Mobile Number</Label>
            <Input
              id="phone"
              type="tel"
              placeholder="10-digit mobile number"
              value={phone}
              onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
              maxLength={10}
              required
            />
            <p className="text-xs text-muted-foreground">
              OTP will be sent to this number for verification
            </p>
          </div>

          {error && (
            <div className="p-3 rounded-lg bg-destructive/10 text-destructive text-sm">
              {error}
            </div>
          )}

          <div className="flex gap-3">
            <Button type="button" variant="outline" onClick={onClose} className="flex-1">
              Cancel
            </Button>
            <Button type="submit" className="flex-1 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700">
              Send OTP
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
