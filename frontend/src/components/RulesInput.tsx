import { Input } from "./ui/input";
import { Label } from "./ui/label";

interface RulesInputProps {
  rules: string[];
  onRuleChange: (index: number, value: string) => void;
}

const placeholders = [
  "e.g., The document must have a purpose section",
  "e.g., The document must mention at least one date",
  "e.g., The document must define at least one term",
];

export const RulesInput = ({ rules, onRuleChange }: RulesInputProps) => {
  return (
    <div className="space-y-4">
      {rules.map((rule, index) => (
        <div key={index} className="space-y-2">
          <Label htmlFor={`rule-${index}`} className="text-sm font-medium">
            Rule {index + 1}
          </Label>
          <Input
            id={`rule-${index}`}
            value={rule}
            onChange={(e) => onRuleChange(index, e.target.value)}
            placeholder={placeholders[index]}
            className="w-full"
          />
        </div>
      ))}
      <p className="text-xs text-muted-foreground mt-2">
        Enter up to 3 rules. Each rule should describe a requirement or expectation for the document.
      </p>
    </div>
  );
};
