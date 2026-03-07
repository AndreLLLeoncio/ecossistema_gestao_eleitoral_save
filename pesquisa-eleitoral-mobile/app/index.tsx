import { useEffect, useState } from 'react';
import { Redirect } from 'expo-router';
import { getSession } from '../src/stores/session';

export default function Index() {
  const [initialRoute, setInitialRoute] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const session = await getSession();
      if (session && session.token) {
        setInitialRoute('/home');
      } else {
        setInitialRoute('/login');
      }
    })();
  }, []);

  if (!initialRoute) return null;
  return <Redirect href={initialRoute} />;
}