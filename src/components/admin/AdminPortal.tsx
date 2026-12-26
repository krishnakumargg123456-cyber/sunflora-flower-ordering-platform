import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Loader2, Lock } from 'lucide-react';
import type { CityConfig } from '../../data/storeData';
import { sunfloraApi, type AdminSessionInfo } from '../../lib/api';
import { AdminCommandCenter } from './AdminCommandCenter';
import { AdminLoginGate } from './AdminLoginGate';

interface AdminPortalProps {
  open: boolean;
  activeCity: CityConfig;
  onClose: () => void;
  onStorefrontSync: () => Promise<void>;
}

export function AdminPortal({
  open,
  activeCity,
  onClose,
  onStorefrontSync,
}: AdminPortalProps) {
  const [checking, setChecking] = useState(false);
  const [configured, setConfigured] = useState(true);
  const [session, setSession] = useState<AdminSessionInfo | null>(null);

  const checkSession = useCallback(async () => {
    setChecking(true);
    const res = await sunfloraApi.adminAuthMe();
    setChecking(false);
    if (!res.ok || !res.data) {
      setSession(null);
      setConfigured(false);
      return;
    }
    setConfigured(Boolean(res.data.configured));
    setSession(res.data.authenticated ? res.data.admin : null);
  }, []);

  useEffect(() => {
    if (!open) {
      setSession(null);
      return;
    }
    void checkSession();
  }, [open, checkSession]);

  const handleLogout = useCallback(async () => {
    await sunfloraApi.adminAuthLogout();
    setSession(null);
    onClose();
  }, [onClose]);

  const handleUnauthorized = useCallback(() => {
    setSession(null);
    void checkSession();
  }, [checkSession]);

  return (
    <AnimatePresence>
      {open && checking && (
        <motion.div
          key="admin-checking"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          role="dialog"
          aria-modal="true"
          aria-label="Verifying admin access"
          className="fixed inset-0 z-50 flex h-screen w-screen flex-col items-center justify-center bg-[#11182E] text-white"
        >
          <div className="flex flex-col items-center gap-3 rounded-3xl border border-white/15 bg-white/5 px-8 py-7 backdrop-blur-sm">
            <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[#628DEB]/40 bg-[#243B73]">
              <Lock className="h-5 w-5 text-[#F2A34A]" />
            </div>
            <div className="flex items-center gap-2 text-xs font-semibold tracking-[0.16em] text-white/80 uppercase">
              <Loader2 className="h-3.5 w-3.5 animate-spin text-[#628DEB]" />
              <span>Verifying Private Session…</span>
            </div>
          </div>
        </motion.div>
      )}

      {open && !checking && !session && (
        <AdminLoginGate
          key="admin-login"
          configured={configured}
          onSuccess={(admin) => {
            setConfigured(true);
            setSession(admin);
          }}
          onClose={onClose}
        />
      )}

      {open && !checking && session && (
        <AdminCommandCenter
          key="admin-dashboard"
          adminEmail={session.email}
          activeCity={activeCity}
          onClose={onClose}
          onLogout={() => void handleLogout()}
          onUnauthorized={handleUnauthorized}
          onStorefrontSync={onStorefrontSync}
        />
      )}
    </AnimatePresence>
  );
}
