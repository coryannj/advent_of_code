const fs = require('fs');
require('../inputs/utils.js');
const input = fs.readFileSync('../inputs/2019/day13.txt', {encoding: "utf8", flag: "r", })

let lines = input.split(',').map(Number)
let score = 0

const runProgram = ({currInd,rBase,arr,inputs,outputs,done}) => {
    const ops = {
        1:(a,b,c) =>  { arr = arr.with(c,a+b); currInd+=4 },
        2:(a,b,c) =>  { arr = arr.with(c,a*b); currInd+=4 },
        3:(a)     =>  { arr = arr.with(a,inputs.shift()); currInd+=2 },
        4:(a)     =>  { outputs.push(a); currInd+=2 },
        5:(a,b)   =>  { a !== 0 ? currInd=b : currInd+=3 }, 
        6:(a,b)   =>  { a === 0 ? currInd=b : currInd+=3 }, 
        7:(a,b,c) =>  { arr[c] = a < b ? 1 : 0; currInd+=4 },
        8:(a,b,c) =>  { arr[c] = a === b ? 1 : 0; currInd+=4 },
        9:(a)     =>  { rBase += a; currInd+=2 }
    }

    while(`${arr[currInd]}`.slice(-2) !== '99' && (`${arr[currInd]}`.slice(-1) !== '3' || (`${arr[currInd]}`.slice(-1) === '3' && inputs.length>0))){
        
        let 
            ins = [c,b,a,_,op] = `${arr[currInd]}`.padStart(5,'0').split(''), 
            args
        
        if(op === '3'){
            a !== '2' ? args = [arr[currInd+1]] : args=[rBase+arr[currInd+1]]
        } else if (op === '4' || op === '9'){
            a === '0' ? args = [arr[arr[currInd+1]]] : a === '1' ? args=[arr[currInd+1]] : args=[arr[rBase+arr[currInd+1]]]
        } else {
            args = arr.slice(currInd+1, currInd+4).map((x,i)=>{
                if (i === 2){
                    return c === '2' ? x+rBase : x
                } else {
                    return [arr[x],x,arr[x+rBase]][+ins[2-i]]
                }
            })   
        }

        ops[op](...args)

        if(outputs.length%3 === 0){
            if(outputs.at(-1) === 3 || outputs.at(-1) === 4) break;
            if(outputs.slice(-3).slice(0,2).join('_') === '-1_0'){
                score = outputs.at(-1)
            }
        } 
    }
    
    return {'currInd':currInd,'rBase':rBase,'arr':arr,'inputs':inputs,'outputs':outputs,'done':`${arr[currInd]}`.slice(-2) === '99'}
}

const solve = () => {
    let state = {
                currInd:0,
                rBase:0,
                arr:lines.slice().concat(Array(1000).fill(0)),
                inputs: [],
                outputs:[],
                done:false
            }

    let ball,paddle

    while(!state.done){
        
        if(state.outputs.at(-1) === 3){
            paddle = state.outputs.slice(-3)
        } else {
            ball = state.outputs.slice(-3)
        }

        if(ball && paddle){
            if(ball[0]<paddle[0]){
                state.inputs = [-1]
            } else if (ball[0]>paddle[0]){
                state.inputs = [1]
            } else {
                state.inputs = [0]
            }
        }

        state = runProgram(state)
    }

    return state
}

console.log(solve().outputs.chunks(3).filter(([x,y,v])=>v === 2).length) // Part 1

lines[0] = 2
solve()
console.log(score) // Part 2

