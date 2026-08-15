import { useState, useEffect, useRef } from 'react';
import { toast } from 'sonner';

const STATE_MAPPINGS: Record<string, string> = {
  delhi: 'Delhi',
  'new delhi': 'Delhi',
  'nct of delhi': 'Delhi',
  odisha: 'Odisha',
  orissa: 'Odisha',
  uttaranchal: 'Uttarakhand',
  uttarakhand: 'Uttarakhand',
  'jammu & kashmir': 'Jammu and Kashmir',
  'jammu and kashmir': 'Jammu and Kashmir',
  'andaman & nicobar': 'Andaman and Nicobar Islands',
  'andaman & nicobar islands': 'Andaman and Nicobar Islands',
  'andaman and nicobar islands': 'Andaman and Nicobar Islands',
  'dadra & nagar haveli': 'Dadra and Nagar Haveli and Daman and Diu',
  'dadra and nagar haveli and daman and diu':
    'Dadra and Nagar Haveli and Daman and Diu',
  'daman & diu': 'Dadra and Nagar Haveli and Daman and Diu',
  pondicherry: 'Puducherry',
  puducherry: 'Puducherry',
};

export function usePincodeLookup(
  pincode: string | undefined,
  onStateDetected?: (stateName: string) => void,
) {
  const [isLoading, setIsLoading] = useState(false);
  const [stateName, setStateName] = useState<string | null>(null);

  // Store last fetched pincode to prevent duplicate API calls
  const lastFetchedPincodeRef = useRef<string | null>(null);
  const onStateDetectedRef = useRef(onStateDetected);

  // Keep callback ref updated
  useEffect(() => {
    onStateDetectedRef.current = onStateDetected;
  }, [onStateDetected]);

  useEffect(() => {
    const cleanPin = pincode ? pincode.trim().replace(/[^0-9]/g, '') : '';

    if (cleanPin.length === 6 && lastFetchedPincodeRef.current !== cleanPin) {
      lastFetchedPincodeRef.current = cleanPin;
      setIsLoading(true);

      const baseUrl =
        process.env.NEXT_PUBLIC_POSTAL_PINCODE_API_URL ||
        'https://api.postalpincode.in/pincode';

      fetch(`${baseUrl}/${cleanPin}`)
        .then((res) => {
          if (!res.ok) throw new Error('Network response failed');
          return res.json();
        })
        .then((data) => {
          setIsLoading(false);
          if (
            data &&
            Array.isArray(data) &&
            data[0] &&
            data[0].Status === 'Success' &&
            Array.isArray(data[0].PostOffice) &&
            data[0].PostOffice.length > 0
          ) {
            const rawState = data[0].PostOffice[0].State || '';
            const normalizedState =
              STATE_MAPPINGS[rawState.toLowerCase().trim()] || rawState.trim();

            setStateName(normalizedState);

            if (onStateDetectedRef.current) {
              onStateDetectedRef.current(normalizedState);
            }

            toast.success(`Location detected: ${normalizedState}`);
          }
        })
        .catch((err) => {
          setIsLoading(false);
          console.error('Pincode fetch error:', err);
        });
    }
  }, [pincode]);

  return { isLoading, stateName };
}
