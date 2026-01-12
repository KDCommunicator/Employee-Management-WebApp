import { createContext, useCallback, useContext, useEffect, useState } from 'react';

const ThemeContext = createContext();

export const useTheme = () => {
    const context = useContext(ThemeContext);
    if (!context) {
        throw new Error('useTheme must be used within a ThemeProvider');
    }
    return context;
};

export const ThemeProvider = ({ children }) => {
    // Get theme from localStorage or OS preference
    const [theme, setThemeState] = useState(() => {
        try {
            const savedTheme = localStorage.getItem('theme');
            if (savedTheme) return savedTheme;

            // Check OS preference if no saved theme
            if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
                return 'dark';
            }
            return 'light';
        } catch (error) {
            console.error('Failed to read theme:', error);
            return 'light';
        }
    });

    // Get sidebar state from localStorage
    const [sidebarCollapsed, setSidebarCollapsedState] = useState(() => {
        try {
            const saved = localStorage.getItem('sidebarCollapsed');
            return saved ? JSON.parse(saved) : false;
        } catch (error) {
            console.error('Failed to read sidebar state:', error);
            return false;
        }
    });

    // Get sidebar theme from localStorage
    const [sidebarTheme, setSidebarThemeState] = useState(() => {
        try {
            const saved = localStorage.getItem('sidebarTheme');
            return saved || 'dark'; // Default to dark (dark blue) as per user preference
        } catch (error) {
            return 'dark';
        }
    });

    // Apply theme to document
    useEffect(() => {
        const root = document.documentElement;

        // Clean up previous theme classes
        root.classList.remove('light-theme', 'dark-theme', 'dark', 'light');

        // Add current theme class
        root.classList.add(`${theme}-theme`);
        root.classList.add(theme); // Add 'dark' or 'light' for Tailwind and index.css

        // Set data attribute for CSS custom properties
        root.setAttribute('data-theme', theme);

        // Store in localStorage
        try {
            localStorage.setItem('theme', theme);
        } catch (error) {
            console.error('Failed to save theme:', error);
        }
    }, [theme]);

    // Save sidebar state to localStorage
    useEffect(() => {
        try {
            localStorage.setItem('sidebarCollapsed', JSON.stringify(sidebarCollapsed));
        } catch (error) {
            console.error('Failed to save sidebar state:', error);
        }
    }, [sidebarCollapsed]);

    // Save sidebar theme to localStorage
    useEffect(() => {
        try {
            localStorage.setItem('sidebarTheme', sidebarTheme);
        } catch (error) {
            console.error('Failed to save sidebar theme:', error);
        }
    }, [sidebarTheme]);

    // Listen for OS theme changes
    useEffect(() => {
        const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

        const handleChange = (e) => {
            // Only change if user hasn't set a preference
            if (!localStorage.getItem('theme')) {
                setThemeState(e.matches ? 'dark' : 'light');
            }
        };

        mediaQuery.addEventListener('change', handleChange);

        return () => {
            mediaQuery.removeEventListener('change', handleChange);
        };
    }, []);

    // Memoized functions for better performance
    const toggleTheme = useCallback(() => {
        setThemeState(prev => prev === 'light' ? 'dark' : 'light');
    }, []);

    const toggleSidebar = useCallback(() => {
        setSidebarCollapsedState(prev => !prev);
    }, []);

    const setTheme = useCallback((newTheme) => {
        if (newTheme === 'light' || newTheme === 'dark') {
            setThemeState(newTheme);
        }
    }, []);

    const setSidebarCollapsed = useCallback((collapsed) => {
        setSidebarCollapsedState(collapsed);
    }, []);

    const setSidebarTheme = useCallback((newTheme) => {
        if (newTheme === 'light' || newTheme === 'dark') {
            setSidebarThemeState(newTheme);
        }
    }, []);

    const toggleSidebarTheme = useCallback(() => {
        setSidebarThemeState(prev => prev === 'light' ? 'dark' : 'light');
    }, []);

    const value = {
        theme,
        sidebarCollapsed,
        sidebarTheme,
        isDark: theme === 'dark',
        isLight: theme === 'light',
        isSidebarDark: sidebarTheme === 'dark',
        toggleTheme,
        toggleSidebar,
        toggleSidebarTheme,
        setTheme,
        setSidebarCollapsed,
        setSidebarTheme
    };

    return (
        <ThemeContext.Provider value={value}>
            {children}
        </ThemeContext.Provider>
    );
};

// Export the context for direct access if needed
export { ThemeContext };

