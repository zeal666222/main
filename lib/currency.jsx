'use client';

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState
} from 'react';

const CurrencyContext = createContext(null);

export function CurrencyProvider({ children }) {
  const [currency, setCurrencyState] = useState('INR');

  const setCurrency = useCallback((value) => {
    const next = value === 'USD' ? 'USD' : 'INR';
    setCurrencyState(next);
    try {
      window.localStorage.setItem('ka_currency', next);
    } catch {
      // localStorage can be unavailable in private mode; the choice still applies for the session.
    }
  }, []);

  const money = useCallback(
    (inr, usd) => {
      const value = Number(inr || 0);
      const foreign = Number(usd || 0);
      if (currency === 'USD') {
        return `US$${foreign.toLocaleString('en-US', { maximumFractionDigits: 0 })}`;
      }
      return `₹${value.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;
    },
    [currency]
  );

  const value = useMemo(
    () => ({ currency, setCurrency, money }),
    [currency, money]
  );

  return <CurrencyContext.Provider value={value}>{children}</CurrencyContext.Provider>;
}

export function useCurrency() {
  const context = useContext(CurrencyContext);
  if (!context) throw new Error('useCurrency must be used inside CurrencyProvider');
  return context;
}

export function Price({ inr, usd, className = '', ...props }) {
  const { money } = useCurrency();
  return (
    <span className={className} {...props}>
      {money(inr, usd)}
    </span>
  );
}