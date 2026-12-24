import React, { useState, useMemo } from 'react';
import { Button, Checkbox, Input, Pagination, Spinner } from "@/components/ui";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Icon } from "@iconify/react";

export default function DataTable({
    data = [],
    columns = [],
    loading = false,
    searchable = true,
    searchPlaceholder = "Search...",
    searchKeys = [],
    pagination = true,
    itemsPerPage = 10,
    onRowAction,
    rowActions = [],
    emptyContent = "No data found",
    selectedKeys = new Set(),
    onSelectionChange,
    selectionMode = "none"
}) {
    const [filterValue, setFilterValue] = useState("");
    const [page, setPage] = useState(1);

    // Filter data based on search
    const filteredData = useMemo(() => {
        if (!searchable || !filterValue) return data;

        return data.filter(item => {
            // If searchKeys specified, only search those fields
            if (searchKeys.length > 0) {
                return searchKeys.some(key => {
                    const value = key.split('.').reduce((obj, k) => obj?.[k], item);
                    return String(value).toLowerCase().includes(filterValue.toLowerCase());
                });
            }

            // Otherwise search all string fields
            return Object.values(item).some(value =>
                String(value).toLowerCase().includes(filterValue.toLowerCase())
            );
        });
    }, [data, filterValue, searchable, searchKeys]);

    // Paginate data
    const pages = Math.ceil(filteredData.length / itemsPerPage);
    const paginatedData = useMemo(() => {
        if (!pagination) return filteredData;

        const start = (page - 1) * itemsPerPage;
        const end = start + itemsPerPage;
        return filteredData.slice(start, end);
    }, [filteredData, page, itemsPerPage, pagination]);

    // Render cell content
    const renderCell = (item, columnKey) => {
        const column = columns.find(col => col.key === columnKey);
        if (!column) return null;

        // If custom render function provided
        if (column.render) {
            return column.render(item);
        }

        // Get value from nested key
        const value = columnKey.split('.').reduce((obj, key) => obj?.[key], item);

        // If it's an actions column
        if (columnKey === 'actions' && rowActions.length > 0) {
            return (
                <div className="flex items-center gap-2">
                    {rowActions.map((action, index) => (
                        action.isDropdown ? (
                            <DropdownMenu key={index}>
                                <DropdownMenuTrigger asChild>
                                    <Button isIconOnly size="sm" variant="light" aria-label="Row actions">
                                        <Icon icon="mdi:dots-vertical" className="text-lg" />
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent>
                                    {action.items.map((dropItem, dropIndex) => (
                                        <DropdownMenuItem
                                            key={dropIndex}
                                            destructive={dropItem.color === 'danger'}
                                            onSelect={() => dropItem.onClick(item)}
                                        >
                                            {dropItem.icon && <Icon icon={dropItem.icon} />}
                                            {dropItem.label}
                                        </DropdownMenuItem>
                                    ))}
                                </DropdownMenuContent>
                            </DropdownMenu>
                        ) : (
                            <Button
                                key={index}
                                isIconOnly={action.isIconOnly}
                                aria-label={action.isIconOnly ? action.label : undefined}
                                size="sm"
                                variant={action.variant || "light"}
                                color={action.color}
                                onPress={() => action.onClick(item)}
                                startContent={action.icon && !action.isIconOnly && <Icon icon={action.icon} />}
                            >
                                {action.isIconOnly ? <Icon icon={action.icon} /> : action.label}
                            </Button>
                        )
                    ))}
                </div>
            );
        }

        return value;
    };

    const alignClass = (align) => align === 'center' ? 'text-center' : align === 'end' ? 'text-right' : 'text-left';
    const selectable = selectionMode !== 'none';
    const isSelected = (id) => selectedKeys === 'all' || new Set(selectedKeys).has(id);
    const toggle = (id, on) => {
        const next = new Set(selectedKeys === 'all' ? data.map((d) => d.id) : selectionMode === 'multiple' ? selectedKeys : []);
        if (on) next.add(id); else next.delete(id);
        onSelectionChange?.(next);
    };
    const span = columns.length + (selectable ? 1 : 0);

    return (
        <div>
            {searchable && (
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                    <Input
                        isClearable
                        className="w-full sm:max-w-sm"
                        aria-label={searchPlaceholder}
                        placeholder={searchPlaceholder}
                        startContent={<Icon icon="mdi:magnify" />}
                        value={filterValue}
                        onClear={() => setFilterValue("")}
                        onValueChange={(v) => { setFilterValue(v); setPage(1); }}
                    />
                    <div className="text-sm text-muted-foreground">Total: {filteredData.length}</div>
                </div>
            )}
            <Table aria-label="Data table">
                <TableHeader>
                    <tr>
                        {selectable && <TableHead className="w-10"><span className="sr-only">Select</span></TableHead>}
                        {columns.map((column) => (
                            <TableHead key={column.key} className={alignClass(column.align)}>{column.label}</TableHead>
                        ))}
                    </tr>
                </TableHeader>
                <TableBody>
                    {loading ? (
                        <tr><td colSpan={span} className="py-12 text-center"><Spinner /></td></tr>
                    ) : paginatedData.length === 0 ? (
                        <tr>
                            <td colSpan={span} className="px-4 py-12 text-center text-muted-foreground">
                                <Icon icon="mdi:inbox-outline" className="mx-auto mb-2 text-3xl opacity-70" />
                                {emptyContent}
                            </td>
                        </tr>
                    ) : paginatedData.map((item, i) => (
                        <TableRow key={item.id ?? i}>
                            {selectable && (
                                <TableCell>
                                    <Checkbox aria-label="Select row" isSelected={isSelected(item.id)} onValueChange={(on) => toggle(item.id, on)} />
                                </TableCell>
                            )}
                            {columns.map((column) => (
                                <TableCell key={column.key} className={alignClass(column.align)}>{renderCell(item, column.key)}</TableCell>
                            ))}
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
            {pagination && pages > 1 && (
                <Pagination className="mt-4 justify-end" page={page} total={pages} onChange={setPage} />
            )}
        </div>
    );
}
