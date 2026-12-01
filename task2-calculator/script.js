const expressionEl=document.querySelector('#expression');
const resultEl=document.querySelector('#result');
const keypad=document.querySelector('.keypad');
let expression='';
let justSolved=false;
const operators=['+','−','×','÷'];

function format(number){
  if(!Number.isFinite(number))return 'Error';
  if(Object.is(number,-0))number=0;
  const rounded=Number(number.toPrecision(11));
  return String(rounded);
}
function calculate(source){
  const tokens=[];
  let cursor=0,expectNumber=true;
  while(cursor<source.length){
    let char=source[cursor];
    if(char===' '){cursor++;continue;}
    if((char==='+'||char==='×'||char==='÷'||char==='−')&&!expectNumber){tokens.push(char);expectNumber=true;cursor++;continue;}
    let sign=1;
    if(expectNumber&&(char==='−'||char==='-')){sign=-1;cursor++;char=source[cursor];}
    if(!char||!/[0-9.]/.test(char))return null;
    let digits='',dots=0;
    while(cursor<source.length&&/[0-9.]/.test(source[cursor])){
      if(source[cursor]==='.'&&++dots>1)return null;
      digits+=source[cursor++];
    }
    if(digits==='.')return null;
    const value=sign*Number(digits);
    if(!Number.isFinite(value))return null;
    tokens.push(value);expectNumber=false;
  }
  if(expectNumber&&operators.includes(tokens.at(-1)))tokens.pop();
  if(!tokens.length)return null;
  const values=[],ops=[];
  tokens.forEach(token=>typeof token==='number'?values.push(token):ops.push(token));
  if(values.length!==ops.length+1)return null;
  for(let i=0;i<ops.length;){
    if(ops[i]==='×'||ops[i]==='÷'){
      const result=ops[i]==='×'?values[i]*values[i+1]:values[i]/values[i+1];
      values.splice(i,2,result);ops.splice(i,1);
    }else i++;
  }
  let total=values[0];
  for(let i=0;i<ops.length;i++)total=ops[i]==='+'?total+values[i+1]:total-values[i+1];
  return total;
}
function render(){
  expressionEl.textContent=expression||' ';
  const value=calculate(expression);
  resultEl.textContent=value===null?'0':format(value);
  resultEl.classList.toggle('error',resultEl.textContent==='Error');
  document.querySelector('.status').innerHTML=resultEl.textContent==='Error'?'<i></i> CHECK INPUT':'<i></i> READY';
}
function input(value){
  if(/^[0-9.]$/.test(value)){
    if(justSolved){expression='';justSolved=false;}
    const match=expression.match(/(?:^|[+−×÷])([^+−×÷]*)$/);
    const segment=match?.[1]||'';
    if(value==='.'&&segment.includes('.'))return;
    if(value==='.'&&(segment===''||operators.includes(expression.at(-1))))expression+='0';
    expression+=value;
  }else if(operators.includes(value)){
    if(justSolved)justSolved=false;
    if(!expression&&value!=='−')return;
    if(operators.includes(expression.at(-1)))expression=expression.slice(0,-1)+value;
    else expression+=value;
  }
  render();
}
function action(name){
  if(name==='clear'){expression='';justSolved=false;}
  if(name==='backspace'){expression=expression.slice(0,-1);justSolved=false;}
  if(name==='sign'){
    const match=expression.match(/(.*?)([+−×÷])?(-?\d*\.?\d+)$/);
    if(match){const before=match[1],op=match[2]||'',last=match[3];expression=before+op+(last.startsWith('−')?last.slice(1):'−'+last);}
    justSolved=false;
  }
  if(name==='percent'){
    const match=expression.match(/^(.*?)(-?\d*\.?\d+)$/);
    if(match)expression=match[1]+String(Number(match[2])/100).replace('-', '−');
    justSolved=false;
  }
  if(name==='equals'){
    const value=calculate(expression);
    if(value!==null&&Number.isFinite(value)){expression=format(value).replace('-', '−');justSolved=true;}
  }
  render();
}
keypad.addEventListener('click',event=>{
  const button=event.target.closest('button');if(!button)return;
  if(button.dataset.value)input(button.dataset.value);else action(button.dataset.action);
});
document.addEventListener('keydown',event=>{
  if(/^[0-9.]$/.test(event.key)){input(event.key);event.preventDefault();}
  else if(event.key==='+')input('+');
  else if(event.key==='-')input('−');
  else if(event.key==='*')input('×');
  else if(event.key==='/'){input('÷');event.preventDefault();}
  else if(event.key==='Enter'||event.key==='='){action('equals');event.preventDefault();}
  else if(event.key==='Backspace')action('backspace');
  else if(event.key==='Escape')action('clear');
  else if(event.key==='%')action('percent');
});
render();
