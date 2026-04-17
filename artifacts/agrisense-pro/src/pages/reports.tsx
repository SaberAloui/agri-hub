import { Layout } from "@/components/layout";
import { useGetReports, useGetReportTemplates } from "@workspace/api-client-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { FileText, Download, Clock, Plus, Loader2, FileJson, FileSpreadsheet } from "lucide-react";

export default function Reports() {
  const { data: reports, isLoading: loadingReports } = useGetReports();
  const { data: templates, isLoading: loadingTemplates } = useGetReportTemplates();

  return (
    <Layout>
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold tracking-tight">Reports</h2>
            <p className="text-muted-foreground">
              Generate, schedule, and download historical data reports.
            </p>
          </div>
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Custom Report
          </Button>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {loadingTemplates ? (
            Array(3).fill(0).map((_, i) => (
              <Card key={i} className="animate-pulse">
                <CardHeader className="h-24 bg-muted/50 rounded-t-lg" />
                <CardContent className="h-16" />
              </Card>
            ))
          ) : templates?.map((template) => (
            <Card key={template.id} className="flex flex-col">
              <CardHeader>
                <div className="flex justify-between items-start">
                  <CardTitle className="text-lg">{template.name}</CardTitle>
                  <FileText className="h-5 w-5 text-muted-foreground" />
                </div>
                <CardDescription className="h-10 mt-2 line-clamp-2">
                  {template.description}
                </CardDescription>
              </CardHeader>
              <CardContent className="flex-1 flex flex-col justify-end">
                <div className="flex items-center justify-between mt-4">
                  <div className="flex items-center text-xs text-muted-foreground">
                    <Clock className="mr-1 h-3 w-3" />
                    ~{template.estimated_time_minutes}m to generate
                  </div>
                  <Button size="sm" variant="secondary">Generate</Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Recent Reports</CardTitle>
          </CardHeader>
          <CardContent>
            {loadingReports ? (
              <div className="py-8 flex justify-center">
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
              </div>
            ) : reports && reports.length > 0 ? (
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Generated At</TableHead>
                      <TableHead>Size</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {reports.map((report) => (
                      <TableRow key={report.id}>
                        <TableCell className="font-medium flex items-center gap-2">
                          {report.file_format === "pdf" ? <FileText className="h-4 w-4 text-rose-500" /> :
                           report.file_format === "csv" ? <FileSpreadsheet className="h-4 w-4 text-emerald-500" /> :
                           <FileJson className="h-4 w-4 text-blue-500" />}
                          {report.name}
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className="font-normal">
                            {report.type}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {new Date(report.generated_at).toLocaleDateString()}
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {report.size_mb} MB
                        </TableCell>
                        <TableCell>
                          <Badge 
                            variant={report.status === "ready" ? "default" : report.status === "failed" ? "destructive" : "secondary"}
                            className={report.status === "ready" ? "bg-emerald-500/15 text-emerald-600 hover:bg-emerald-500/25 border-emerald-200" : ""}
                          >
                            {report.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button variant="ghost" size="sm" disabled={report.status !== "ready"}>
                            <Download className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                No reports generated yet.
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
