import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Sidebar } from "@/components/Sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Server, RefreshCw, CheckCircle2, XCircle, AlertTriangle, Loader2, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, TableIcon, Eye } from "lucide-react";

interface PaginatedResponse {
  data: any[];
  pagination: {
    page: number;
    pageSize: number;
    totalRecords: number;
    totalPages: number;
  };
}

export default function AzureData2() {
  const [selectedTable, setSelectedTable] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const statusQuery = useQuery<{ connected: boolean; message: string }>({
    queryKey: ["/api/azure2/status"],
    refetchInterval: false,
  });

  const tablesQuery = useQuery<{ name: string; type: string }[]>({
    queryKey: ["/api/azure2/tables"],
    enabled: statusQuery.data?.connected === true,
  });

  const tableDataQuery = useQuery<PaginatedResponse>({
    queryKey: ["/api/azure2/query", selectedTable, page, pageSize],
    queryFn: async () => {
      const res = await fetch(
        `/api/azure2/query?table=${encodeURIComponent(selectedTable!)}&page=${page}&pageSize=${pageSize}`
      );
      if (!res.ok) throw new Error(await res.text());
      return res.json();
    },
    enabled: !!selectedTable && statusQuery.data?.connected === true,
  });

  const isConnected = statusQuery.data?.connected === true;
  const pagination = tableDataQuery.data?.pagination;
  const rows = tableDataQuery.data?.data ?? [];

  const handleTableChange = (table: string) => {
    setSelectedTable(table);
    setPage(1);
  };

  const handlePageSizeChange = (newSize: string) => {
    setPageSize(parseInt(newSize));
    setPage(1);
  };

  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      <main className="flex-1 overflow-auto">
        <div className="p-8 max-w-7xl mx-auto space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold tracking-tight" data-testid="text-page-title">Azure SQL Server 2</h1>
              <p className="text-muted-foreground mt-1">Browse tables and data from your Azure SQL Server</p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                statusQuery.refetch();
                if (isConnected) {
                  tablesQuery.refetch();
                  if (selectedTable) tableDataQuery.refetch();
                }
              }}
              data-testid="button-refresh"
            >
              <RefreshCw className="w-4 h-4 mr-2" />
              Refresh
            </Button>
          </div>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Server className="w-5 h-5" />
                Connection Status
              </CardTitle>
            </CardHeader>
            <CardContent>
              {statusQuery.isLoading ? (
                <div className="flex items-center gap-2 text-muted-foreground" data-testid="status-loading">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Checking connection...
                </div>
              ) : statusQuery.isError ? (
                <div className="flex items-center gap-2 text-destructive" data-testid="status-error">
                  <XCircle className="w-4 h-4" />
                  Failed to check connection status
                </div>
              ) : isConnected ? (
                <div className="flex items-center gap-2 text-green-600" data-testid="status-connected">
                  <CheckCircle2 className="w-4 h-4" />
                  {statusQuery.data.message}
                </div>
              ) : (
                <div className="space-y-2" data-testid="status-disconnected">
                  <div className="flex items-center gap-2 text-yellow-600">
                    <AlertTriangle className="w-4 h-4" />
                    {statusQuery.data?.message}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {isConnected && tablesQuery.data && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Select a Table or View</CardTitle>
              </CardHeader>
              <CardContent>
                {tablesQuery.isLoading ? (
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Loading tables...
                  </div>
                ) : tablesQuery.data.length === 0 ? (
                  <p className="text-muted-foreground text-sm">No tables found in this database.</p>
                ) : (
                  <Select
                    value={selectedTable ?? ""}
                    onValueChange={handleTableChange}
                  >
                    <SelectTrigger className="w-full max-w-md" data-testid="select-table">
                      <SelectValue placeholder="Choose a table or view to preview..." />
                    </SelectTrigger>
                    <SelectContent>
                      {tablesQuery.data.map((item) => (
                        <SelectItem key={item.name} value={item.name} data-testid={`option-table-${item.name}`}>
                          <span className="flex items-center gap-2">
                            {item.type === "View" ? <Eye className="w-3.5 h-3.5 text-blue-500" /> : <TableIcon className="w-3.5 h-3.5 text-muted-foreground" />}
                            {item.name}
                            <span className="text-xs text-muted-foreground">({item.type})</span>
                          </span>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              </CardContent>
            </Card>
          )}

          {isConnected && selectedTable && (
            <Card>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base">
                    Table: {selectedTable}
                    {pagination && (
                      <span className="text-muted-foreground font-normal ml-2 text-sm">
                        ({pagination.totalRecords.toLocaleString()} total records)
                      </span>
                    )}
                  </CardTitle>
                  {pagination && (
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-muted-foreground">Rows per page:</span>
                      <Select value={String(pageSize)} onValueChange={handlePageSizeChange}>
                        <SelectTrigger className="w-20 h-8" data-testid="select-page-size">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="10">10</SelectItem>
                          <SelectItem value="25">25</SelectItem>
                          <SelectItem value="50">50</SelectItem>
                          <SelectItem value="100">100</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                {tableDataQuery.isLoading ? (
                  <div className="flex items-center justify-center py-8 text-muted-foreground" data-testid="data-loading">
                    <Loader2 className="w-5 h-5 animate-spin mr-2" />
                    Loading records...
                  </div>
                ) : tableDataQuery.isError ? (
                  <div className="text-sm text-destructive py-4" data-testid="data-error">
                    Failed to load records from table "{selectedTable}".
                  </div>
                ) : rows.length > 0 ? (
                  <>
                    <div className="overflow-x-auto border rounded-md">
                      <Table data-testid="table-azure2-data">
                        <TableHeader>
                          <TableRow>
                            {Object.keys(rows[0]).map((col) => (
                              <TableHead key={col} className="whitespace-nowrap">{col}</TableHead>
                            ))}
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {rows.map((row: any, i: number) => (
                            <TableRow key={i} data-testid={`row-azure2-data-${i}`}>
                              {Object.values(row).map((val: any, j: number) => (
                                <TableCell key={j} className="max-w-[200px] truncate">
                                  {val === null ? <span className="text-muted-foreground italic">NULL</span> : String(val)}
                                </TableCell>
                              ))}
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>

                    {pagination && pagination.totalPages > 1 && (
                      <div className="flex items-center justify-between mt-4" data-testid="pagination-controls">
                        <p className="text-sm text-muted-foreground" data-testid="text-pagination-info">
                          Showing {((pagination.page - 1) * pagination.pageSize) + 1}–{Math.min(pagination.page * pagination.pageSize, pagination.totalRecords)} of {pagination.totalRecords.toLocaleString()}
                        </p>
                        <div className="flex items-center gap-1">
                          <Button
                            variant="outline"
                            size="icon"
                            className="h-8 w-8"
                            disabled={pagination.page <= 1}
                            onClick={() => setPage(1)}
                            data-testid="button-first-page"
                          >
                            <ChevronsLeft className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="icon"
                            className="h-8 w-8"
                            disabled={pagination.page <= 1}
                            onClick={() => setPage(p => p - 1)}
                            data-testid="button-prev-page"
                          >
                            <ChevronLeft className="w-4 h-4" />
                          </Button>
                          <span className="text-sm px-3 text-muted-foreground" data-testid="text-page-number">
                            Page {pagination.page} of {pagination.totalPages}
                          </span>
                          <Button
                            variant="outline"
                            size="icon"
                            className="h-8 w-8"
                            disabled={pagination.page >= pagination.totalPages}
                            onClick={() => setPage(p => p + 1)}
                            data-testid="button-next-page"
                          >
                            <ChevronRight className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="icon"
                            className="h-8 w-8"
                            disabled={pagination.page >= pagination.totalPages}
                            onClick={() => setPage(pagination.totalPages)}
                            data-testid="button-last-page"
                          >
                            <ChevronsRight className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    )}
                  </>
                ) : (
                  <p className="text-sm text-muted-foreground py-4" data-testid="data-empty">
                    No records found in this table.
                  </p>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </main>
    </div>
  );
}
