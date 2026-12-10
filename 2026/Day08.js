const fs = require('fs');
require('../inputs/utils.js');
const [year, day] = [2026, 8]
const input = fs.readFileSync(`../inputs/advent_of_code/${year}/day${day}.txt`, { encoding: "utf8", flag: "a+", });
let [seed,start,len] = input.trim().match(/\S+$/gm).map((x)=>isNaN(x)?x:+x)
let ogSeed = seed.split('').join('')
let step = 1

console.log(seed.length,len)

while(seed.length<start+len){
    let add = seed.slice(step-1,step-1+step)
    let inds = add.split('').reverse().map((x)=>seed.indexOf(x))
    console.log('       ')
    //console.log(step,inds.join(' '))
    //console.log(step, inds.map((x,i)=>[x,i]).reduce((a,[v,ind])=>{return a[v]? a[v].push(ind):a[v]=[ind],a},{}))
    seed+=add.split('').reverse().join('')
    console.log(ogSeed.split('').map((x)=>[x,seed.split('').flatMap((y,yi)=>x === y?[yi]:[])]))
    //console.log(step,seed)
    step++
}
console.log('password',seed.slice(start-1,start+len-1))

//let password = seed.slice(start-1,start+len-1)


let p2Len = start+100000000000000
let addLen = p2Len-ogSeed.length

let p2Step = Math.ceil(Math.sqrt(addLen*2))
console.log(p2Len,p2Step)
console.log(ogSeed.length+(((p2Step-1)*p2Step)/2))
console.log(ogSeed.length+(((p2Step-1)*p2Step)/2)+p2Step)

//console.log(seed.split('').map((x)=>ogSeed.indexOf(x)).join(''))


//let matches = [...seed.matchAll(password)].map((m)=>m.index)

//matches.slice(0,-1).forEach((x,i,a)=>console.log(x,matches[i+1],x-matches[i+1]))



