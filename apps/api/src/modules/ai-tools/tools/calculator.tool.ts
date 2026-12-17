
import { tool } from '@langchain/core/tools';
import { z } from 'zod';
import { evaluate } from 'mathjs';

export const calculatorTool = tool(
  async ({ expression }) => {
    try {
      // Restrict input to basic mathematical characters.
      const allowedCharacters = /^[0-9+\-*/%^().\s]+$/;

      if (!allowedCharacters.test(expression)) {
        return 'Error: Expression contains unsupported characters.';
      }

      // Prevent excessively long expressions.
      if (expression.length > 100) {
        return 'Error: Expression is too long.';
      }

      // Evaluate the mathematical expression.
      const result = evaluate(expression);

      // Reject invalid numerical results.
      if (typeof result !== 'number' || !Number.isFinite(result)) {
        return 'Error: Invalid mathematical result.';
      }

      return `${expression} = ${result}`;
    } catch {
      return 'Error: Invalid mathematical expression.';
    }
  },
  {
    name: 'calculator',
    description: `
        Evaluates mathematical expressions accurately.
      Use this tool whenever the user asks for calculations.
      Supports addition, subtraction, multiplication,
      division, modulo, powers and parentheses.
      Pass the complete mathematical expression.
      Example: 90+67*12
    `,
    schema: z.object({
      expression: z.string().min(1).max(100).describe('Complete mathematical expression to evalute')
    })
  },
);
