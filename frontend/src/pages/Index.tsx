import { useState } from "react";
import { FileUpload } from "@/components/FileUpload";
import { RulesInput } from "@/components/RulesInput";
import { ResultsTable } from "@/components/ResultsTable";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

interface CheckResult {
  rule: string;
  status: "pass" | "fail";
  evidence: string;
  reasoning: string;
  confidence: number;
}

const Index = () => {
  const [file, setFile] = useState<File | null>(null);
  const [rules, setRules] = useState<string[]>(["", "", ""]);
  const [results, setResults] = useState<CheckResult[]>([]);
  const [isChecking, setIsChecking] = useState(false);

  const handleRulesChange = (index: number, value: string) => {
    const newRules = [...rules];
    newRules[index] = value;
    setRules(newRules);
  };

  const handleCheck = async () => {
    if (!file) {
      toast.error("Please upload a PDF file");
      return;
    }

    const filledRules = rules.filter(rule => rule.trim() !== "");
    if (filledRules.length === 0) {
      toast.error("Please enter at least one rule");
      return;
    }

    setIsChecking(true);
    setResults([]);

    try {
      // Convert file to base64
      const reader = new FileReader();
      reader.readAsDataURL(file);
      
      reader.onloadend = async () => {
        const base64File = reader.result as string;
        
        try {
          const response = await fetch('http://localhost:3001/check-pdf', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              file: base64File,
              fileName: file.name,
              rules: filledRules,
            }),
          });

          if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || 'Failed to check PDF');
          }

          const data = await response.json();
          setResults(data.results);
          toast.success("PDF checked successfully!");
        } catch (error) {
          console.error('Error checking PDF:', error);
          toast.error(error.message || "Failed to check PDF. Please try again.");
        }
        
        setIsChecking(false);
      };

      reader.onerror = () => {
        toast.error("Failed to read PDF file");
        setIsChecking(false);
      };
    } catch (error) {
      console.error('Error:', error);
      toast.error("An error occurred. Please try again.");
      setIsChecking(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container max-w-6xl mx-auto px-4 py-12">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="mb-4">
            <h1 className="text-4xl font-bold text-foreground">AI PDF Rule Checker</h1>
          </div>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Upload your PDF document and define custom rules. Our AI will analyze your document and provide detailed compliance results.
          </p>
        </div>

        {/* Main Content */}
        <div className="space-y-8">
          {/* Upload Section */}
          <div className="bg-card border border-border rounded-lg p-6 shadow-sm">
            <h2 className="text-xl font-semibold mb-4">
              <span className="flex items-center justify-center w-8 h-8 rounded-full bg-primary/10 text-primary font-bold text-sm">1</span>
              Upload PDF Document
            </h2>
            <FileUpload onFileSelect={setFile} selectedFile={file} />
          </div>

          {/* Rules Section */}
          <div className="bg-card border border-border rounded-lg p-6 shadow-sm">
            <h2 className="text-xl font-semibold mb-4">
              <span className="flex items-center justify-center w-8 h-8 rounded-full bg-primary/10 text-primary font-bold text-sm">2</span>
              Define Your Rules
            </h2>
            <RulesInput rules={rules} onRuleChange={handleRulesChange} />
          </div>

          {/* Check Button */}
          <div className="flex justify-center">
            <Button
              onClick={handleCheck}
              disabled={isChecking || !file}
              size="lg"
              className="px-8"
            >
              {isChecking ? (
                <>
                  Checking Document...
                </>
              ) : (
                <>
                  Check Document
                </>
              )}
            </Button>
          </div>

          {/* Results Section */}
          {results.length > 0 && (
            <div className="bg-card border border-border rounded-lg p-6 shadow-sm">
              <h2 className="text-xl font-semibold mb-4">
                <span className="flex items-center justify-center w-8 h-8 rounded-full bg-primary/10 text-primary font-bold text-sm">3</span>
                Results
              </h2>
              <ResultsTable results={results} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Index;