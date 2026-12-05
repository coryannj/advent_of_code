const fs = require('fs');
require('../inputs/utils.js');
const [year, day] = [2026, 5]
const input = fs.readFileSync(`../inputs/advent_of_code/${year}/day${day}.txt`, { encoding: "utf8", flag: "a+", });

const lines = input.trim().replaceAll(/\[|\]/g,'').split(/\s+/)

//let curr = '0'

const press = (curr,ins) =>{
    if(ins[0] ==='*'){
// [*A]: When pressed, multiplies the displayed value by A. If the screen currently shows 0, pushing [*11] once would leave the value as 0; if the screen currently shows 123, pushing [*11] would change the value to 1353.
return eval(curr+ins).toString().length>4 ?curr : eval(curr+ins).toString()
    } else if (ins[0] ==='/'){
        // [/A]: When pressed, divides the displayed value by A, rounded down. If the screen currently shows 118, pushing [/7] would change the value to 16; pushing [/7] again would change the value to 2.
       return Math.floor(eval(curr+ins)).toString().length>4 ? curr : Math.floor(eval(curr+ins)).toString(

        )

    } else if (ins.includes('->')){
        // [A->B]: When pressed, replaces all instances of A in the displayed value with B. If the screen currently shows 101, pushing [1->8] would change the value to 808. If the screen currently shows 0, pushing [0->8] would change the value to 8.
        let [a,b] = ins.split('->')
        return curr.replaceAll(a,b).length>4 ? curr : curr.replaceAll(a,b)
    } else if (ins === 'oct'){
        // [oct]: When pressed, replaces the displayed value with the digits of its octal representation. If the screen currently shows 123, pushing [oct] would change the value to 173; pushing [oct] a second time would change the value to 255.
        return (+curr).toString(8).length>4 ? curr : (+curr).toString(8)

    } else if (ins === 'bksp'){
        // [bksp]: When pressed, removes the rightmost digit of the displayed value. (If the displayed value only had one digit, the value becomes 0 instead.) If the screen currently shows 26, pushing [bksp] would change the value to 2; pushing [bksp] a second time would change the value to 0, and pushing [bksp] again would leave the value as 0.
        if(curr.length === 1){
            return '0'
        } else {
            return curr.slice(0,-1).length>4 ? curr: curr.slice(0,-1)
        }

    } else {
        //     [A]: When pressed, appends A to the displayed value. (If the displayed value was 0, it is replaced with A instead.) So, if the screen currently shows 0, pushing [3] once would change the value to 3, and pushing it a second time would change the value to 33.
        return `${curr}${ins}`.length>4 ? curr : curr+ins
    }



}

//console.log(press('8192','*2'))


let len = lines.length
let p2 = new Set()
let queue = new Set(['0'])
let count = 0
while(queue.size){
    count++
    queue = new Set(queue.values().flatMap((v)=>lines.flatMap((ins)=>press(v,ins))))
    let currSize = p2.size
    p2 = p2.union(queue)
    console.log(count,currSize,p2.size)
    if(p2.size === currSize) break;
    
}

p2 = new Set(p2.values().map((v)=>+v))

console.log(p2.values().reduce((a,c)=>a+c,0))

