import { useCallback, useEffect, useState } from "react";

// Usage: const { data, loading, error, status, reload } = useFetch(() => getProducts(), [deps])
const useFetch = (fetcher, deps = []) => {
  const [state, setState] = useState({
    data: null,
    loading: true,
    error: null,
    status: null,
  });
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false; // ignore the result if the component is gone

    setState((prev) => ({ ...prev, loading: true, error: null, status: null }));
    fetcher()
      .then((data) => {
        if (!cancelled)
          setState({ data, loading: false, error: null, status: null });
      })
      .catch((err) => {
        if (!cancelled) {
          setState({
            data: null,
            loading: false,
            error: err.message,
            status: err.status ?? null,
          });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [...deps, reloadKey]);

  const reload = useCallback(() => setReloadKey((key) => key + 1), []);

  return { ...state, reload };
};

export default useFetch;
