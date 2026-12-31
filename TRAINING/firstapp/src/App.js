import { useState, useEffect } from 'react';

const App = () => {
  const [state, setState] = useState('');

  useEffect(() => {
    let isMounted = true;

    console.log("mount")

    async function fetchData() {
      const result = await Promise.resolve(['hello', 'world']);

      if (isMounted) {
        setState(result);
      }
    }

    fetchData();

    return () => {
      isMounted = false;
      console.log("unmount")
    };
  }, []);

  return (
    <div>
      <h2>State: {JSON.stringify(state)}</h2>
    </div>
  );
};

export default App;