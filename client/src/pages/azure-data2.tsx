import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Sidebar } from "@/components/Sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Server, RefreshCw, CheckCircle2, XCircle, AlertTriangle, Loader2 } from "lucide-react";

export default function AzureData2() {
  const [selectedTable, setSelectedTable] = useState<string | null>(null);

  const statusQuery = useQuery<{ connected: boolean; message: string }>({
    queryKey: ["/api/azure2/status"],
    refetchInterval: false,
  });

  const tablesQuery = useQuery<string[]>({
    queryKey: ["/api/azure2/tables"],
    enabled: statusQuery.data?.connected === true,
  });

  const tableDataQuery = useQuery<any[]>({
    queryKey: ["/api/azure2/query", selectedTable],
    queryFn: async () => {
      const res = await fetch(`/api/azure2/query?table=${encodeURIComponent(selectedTable!)}`);
      if (!res.ok) throw new Error(await res.text());
      return res.json();
    },
    enabled: !!selectedTable && statusQuery.data?.connected === true,
  });

  const isConnected = statusQuery.data?.connected === true;

  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      <main className="flex-1 overflow-auto">
        <div className="p-8 max-w-7xl mx-auto space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold tracking-tight" data-testid="text-page-title">Azure SQL Server 2</h1>
              <p className="text-muted-foreground mt-1">View data from your second Azure SQL Server</p>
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
                <CardTitle className="text-base">Available Tables</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2" data-testid="table-list">
                  {tablesQuery.data.length === 0 ? (
                    <p className="text-muted-foreground text-sm">No tables found in this database.</p>
                  ) : (
                    tablesQuery.data.map((table: string) => (
                      <Badge
                        key={table}
                        variant={selectedTable === table ? "default" : "secondary"}
                        className="cursor-pointer"
                        onClick={() => setSelectedTable(table)}
                        data-testid={`badge-table-${table}`}
                      >
                        {table}
                      </Badge>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {isConnected && selectedTable && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">
                  Table: {selectedTable}
                </CardTitle>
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
                ) : tableDataQuery.data && tableDataQuery.data.length > 0 ? (
                  <div className="overflow-x-auto">
                    <Table data-testid="table-azure2-data">
                      <TableHeader>
                        <TableRow>
                          {Object.keys(tableDataQuery.data[0]).map((col) => (
                            <TableHead key={col}>{col}</TableHead>
                          ))}
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {tableDataQuery.data.map((row: any, i: number) => (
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
