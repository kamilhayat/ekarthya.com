import { useState, useEffect, useRef } from 'react';
import { toast } from 'sonner';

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
    if (
      pincode &&
      pincode.length === 6 &&
      /^\d+$/.test(pincode) &&
      lastFetchedPincodeRef.current !== pincode
    ) {
      lastFetchedPincodeRef.current = pincode;
      setIsLoading(true);

      const baseUrl = process.env.NEXT_PUBLIC_POSTAL_PINCODE_API_URL;

      fetch(`${baseUrl}/${pincode}`)
        .then((res) => res.json())
        .then((data) => {
          setIsLoading(false);
          if (
            data &&
            data[0] &&
            data[0].Status === 'Success' &&
            data[0].PostOffice?.length > 0
          ) {
            const detectedState = data[0].PostOffice[0].State;
            setStateName(detectedState);

            if (onStateDetectedRef.current) {
              onStateDetectedRef.current(detectedState);
            }

            toast.success(`Location detected: ${detectedState}`);
          }
        })
        .catch((err) => {
          setIsLoading(false);
          console.log('Pincode fetch error:', err);
        });
    }
  }, [pincode]);

  return { isLoading, stateName };
}
