import { useState } from 'react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { CreditCard, Plus, CheckCircle2, Trash2 } from 'lucide-react';
import { PANCard } from '../lib/types';
import { AddPANModal } from './AddPANModal';
import { OTPModal } from './OTPModal';
import { motion, AnimatePresence } from 'motion/react';

interface PANPanelProps {
  panCards: PANCard[];
  onAddPAN: (pan: PANCard) => void;
  onDeletePAN: (id: string) => void;
  userId: string;
}

export function PANPanel({ panCards, onAddPAN, onDeletePAN, userId }: PANPanelProps) {
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isOTPModalOpen, setIsOTPModalOpen] = useState(false);
  const [pendingPAN, setPendingPAN] = useState<Omit<PANCard, 'id' | 'userId' | 'verified' | 'createdAt'> | null>(null);

  const maskPAN = (pan: string) => {
    if (pan.length < 10) return pan;
    return `${pan.slice(0, 5)}${'*'.repeat(4)}${pan.slice(9)}`;
  };

  const maskDMAT = (dmat: string | undefined) => {
    if (!dmat) return 'Not Set';
    if (dmat.length < 16) return dmat;
    return `${'*'.repeat(12)}${dmat.slice(12)}`;
  };

  const handlePANSubmit = (panData: Omit<PANCard, 'id' | 'userId' | 'verified' | 'createdAt'>) => {
    setPendingPAN(panData);
    setIsAddModalOpen(false);
    setIsOTPModalOpen(true);
  };

  const handleOTPVerify = () => {
    if (pendingPAN) {
      const newPAN: PANCard = {
        id: crypto.randomUUID(),
        userId,
        ...pendingPAN,
        verified: true,
        createdAt: new Date().toISOString(),
      };
      onAddPAN(newPAN);
      setIsOTPModalOpen(false);
      setPendingPAN(null);
    }
  };

  return (
    <>
      <Card className="h-full p-6 flex flex-col">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-blue-600" />
            <h2>My PAN & DMAT</h2>
          </div>
          <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
            <span className="text-xs text-blue-600">{panCards.length}</span>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto space-y-3 mb-4">
          <AnimatePresence>
            {panCards.length === 0 ? (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center py-12"
              >
                <div className="w-16 h-16 rounded-full bg-muted mx-auto mb-4 flex items-center justify-center">
                  <CreditCard className="w-8 h-8 text-muted-foreground" />
                </div>
                <p className="text-muted-foreground text-sm">
                  No PAN cards added yet
                </p>
                <p className="text-muted-foreground text-xs mt-1">
                  Add your first PAN to apply for IPOs
                </p>
              </motion.div>
            ) : (
              panCards.map((pan, index) => (
                <motion.div
                  key={pan.id}
                  initial={{ opacity: 0, scale: 0.9, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9, x: -100 }}
                  transition={{ duration: 0.3, delay: index * 0.05 }}
                  className="group"
                >
                  <Card className="p-4 hover:shadow-md transition-all border-l-4 border-l-blue-600">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded">
                            #{index + 1}
                          </span>
                          {pan.verified && (
                            <div className="flex items-center gap-1">
                              <CheckCircle2 className="w-3 h-3 text-green-600" />
                              <span className="text-xs text-green-600">Verified</span>
                            </div>
                          )}
                        </div>
                        <p className="text-muted-foreground text-sm mb-1">
                          PAN: {maskPAN(pan.panNumber)}
                        </p>
                        <p className="text-sm">{pan.holderName}</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          DMAT: {maskDMAT(pan.dmatAccount)}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          +91 {pan.phone}
                        </p>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onDeletePAN(pan.id)}
                        className="opacity-0 group-hover:opacity-100 transition-opacity text-destructive hover:text-destructive"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </Card>
                </motion.div>
              ))
            )}
          </AnimatePresence>
        </div>

        <Button
          onClick={() => setIsAddModalOpen(true)}
          className="w-full gap-2 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700"
        >
          <Plus className="w-4 h-4" />
          Add PAN & DMAT
        </Button>
      </Card>

      <AddPANModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSubmit={handlePANSubmit}
      />

      {pendingPAN && (
        <OTPModal
          isOpen={isOTPModalOpen}
          onClose={() => {
            setIsOTPModalOpen(false);
            setPendingPAN(null);
          }}
          onVerify={handleOTPVerify}
          phone={pendingPAN.phone}
        />
      )}
    </>
  );
}
