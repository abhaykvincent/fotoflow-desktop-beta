import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const useNavigationStatus = () => {
    const [canGoBack, setCanGoBack] = useState(false);
    const [canGoForward, setCanGoForward] = useState(false);
    const location = useLocation(); // To trigger re-evaluation when location changes

    useEffect(() => {
        const updateNavigationStatus = () => {
            // react-router-dom often adds an 'idx' property to window.history.state
            // representing the current position in the history stack.
            const currentHistoryIndex = window.history.state?.idx;

            // canGoBack is true if we are not at the first entry (index > 0)
            setCanGoBack(currentHistoryIndex !== undefined && currentHistoryIndex > 0);

            // canGoForward is true if we are not at the last entry (index < total length - 1)
            // This is a heuristic and might not be perfectly accurate in all edge cases
            // (e.g., after history.replaceState or direct URL entry),
            // but it's generally reliable for typical navigation flows.
            setCanGoForward(currentHistoryIndex !== undefined && currentHistoryIndex < window.history.length - 1);
        };

        // Update status initially and whenever the location changes
        updateNavigationStatus();

        // Listen for popstate events (browser back/forward button clicks)
        window.addEventListener('popstate', updateNavigationStatus);

        // Clean up event listener
        return () => {
            window.removeEventListener('popstate', updateNavigationStatus);
        };
    }, [location]); // Depend on location to re-evaluate when react-router-dom changes it

    return { canGoBack, canGoForward };
};

export default useNavigationStatus;
