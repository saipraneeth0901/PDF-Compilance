import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./ui/table";
import { Badge } from "./ui/badge";
import { Progress } from "./ui/progress";

interface CheckResult {
  rule: string;
  status: "pass" | "fail";
  evidence: string;
  reasoning: string;
  confidence: number;
}

interface ResultsTableProps {
  results: CheckResult[];
}

export const ResultsTable = ({ results }: ResultsTableProps) => {
  return (
    <div className="rounded-lg border border-border overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/50">
            <TableHead className="font-semibold">Rule</TableHead>
            <TableHead className="font-semibold w-24">Status</TableHead>
            <TableHead className="font-semibold">Evidence</TableHead>
            <TableHead className="font-semibold">Reasoning</TableHead>
            <TableHead className="font-semibold w-32">Confidence</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {results.map((result, index) => (
            <TableRow key={index} className="hover:bg-muted/30">
              <TableCell className="font-medium max-w-xs">
                {result.rule}
              </TableCell>
              <TableCell>
                {result.status === "pass" ? (
                  <Badge className="bg-success hover:bg-success/90">
                    Pass
                  </Badge>
                ) : (
                  <Badge variant="destructive">
                    Fail
                  </Badge>
                )}
              </TableCell>
              <TableCell className="max-w-md">
                <p className="text-sm text-muted-foreground line-clamp-3">
                  {result.evidence}
                </p>
              </TableCell>
              <TableCell className="max-w-md">
                <p className="text-sm text-muted-foreground line-clamp-3">
                  {result.reasoning}
                </p>
              </TableCell>
              <TableCell>
                <div className="space-y-2">
                  <Progress value={result.confidence} className="h-2" />
                  <p className="text-xs text-muted-foreground text-right">
                    {result.confidence}%
                  </p>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
};