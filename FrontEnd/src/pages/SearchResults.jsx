import { Building, ClipboardList, Search, Settings, User } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { searchAPI } from '../api/search';
import LoadingSpinner from '../components/common/LoadingSpinner';

const SearchResults = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const queryParams = new URLSearchParams(location.search);
    const keyword = queryParams.get('q') || '';

    const [results, setResults] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (keyword) {
            fetchResults();
        } else {
            setResults({
                employees: [],
                tasks: [],
                projects: [],
                trainings: [],
                surveys: []
            });
            setLoading(false);
        }
    }, [keyword]);

    const fetchResults = async () => {
        try {
            setLoading(true);
            setError(null);
            const data = await searchAPI.globalSearch(keyword);
            setResults(data);
        } catch (err) {
            console.error('Search failed:', err);
            setError('Failed to fetch search results. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const hasResults = results && Object.values(results).some(arr => arr.length > 0);

    const getIcon = (type) => {
        switch (type) {
            case 'EMPLOYEE': return <User className="h-5 w-5" />;
            case 'TASK': return <Settings className="h-5 w-5" />;
            case 'PROJECT': return <Building className="h-5 w-5" />;
            case 'TRAINING': return <ClipboardList className="h-5 w-5" />;
            case 'SURVEY': return <Search className="h-5 w-5" />;
            default: return <Search className="h-5 w-5" />;
        }
    };

    if (loading) return <LoadingSpinner />;

    return (
        <div className="max-w-7xl mx-auto px-4 py-8">
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-800 dark:text-white mb-2">
                    Search Results
                </h1>
                <p className="text-gray-600 dark:text-gray-400">
                    Showing results for <span className="font-semibold text-blue-600">"{keyword}"</span>
                </p>
            </div>

            {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-6 py-4 rounded-xl mb-8">
                    {error}
                </div>
            )}

            {!hasResults && !loading && !error && (
                <div className="text-center py-20 bg-white dark:bg-gray-800 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700">
                    <div className="flex justify-center mb-6">
                        <div className="p-6 bg-gray-50 dark:bg-gray-700 rounded-full">
                            <Search className="h-12 w-12 text-gray-400" />
                        </div>
                    </div>
                    <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-2">No results found</h2>
                    <p className="text-gray-500 dark:text-gray-400 max-w-md mx-auto">
                        We couldn't find anything matching your search. Try different keywords or check for typos.
                    </p>
                </div>
            )}

            {hasResults && (
                <div className="space-y-12">
                    {Object.entries(results).map(([category, items]) => (
                        items.length > 0 && (
                            <section key={category}>
                                <div className="flex items-center gap-3 mb-6">
                                    <div className="h-8 w-1 bg-blue-600 rounded-full"></div>
                                    <h2 className="text-xl font-bold text-gray-800 dark:text-white uppercase tracking-wider">
                                        {category}
                                    </h2>
                                    <span className="text-sm font-medium text-gray-500 bg-gray-100 dark:bg-gray-700 px-3 py-1 rounded-full">
                                        {items.length}
                                    </span>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                    {items.map((item, index) => (
                                        <div
                                            key={`${category}-${index}`}
                                            onClick={() => navigate(item.route)}
                                            className="group bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 hover:border-blue-500 dark:hover:border-blue-500 hover:shadow-xl hover:shadow-blue-500/5 transition-all duration-300 cursor-pointer"
                                        >
                                            <div className="flex items-start gap-4">
                                                <div className="h-12 w-12 bg-blue-50 dark:bg-blue-900/20 rounded-xl flex items-center justify-center text-blue-600 dark:text-blue-400 group-hover:bg-blue-600 group-hover:text-white transition-colors duration-300">
                                                    {getIcon(item.type)}
                                                </div>
                                                <div className="flex-1 min-width-0">
                                                    <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-1 truncate group-hover:text-blue-600 transition-colors">
                                                        {item.title}
                                                    </h3>
                                                    <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed font-medium">
                                                        {item.subtitle}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </section>
                        )
                    ))}
                </div>
            )}
        </div>
    );
};

export default SearchResults;
