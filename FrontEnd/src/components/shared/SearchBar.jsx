import { Camera, Command, Filter, Mic, Search, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

const SearchBar = ({
    placeholder = 'Search...',
    value = '',
    onChange,
    onSearch,
    onClear,
    autoFocus = false,
    disabled = false,
    loading = false,
    size = 'md',
    variant = 'default',
    showFilters = false,
    onFilterClick,
    showVoiceSearch = false,
    onVoiceSearch,
    showCameraSearch = false,
    onCameraSearch,
    suggestions = [],
    onSuggestionSelect,
    debounceDelay = 300,
    className = '',
    showShortcutHint = false
}) => {
    const [inputValue, setInputValue] = useState(value);
    const [showSuggestions, setShowSuggestions] = useState(false);
    const [isFocused, setIsFocused] = useState(false);
    const inputRef = useRef(null);
    const suggestionsRef = useRef(null);

    const sizeClasses = {
        sm: 'px-3 py-2 text-sm',
        md: 'px-4 py-3',
        lg: 'px-6 py-4 text-lg'
    };

    const variantClasses = {
        default: 'bg-white border border-gray-300 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-200',
        filled: 'bg-gray-100 border border-transparent focus-within:bg-white focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-200',
        outline: 'bg-transparent border-2 border-gray-200 focus-within:border-blue-500'
    };

    // Debounce effect
    useEffect(() => {
        const timer = setTimeout(() => {
            if (onChange && inputValue !== value) {
                onChange(inputValue);
            }
        }, debounceDelay);

        return () => clearTimeout(timer);
    }, [inputValue, debounceDelay, onChange, value]);

    // Update input value when prop changes
    useEffect(() => {
        setInputValue(value);
    }, [value]);

    // Close suggestions when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (suggestionsRef.current && !suggestionsRef.current.contains(event.target)) {
                setShowSuggestions(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleChange = (e) => {
        const newValue = e.target.value;
        setInputValue(newValue);
        setShowSuggestions(newValue.length > 0 && suggestions.length > 0);
    };

    const handleClear = () => {
        setInputValue('');
        setShowSuggestions(false);
        if (onClear) onClear();
        if (onChange) onChange('');
        inputRef.current?.focus();
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (onSearch) {
            onSearch(inputValue);
        }
        setShowSuggestions(false);
        inputRef.current?.blur();
    };

    const handleSuggestionSelect = (suggestion) => {
        setInputValue(suggestion);
        if (onSuggestionSelect) {
            onSuggestionSelect(suggestion);
        }
        if (onChange) {
            onChange(suggestion);
        }
        setShowSuggestions(false);
        inputRef.current?.focus();
    };

    const handleVoiceSearch = () => {
        if (onVoiceSearch) {
            onVoiceSearch();
        }
    };

    const handleCameraSearch = () => {
        if (onCameraSearch) {
            onCameraSearch();
        }
    };

    const handleFilterClick = () => {
        if (onFilterClick) {
            onFilterClick();
        }
    };

    // Keyboard shortcuts
    useEffect(() => {
        const handleKeyDown = (e) => {
            if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
                e.preventDefault();
                inputRef.current?.focus();
            }
            if (e.key === 'Escape' && isFocused) {
                setShowSuggestions(false);
                inputRef.current?.blur();
            }
        };

        document.addEventListener('keydown', handleKeyDown);
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [isFocused]);

    return (
        <div className={`relative ${className}`} ref={suggestionsRef}>
            <form onSubmit={handleSubmit} className="relative">
                <div className={`relative rounded-lg transition-all duration-200 ${variantClasses[variant]} ${isFocused ? 'shadow-lg' : 'shadow-sm'}`}>
                    {/* Search Icon */}
                    <div className="absolute left-3 top-1/2 transform -translate-y-1/2">
                        {loading ? (
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                        ) : (
                            <Search className="h-5 w-5 text-gray-400" />
                        )}
                    </div>

                    {/* Input */}
                    <input
                        ref={inputRef}
                        type="text"
                        value={inputValue}
                        onChange={handleChange}
                        onFocus={() => setIsFocused(true)}
                        onBlur={() => setTimeout(() => setIsFocused(false), 200)}
                        placeholder={placeholder}
                        disabled={disabled}
                        autoFocus={autoFocus}
                        className={`w-full bg-transparent border-none focus:outline-none focus:ring-0 ${sizeClasses[size]} ${showFilters || showVoiceSearch || showCameraSearch || showShortcutHint
                                ? 'pr-32'
                                : inputValue
                                    ? 'pr-10'
                                    : 'pr-4'
                            } ${disabled ? 'cursor-not-allowed opacity-50' : ''}`}
                    />

                    {/* Clear Button */}
                    {inputValue && !disabled && (
                        <button
                            type="button"
                            onClick={handleClear}
                            className="absolute right-3 top-1/2 transform -translate-y-1/2 p-1 text-gray-400 hover:text-gray-600"
                            aria-label="Clear search"
                        >
                            <X className="h-4 w-4" />
                        </button>
                    )}

                    {/* Action Buttons */}
                    <div className="absolute right-2 top-1/2 transform -translate-y-1/2 flex items-center space-x-1">
                        {/* Keyboard Shortcut Hint */}
                        {showShortcutHint && !isFocused && !inputValue && (
                            <div className="flex items-center px-2 py-1 border border-gray-300 rounded text-xs text-gray-500">
                                <Command className="h-3 w-3 mr-1" />
                                <span>K</span>
                            </div>
                        )}

                        {/* Camera Search */}
                        {showCameraSearch && (
                            <button
                                type="button"
                                onClick={handleCameraSearch}
                                disabled={disabled}
                                className="p-1.5 text-gray-400 hover:text-gray-600 disabled:opacity-50"
                                aria-label="Camera search"
                            >
                                <Camera className="h-4 w-4" />
                            </button>
                        )}

                        {/* Voice Search */}
                        {showVoiceSearch && (
                            <button
                                type="button"
                                onClick={handleVoiceSearch}
                                disabled={disabled}
                                className="p-1.5 text-gray-400 hover:text-gray-600 disabled:opacity-50"
                                aria-label="Voice search"
                            >
                                <Mic className="h-4 w-4" />
                            </button>
                        )}

                        {/* Filter Button */}
                        {showFilters && (
                            <button
                                type="button"
                                onClick={handleFilterClick}
                                disabled={disabled}
                                className="p-1.5 text-gray-400 hover:text-gray-600 disabled:opacity-50"
                                aria-label="Open filters"
                            >
                                <Filter className="h-4 w-4" />
                            </button>
                        )}
                    </div>
                </div>
            </form>

            {/* Suggestions Dropdown */}
            {showSuggestions && suggestions.length > 0 && (
                <div className="absolute z-50 w-full mt-1 bg-white rounded-lg shadow-lg border border-gray-200 max-h-60 overflow-y-auto">
                    <div className="py-1">
                        <div className="px-4 py-2 text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Suggestions
                        </div>
                        {suggestions.map((suggestion, index) => (
                            <button
                                key={index}
                                type="button"
                                onClick={() => handleSuggestionSelect(suggestion)}
                                className="w-full text-left px-4 py-2 hover:bg-gray-100 focus:bg-gray-100 focus:outline-none flex items-center"
                            >
                                <Search className="h-4 w-4 mr-3 text-gray-400" />
                                <span>{suggestion}</span>
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {/* Recent Searches (Optional) */}
            {isFocused && !inputValue && !showSuggestions && (
                <div className="absolute z-50 w-full mt-1 bg-white rounded-lg shadow-lg border border-gray-200">
                    <div className="py-1">
                        <div className="px-4 py-2 text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Recent Searches
                        </div>
                        {['John Doe', 'Sales Report', 'Attendance', 'Payroll March'].map((search, index) => (
                            <button
                                key={index}
                                type="button"
                                onClick={() => handleSuggestionSelect(search)}
                                className="w-full text-left px-4 py-2 hover:bg-gray-100 focus:bg-gray-100 focus:outline-none flex items-center justify-between"
                            >
                                <div className="flex items-center">
                                    <Search className="h-4 w-4 mr-3 text-gray-400" />
                                    <span>{search}</span>
                                </div>
                                <span className="text-xs text-gray-500">2h ago</span>
                            </button>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

// Advanced Search Component
export const AdvancedSearch = ({ onSearch, fields = [] }) => {
    const [searchCriteria, setSearchCriteria] = useState({});

    const handleFieldChange = (field, value) => {
        setSearchCriteria(prev => ({
            ...prev,
            [field]: value
        }));
    };

    const handleSearch = () => {
        if (onSearch) {
            onSearch(searchCriteria);
        }
    };

    const handleClear = () => {
        setSearchCriteria({});
        if (onSearch) {
            onSearch({});
        }
    };

    return (
        <div className="bg-white rounded-lg shadow-lg border border-gray-200 p-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
                {fields.map((field) => (
                    <div key={field.name}>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            {field.label}
                        </label>
                        <input
                            type={field.type || 'text'}
                            placeholder={field.placeholder}
                            value={searchCriteria[field.name] || ''}
                            onChange={(e) => handleFieldChange(field.name, e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        />
                    </div>
                ))}
            </div>

            <div className="flex justify-end space-x-3">
                <button
                    onClick={handleClear}
                    className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                >
                    Clear
                </button>
                <button
                    onClick={handleSearch}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                    Search
                </button>
            </div>
        </div>
    );
};

export default SearchBar;