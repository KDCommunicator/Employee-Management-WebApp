import {
    ArrowDown,
    ArrowUp,
    ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight,
    Download,
    Filter,
    Search
} from 'lucide-react';
import { useMemo, useState } from 'react';

const DataTable = ({
    columns = [],
    data = [],
    loading = false,
    pagination = true,
    page = 1,
    totalPages = 1,
    totalItems = 0,
    itemsPerPage = 10,
    onPageChange,
    onSort,
    sortColumn = '',
    sortDirection = 'asc',
    onRowClick,
    rowActions,
    showSearch = false,
    showFilters = false,
    showExport = false,
    onSearch,
    onFilter,
    onExport,
    selection = false,
    selectedRows = [],
    onSelectionChange,
    emptyMessage = 'No data found',
    loadingMessage = 'Loading data...',
    striped = true,
    hoverable = true,
    compact = false,
    bordered = true
}) => {
    const [selectedAll, setSelectedAll] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [localPage, setLocalPage] = useState(page);

    const handleSort = (column) => {
        if (onSort && column.sortable) {
            onSort(column.field);
        }
    };

    const handleSelectAll = () => {
        if (!onSelectionChange) return;

        const newSelectedAll = !selectedAll;
        setSelectedAll(newSelectedAll);

        if (newSelectedAll) {
            onSelectionChange(data.map(item => item.id));
        } else {
            onSelectionChange([]);
        }
    };

    const handleSelectRow = (id) => {
        if (!onSelectionChange) return;

        const newSelected = selectedRows.includes(id)
            ? selectedRows.filter(rowId => rowId !== id)
            : [...selectedRows, id];

        onSelectionChange(newSelected);
        setSelectedAll(newSelected.length === data.length);
    };

    const handleSearch = (e) => {
        const value = e.target.value;
        setSearchTerm(value);
        if (onSearch) {
            onSearch(value);
        }
    };

    const handleExportClick = () => {
        if (onExport) {
            onExport(data);
        }
    };

    const handleFilterClick = () => {
        if (onFilter) {
            onFilter();
        }
    };

    const filteredData = useMemo(() => {
        if (!searchTerm || !onSearch) return data;

        return data.filter(item =>
            columns.some(column =>
                String(item[column.field] || '')
                    .toLowerCase()
                    .includes(searchTerm.toLowerCase())
            )
        );
    }, [data, searchTerm, columns, onSearch]);

    const startIndex = (localPage - 1) * itemsPerPage;
    const endIndex = Math.min(startIndex + itemsPerPage, filteredData.length);
    const paginatedData = pagination
        ? filteredData.slice(startIndex, endIndex)
        : filteredData;

    const getSortIcon = (column) => {
        if (sortColumn !== column.field) return null;
        return sortDirection === 'asc' ? <ArrowUp className="h-3 w-3 ml-1" /> : <ArrowDown className="h-3 w-3 ml-1" />;
    };

    if (loading) {
        return (
            <div className="bg-white rounded-2xl shadow-sm">
                <div className="p-8">
                    <div className="animate-pulse">
                        <div className="h-4 bg-gray-200 rounded w-1/4 mb-6"></div>
                        <div className="space-y-3">
                            {[...Array(5)].map((_, i) => (
                                <div key={i} className="h-12 bg-gray-200 rounded"></div>
                            ))}
                        </div>
                    </div>
                    <div className="text-center py-8">
                        <div className="inline-flex items-center text-gray-600">
                            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600 mr-2"></div>
                            {loadingMessage}
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm overflow-hidden">
            {/* Table Header Controls */}
            {(showSearch || showFilters || showExport || selection) && (
                <div className="p-4 border-b border-gray-200">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        {/* Search */}
                        {showSearch && (
                            <div className="relative flex-1 max-w-md">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                                <input
                                    type="text"
                                    placeholder="Search..."
                                    value={searchTerm}
                                    onChange={handleSearch}
                                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                />
                            </div>
                        )}

                        {/* Actions */}
                        <div className="flex items-center space-x-3">
                            {showFilters && (
                                <button
                                    onClick={handleFilterClick}
                                    className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors duration-200 flex items-center"
                                >
                                    <Filter className="h-4 w-4 mr-2" />
                                    <span className="text-sm">Filter</span>
                                </button>
                            )}

                            {showExport && (
                                <button
                                    onClick={handleExportClick}
                                    className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors duration-200 flex items-center"
                                >
                                    <Download className="h-4 w-4 mr-2" />
                                    <span className="text-sm">Export</span>
                                </button>
                            )}

                            {selection && (
                                <div className="text-sm text-gray-600">
                                    {selectedRows.length} of {filteredData.length} selected
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Table */}
            <div className="overflow-x-auto">
                <table className={`min-w-full divide-y divide-gray-200 dark:divide-slate-700 ${compact ? 'text-sm' : ''}`}>
                    <thead className="bg-gray-50 dark:bg-slate-900/50">
                        <tr>
                            {/* Selection Checkbox */}
                            {selection && (
                                <th className={`px-6 py-3 text-left ${compact ? 'text-xs' : 'text-sm'} font-medium text-gray-500 uppercase tracking-wider`}>
                                    <div className="flex items-center">
                                        <input
                                            type="checkbox"
                                            checked={selectedAll}
                                            onChange={handleSelectAll}
                                            className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                                        />
                                    </div>
                                </th>
                            )}

                            {/* Column Headers */}
                            {columns.map((column) => (
                                <th
                                    key={column.field}
                                    onClick={() => handleSort(column)}
                                    className={`px-6 py-3 text-left ${compact ? 'text-xs' : 'text-sm'} font-medium text-gray-500 uppercase tracking-wider ${column.sortable ? 'cursor-pointer hover:bg-gray-100' : ''
                                        } ${column.width ? `w-${column.width}` : ''}`}
                                >
                                    <div className="flex items-center">
                                        {column.header}
                                        {column.sortable && getSortIcon(column)}
                                    </div>
                                </th>
                            ))}

                            {/* Actions Column */}
                            {rowActions && (
                                <th className={`px-6 py-3 text-left ${compact ? 'text-xs' : 'text-sm'} font-medium text-gray-500 uppercase tracking-wider`}>
                                    Actions
                                </th>
                            )}
                        </tr>
                    </thead>

                    <tbody className={`bg-white divide-y divide-gray-200 ${striped ? 'even:bg-gray-50' : ''}`}>
                        {paginatedData.length === 0 ? (
                            <tr>
                                <td
                                    colSpan={columns.length + (selection ? 1 : 0) + (rowActions ? 1 : 0)}
                                    className="px-6 py-24 text-center"
                                >
                                    <div className="text-gray-400 mb-4">
                                        <svg className="h-12 w-12 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                        </svg>
                                    </div>
                                    <h3 className="text-lg font-medium text-gray-700 mb-2">No data available</h3>
                                    <p className="text-gray-500">{emptyMessage}</p>
                                </td>
                            </tr>
                        ) : (
                            paginatedData.map((row, rowIndex) => (
                                <tr
                                    key={row.id || rowIndex}
                                    onClick={() => onRowClick && onRowClick(row)}
                                    className={`${hoverable && onRowClick ? 'cursor-pointer hover:bg-blue-50' : ''} ${hoverable ? 'hover:bg-gray-50' : ''} transition-colors duration-150`}
                                >
                                    {/* Selection Checkbox */}
                                    {selection && (
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex items-center">
                                                <input
                                                    type="checkbox"
                                                    checked={selectedRows.includes(row.id)}
                                                    onChange={() => handleSelectRow(row.id)}
                                                    className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                                                    onClick={(e) => e.stopPropagation()}
                                                />
                                            </div>
                                        </td>
                                    )}

                                    {/* Data Cells */}
                                    {columns.map((column) => (
                                        <td
                                            key={`${rowIndex}-${column.field}`}
                                            className={`px-6 ${compact ? 'py-2' : 'py-4'} ${column.nowrap ? 'whitespace-nowrap' : ''}`}
                                        >
                                            {column.render ? column.render(row[column.field], row) : (
                                                <div className={`text-gray-900 ${compact ? 'text-sm' : ''}`}>
                                                    {row[column.field] !== undefined && row[column.field] !== null
                                                        ? row[column.field]
                                                        : <span className="text-gray-400">-</span>
                                                    }
                                                </div>
                                            )}
                                        </td>
                                    ))}

                                    {/* Row Actions */}
                                    {rowActions && (
                                        <td className={`px-6 ${compact ? 'py-2' : 'py-4'} whitespace-nowrap`}>
                                            <div className="flex items-center space-x-2" onClick={(e) => e.stopPropagation()}>
                                                {rowActions(row)}
                                            </div>
                                        </td>
                                    )}
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {/* Footer with Pagination */}
            {pagination && filteredData.length > 0 && (
                <div className="px-6 py-4 border-t border-gray-200">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        {/* Results Info */}
                        <div className="text-sm text-gray-700">
                            Showing <span className="font-medium">{startIndex + 1}</span> to{' '}
                            <span className="font-medium">{endIndex}</span> of{' '}
                            <span className="font-medium">{filteredData.length}</span> results
                            {searchTerm && (
                                <span className="text-gray-500 ml-2">
                                    (filtered from {data.length} total)
                                </span>
                            )}
                        </div>

                        {/* Pagination Controls */}
                        <div className="flex items-center space-x-2">
                            <button
                                onClick={() => {
                                    const newPage = 1;
                                    setLocalPage(newPage);
                                    onPageChange && onPageChange(newPage);
                                }}
                                disabled={localPage === 1}
                                className="p-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                <ChevronsLeft className="h-4 w-4" />
                            </button>

                            <button
                                onClick={() => {
                                    const newPage = localPage - 1;
                                    setLocalPage(newPage);
                                    onPageChange && onPageChange(newPage);
                                }}
                                disabled={localPage === 1}
                                className="p-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                <ChevronLeft className="h-4 w-4" />
                            </button>

                            <div className="flex items-center space-x-1">
                                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                                    let pageNum;
                                    if (totalPages <= 5) {
                                        pageNum = i + 1;
                                    } else if (localPage <= 3) {
                                        pageNum = i + 1;
                                    } else if (localPage >= totalPages - 2) {
                                        pageNum = totalPages - 4 + i;
                                    } else {
                                        pageNum = localPage - 2 + i;
                                    }

                                    return (
                                        <button
                                            key={pageNum}
                                            onClick={() => {
                                                setLocalPage(pageNum);
                                                onPageChange && onPageChange(pageNum);
                                            }}
                                            className={`px-3 py-1 rounded-lg ${localPage === pageNum
                                                ? 'bg-blue-600 text-white'
                                                : 'border border-gray-300 text-gray-700 hover:bg-gray-50'
                                                }`}
                                        >
                                            {pageNum}
                                        </button>
                                    );
                                })}
                            </div>

                            <button
                                onClick={() => {
                                    const newPage = localPage + 1;
                                    setLocalPage(newPage);
                                    onPageChange && onPageChange(newPage);
                                }}
                                disabled={localPage === totalPages}
                                className="p-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                <ChevronRight className="h-4 w-4" />
                            </button>

                            <button
                                onClick={() => {
                                    const newPage = totalPages;
                                    setLocalPage(newPage);
                                    onPageChange && onPageChange(newPage);
                                }}
                                disabled={localPage === totalPages}
                                className="p-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                <ChevronsRight className="h-4 w-4" />
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

// Export additional table utilities
export const TableColumn = ({ field, header, sortable = true, render, width, nowrap = false }) => ({
    field,
    header,
    sortable,
    render,
    width,
    nowrap
});

export const TableAction = ({ label, icon: Icon, onClick, color = 'blue', variant = 'default' }) => {
    const colorClasses = {
        blue: 'text-blue-600 hover:text-blue-800 hover:bg-blue-50',
        red: 'text-red-600 hover:text-red-800 hover:bg-red-50',
        green: 'text-green-600 hover:text-green-800 hover:bg-green-50',
        gray: 'text-gray-600 hover:text-gray-800 hover:bg-gray-50',
    };

    return (
        <button
            onClick={onClick}
            className={`p-2 rounded-lg transition-colors duration-200 ${colorClasses[color]}`}
            title={label}
        >
            {Icon ? <Icon className="h-4 w-4" /> : label}
        </button>
    );
};

export default DataTable;