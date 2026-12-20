export function calculate(expression: string): number {
  const clean=expression.replace(/×/g,'*').replace(/÷/g,'/').replace(/−/g,'-').replace(/(\d+(?:\.\d+)?)%/g,'($1/100)');
  if(!/^[\d+*/().\-\s]+$/.test(clean))throw new Error('Invalid expression');
  const tokens=clean.match(/\d+(?:\.\d+)?|[()+*/-]/g)||[];
  let index=0;
  function factor():number {const token=tokens[index++];if(token==='('){const n=expressionValue();if(tokens[index++]!==')')throw new Error('Missing closing bracket');return n;}if(token==='-')return -factor();const n=Number(token);if(!Number.isFinite(n))throw new Error('Invalid number');return n;}
  function term():number {let n=factor();while(tokens[index]==='*'||tokens[index]==='/'){const op=tokens[index++];const next=factor();if(op==='/'&&next===0)throw new Error('Cannot divide by zero');n=op==='*'?n*next:n/next;}return n;}
  function expressionValue():number {let n=term();while(tokens[index]==='+'||tokens[index]==='-'){const op=tokens[index++];const next=term();n=op==='+'?n+next:n-next;}return n;}
  const result=expressionValue();if(index!==tokens.length||!Number.isFinite(result))throw new Error('Invalid expression');return Math.round(result*100)/100;
}
