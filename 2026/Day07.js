const fs = require('fs');
require('../inputs/utils.js');
const [year, day] = [2026, 7]
const input = fs.readFileSync(`../inputs/advent_of_code/${year}/day${day}.txt`, { encoding: "utf8", flag: "a+", });

let grid = {}

const expandFrom = (ins) => {
    let [id1,xOffset,yOffset,_,id2] = ins
    return [ins,[id2,-1*xOffset,-1*yOffset,'from',id1]]
}

// Remove if between and midpoint is known, ends only occur once

let lines = input.trim().split(/[\r\n]+/g).map((x,i)=>x.match(/between|from|at|[A-Z0-9+-]+/g).map((y)=>isNaN(y)?y:parseInt(y))).flatMap((ins)=>{
    if(ins.includes('at')) return [ins]
    if(ins.includes('from')) return expandFrom(ins)

    let [id,_,n1,n2] = ins
    return n2.localeCompare(n1) === -1 ? [[id,_,n2,n1]] : [ins]
})
lines.filter((ins)=>ins.includes('between')).forEach((ins,i,a)=>{
    
        console.log(a.filter((ins2)=>ins2.includes(ins.at(-1)) && ins2.includes(ins.at(-2))))
    
})


console.log('lines length is ',lines.length,' nodes length is ',new Set(lines.join(' ').match(/[A-Z]+/g)).size)

lines.filter((ins)=>ins.includes('between')).forEach((ins)=>{
    let [id1,_,id2,id3] = ins
    //console.log('       ')
    //console.log(ins)
    let id2From = lines.find((ins)=>ins.includes('from') && ins[0] === id2)
    let id3From = lines.find((ins)=>ins.includes('from') && ins[0] === id3)

    if(id2From && id3From && id2From[1] === id3From[1] && id2From[2] === id3From[2]){
        let p1 = id2From.at(-1)
        let p2 = id3From.at(-1)
        let pBetween = lines.find((ins)=>ins.includes('between') && ins.slice(-2).includes(p1) && ins.slice(-2).includes(p2))
        if(pBetween && !lines.some((ins)=>ins.includes('from') && ins[0] === id1 && ins.at(-1) === pBetween[0])){
        let [newIns1,newIns2] = expandFrom([id1,id2From[1],id2From[2],'from',pBetween[0]])
        
        lines.push(newIns1,newIns2)
        }


    }
})

lines = lines.filter((ins,i,a)=>i === a.findIndex((ins2)=>ins.join(' ') === ins2.join(' ')))



let fromIgnore = new Set(),betweenIgnore = new Set()

let dupeCounts = lines.filter((ins)=>!ins.includes('at')).flatMap((ins)=>ins.includes('from') ? [ins.slice(1,-1).join(' ')]:[ins.slice(0,2).join(' '),ins.slice(-3).join(' ')]).filter((x)=>(x.includes('from') && !fromIgnore.has(x)) || (x.includes('between') && !betweenIgnore.has(x))).counts()

Object.keys(dupeCounts).filter((k)=>dupeCounts[k]>2).forEach((k)=>console.log(k,dupeCounts[k],lines.filter((ins)=>ins.join(' ').startsWith(k))))

console.log(lines.filter((ins)=>ins.includes('HFM') || ins.includes('SSGJS')))

console.log(lines.filter((ins)=>ins.includes('JTCPKJ') || ins.includes('PFBHTR')))


while(Object.keys(dupeCounts).some((k)=>dupeCounts[k]>1)){
    let key = Object.keys(dupeCounts).find((k)=>dupeCounts[k]>1)
    //console.log('key is ',key)
    if(key.includes('from')){
        let [[id1,x1,y1,_,fId1],[id2,x2,y2,__,fId2]] = lines.filter((ins3)=>ins3.includes('from') && ins3.slice(1,-1).join(' ') === key)
        if(id1 === id2 && fId1 !== fId2){
            let delInd = lines.findIndex((ins3)=>ins3.join('') === [id2,x2,y2,__,fId2].join(''))
            lines.splice(delInd,1)
            
            lines = lines.map((ins)=>ins.map((y)=>y === fId2 ? fId1 : y))
        } else if (fId1 === fId2 && id1 !== id2){
            let delInd = lines.findIndex((ins3)=>ins3.join('') === [id2,x2,y2,__,fId2].join(''))
            lines.splice(delInd,1)
            lines = lines.map((ins)=>ins.map((y)=>y === id2 ? id1 : y))
        } else {
            console.log('WEIRD',key,[id1,x1,y1,_,fId1],[id2,x2,y2,__,fId2])
            fromIgnore.add(key)
        }
    } else if (key.endsWith('between')){
        let matches = lines.filter((ins)=>ins.join(' ').startsWith(key)).map((ins)=>ins.slice(-2))

        let matchCounts = matches.flat().counts()
        let matchKey = Object.keys(matchCounts).find((k)=>matchCounts[k]>1)

        if(!matchKey){
            console.log('no matchkey',key)
            betweenIgnore.add(key)
            //continue;
        } else {
//console.log('key is ',key,' matches',matches,' matchCounts',matchCounts,'matchKey',matchKey)
        let [[id1,id2],[id3,id4]] = matches.filter((n)=>n.includes(matchKey))
        if(id1 === matchKey){
            if(id3 === matchKey && id2 !== id4){
                let delInd = lines.findIndex((ins)=>ins.join(' ') === key+' '+id3+' '+id4)
                lines.splice(delInd,1)
                lines = lines.map((ins)=>ins.map((y)=>y === id4 ? id2 : y))

                //lines = lines.map((ins)=>ins.map((y)=>y === id2 ? id1 : y))
            } else if (id4 === matchKey && id2 !== id3){
                let delInd = lines.findIndex((ins)=>ins.join(' ') === key+' '+id3+' '+id4)
                lines.splice(delInd,1)
                lines = lines.map((ins)=>ins.map((y)=>y === id3 ? id2 : y))
            }
        } else if (id2 === matchKey) {
            if(id3 === matchKey && id1 !== id4){
                let delInd = lines.findIndex((ins)=>ins.join(' ') === key+' '+id3+' '+id4)
                lines.splice(delInd,1)
                lines = lines.map((ins)=>ins.map((y)=>y === id4 ? id1 : y))

                //lines = lines.map((ins)=>ins.map((y)=>y === id2 ? id1 : y))
            } else if (id4 === matchKey && id1 !== id3){
                let delInd = lines.findIndex((ins)=>ins.join(' ') === key+' '+id3+' '+id4)
                lines.splice(delInd,1)
                lines = lines.map((ins)=>ins.map((y)=>y === id3 ? id1 : y))
            }
        }
        }

        

        if(matches.some((ins)=>!ins.includes(matchKey))){
            betweenIgnore.add(key)
        }
    } else if(key.startsWith('between')){
        let [[id1,_,n1,n2],[id2,__,n3,n4]] = lines.filter((ins)=>ins.join(' ').endsWith(key))
        if(id1 !== id2){
            let delInd = lines.findIndex((ins)=>ins.join(' ') === id2+' '+key)
            lines.splice(delInd,1)
            lines = lines.map((ins)=>ins.map((y)=>y === id2 ? id1 : y))
        } else {
            console.log('between endswith wrong',key,[[id1,_,n1,n2],[id2,__,n3,n4]])
        }

    }
lines.filter((ins)=>ins.includes('between')).forEach((ins)=>{
    let [id1,_,id2,id3] = ins
    //console.log('       ')
    //console.log(ins)
    let id2From = lines.find((ins)=>ins.includes('from') && ins[0] === id2)
    let id3From = lines.find((ins)=>ins.includes('from') && ins[0] === id3)

    if(id2From && id3From && id2From[1] === id3From[1] && id2From[2] === id3From[2]){
        let p1 = id2From.at(-1)
        let p2 = id3From.at(-1)
        let pBetween = lines.find((ins)=>ins.includes('between') && ins.slice(-2).includes(p1) && ins.slice(-2).includes(p2))
        if(pBetween && !lines.some((ins)=>ins.includes('from') && ins[0] === id1 && ins.at(-1) === pBetween[0])){
        let [newIns1,newIns2] = expandFrom([id1,id2From[1],id2From[2],'from',pBetween[0]])
        
        lines.push(newIns1,newIns2)
        }


    }
})
lines = lines.filter((ins,i,a)=>i === a.findIndex((ins2)=>ins.join(' ') === ins2.join(' ')))

    dupeCounts = lines.filter((ins)=>!ins.includes('at')).flatMap((ins)=>ins.includes('from') ? [ins.slice(1,-1).join(' ')]:[ins.slice(0,2).join(' '),ins.slice(-3).join(' ')]).filter((x)=>x.includes('from') ? !fromIgnore.has(x) : !betweenIgnore.has(x)).counts()
}

console.log('lines length is ',lines.length,' nodes length is ',new Set(lines.join(' ').match(/[A-Z]+/g)).size)



//console.log(Object.entries(dupeCounts).filter(([k,v])=>v>2).map(([k,v])=>[k,v,...lines.filter((ins)=>ins.join(' ').startsWith(k))]))
  // let fromCounts = lines.flatMap((ins)=>ins.includes('from') ? [ins.slice(1,-1).join(' ')]:[]).filter((x)=>!fromIgnore.has(x)).counts()
//console.log(fromCounts)

//let count2 = Object.keys()

// while(Object.keys(fromCounts).some((k)=>fromCounts[k]>1)){
//     let key = Object.keys(fromCounts).find((k)=>fromCounts[k]>1)

//     let [[id1,x1,y1,_,fId1],[id2,x2,y2,__,fId2]] = lines.filter((ins3)=>ins3.includes('from') && ins3.slice(1,-1).join(' ') === key)

//     if(id1 === id2){
//         let delInd = lines.findIndex((ins3)=>ins3.join('') === [id2,x2,y2,__,fId2].join(''))
//         lines.splice(delInd,1)
        
//         lines = lines.map((ins)=>ins.map((y)=>y === fId2 ? fId1 : y))
//     } else if (fId1 === fId2){
//         let delInd = lines.findIndex((ins3)=>ins3.join('') === [id2,x2,y2,__,fId2].join(''))
//         lines.splice(delInd,1)
//         lines = lines.map((ins)=>ins.map((y)=>y === id2 ? id1 : y))
//     } else {
//         console.log('WEIRD',key,[id1,x1,y1,_,fId1],[id2,x2,y2,__,fId2])
//         fromIgnore.add(key)
//     }

//     fromCounts = lines.flatMap((ins)=>ins.includes('from') ? [ins.slice(1,-1).join(' ')]:[]).filter((x)=>!fromIgnore.has(x)).counts()
// }








//console.log('lines length is ',lines.length,' nodes length is ',new Set(lines.join(' ').match(/[A-Z]+/g)).size)

lines = lines.flatMap((ins)=>{
    if(!ins.includes('at')) return [ins]
    let [id,_,x,y] = ins
    grid[id] = [+x,+y]
    return []
})

//console.log(lines.filter((ins)=>ins.includes('NJ')||ins.includes('DQTVF')||ins.includes('PBP')||ins.includes('FV')))

//console.log(lines.slice(0,5))

const between = ([id1,_,id2,id3]) => {
    if(grid[id1] && grid[id2] && grid[id3]) return []

    if([id1,id2,id3].filter((k)=>!grid[k]).length !== 1) return [[id1,_,id2,id3]]

    if(!grid[id1]){
    let [x1,y1] = grid[id2]
    let [x2,y2] = grid[id3]
    let xDist = Math.abs((x1-x2)/2)
    let yDist = Math.abs((y1-y2)/2)
    grid[id1] = [Math.min(x1,x2)+xDist,Math.min(y1,y2)+yDist]
    } else if (!grid[id2]){
        let [x1,y1] = grid[id1]
        let [x2,y2] = grid[id3]
        let xOffset = x2>x1 ? x1-x2 : x2-x1
        let yOffset = y2>y1 ? y1-y2 : y2-y1
        grid[id2] = [x1+xOffset,y1+yOffset]
    } else if (!grid[id3]){
        let [x1,y1] = grid[id1]
        let [x2,y2] = grid[id2]
        let xOffset = x1>x2 ? x2-x1 : x1-x2
        let yOffset = y1>y2 ? y2-y1 : y1-y2
        grid[id2] = [x1+xOffset,y1+yOffset]
    }
    return []
}

//lines.forEach((s)=>console.log(s))

//console.log(grid)

const process = (ins) => {
    if (ins.includes('between')){
        return between(ins)
        //let [id,_,__,id1,___,id2] = ins.split(/[\s,]/g)
        //if(!grid[id1]||!grid[id2]) return [ins]
        //grid[id] = between(id1,id2)
       // return []
    } else if (ins.includes('from')){
        let [id1,xOffset,yOffset,_,id2] = ins
        if(grid[id1] && grid[id2]) return []
        //let [id,_,xOffset,yOffset,__,id1] = ins.split(/[\s,]/g)
        if(!grid[id1] && !grid[id2]) return [ins]

        if(!grid[id1]){
            let [ox,oy] = grid[id2]
            grid[id1] = [ox+(parseInt(xOffset)),oy+(parseInt(yOffset))]
            //console.log('id1',id1,' is now',grid[id1])
        } else {
            let [ox,oy] = grid[id1]
            grid[id1] = [ox+(-1*parseInt(xOffset)),oy+(-1*parseInt(yOffset))]
        }
        return []
    } 
    console.log('unknown',ins)
    return []
}

//console.log(process(['KJKT','+122','-68','from', 'SFGM']))


let c = 0
//while(lines.length){
while(!grid['SHOVEL']){
    c++
    lines = lines.flatMap((s)=>process(s))
    console.log(c,lines.length,Object.keys(grid).length)

}
console.log('   ')
console.log(grid['SHOVEL'])
console.log('   ')

// console.log(lines.filter((ins)=>ins.includes('HFM') || ins.includes('SSGJS')))

// console.log(lines.filter((ins)=>ins.includes('JTCPKJ') || ins.includes('PFBHTR')))

// console.log('   ')

Object.entries(grid).sort(([k1,[x1,y1]],[k2,[x2,y2]])=>x1 === x2 ? y1-y2 : x1-x2).forEach((s)=>console.log(s))

//lines.forEach((s)=>console.log(s))

let nodeCounts = lines.join(' ').match(/[A-Z]+/g).counts()

Object.entries(nodeCounts).sort((a,b)=>b[1]-a[1]).forEach(([k,v])=>{
    console.log('       ')
    console.log(k,v,lines.filter((ins)=>ins.includes(k)))
})

fromIgnore.values().forEach((k)=>console.log(k,lines.filter((ins)=>ins.join(' ').includes(k))))

betweenIgnore.values().forEach((k)=>k.endsWith('between') ? console.log(k,lines.filter((ins)=>ins.join(' ').startsWith(k)).map((ins)=>[ins,ins.map((y)=>grid[y])])):console.log(k,lines.filter((ins)=>ins.join(' ').endsWith(k)).map((ins)=>[ins,ins.map((y)=>grid[y])])))


console.log(grid)

lines = lines.map((ins)=>ins.match(/between|from|at|[A-Z0-9+-]+/g))
let bn = lines.filter((ins)=>ins.includes('between') && (grid[ins.at(-1)] || grid[ins.at(-2)]))

bn.forEach((ins)=>{
    console.log(ins,grid[ins.at(-1)],grid[ins.at(-2)])
})

console.log(lines.filter((ins)=>!ins.includes('between') && bn.some((i2)=>i2.includes(ins[0]) || i2.includes(ins.at(-1)))))



console.log(lines.filter((ins)=>ins.includes('between') && !grid[ins.at(-1)] && !grid[ins.at(-2)]))

console.log([...new Set(lines.flatMap((s)=>s.includes('between')?[s[0],s.at(-1),s.at(-2)]:[s[0],s.at(-1)]))].map((k)=>[k,lines.filter((ins)=>ins.includes(k)).length]).sort((a,b)=>b[1]-a[1]))