const fs = require('fs');
require('../inputs/utils.js');
const [year, day] = [2026, 9]
const input = fs.readFileSync(`../inputs/advent_of_code/${year}/day${day}.txt`, { encoding: "utf8", flag: "a+", });

let lines = input.trim().split(/[\r\n]+/g).map((x)=>x.split(''))

//const getNeighbours = (r,c,val) => [[r-1,c,'U'],[r+1,c,'D'],[r,c-1,'L'],]
const allowed = {
    U:{ '|':true, 'F':true, '7':true, '.':true },
    D:{ '|':true, 'L':true, 'J':true, '.':true },
    L:{ '-':true, 'L':true, 'F':true, '.':true },
    R:{ '-':true, '7':true, 'J':true, '.':true }
}

const traceDirs = {
    'F': ['D','R'],
    '7':['D','L'],
    'L':['U','R'],
    'J':['U','L'],
    '-':['L','R'],
    '|':['U','D']
}

const pipes = {'DR':'F','DL':'7','UR':'L','UL':'J','UD':'|','LR':'-'}

const oppDirs = {D:'U',U:'D',L:'R',R:'L'}

let points,byKey

class Point {
    constructor(r,c,val){
        this.key = `${r}_${c}`
        this.row = r
        this.col = c
        this.val = val
    }

    setNeighbours(){
        const getDirs = {
            'U':`${this.row-1}_${this.col}`,
            'D':`${this.row+1}_${this.col}`,
            'L':`${this.row}_${this.col-1}`,
            'R':`${this.row}_${this.col+1}`
        }

        const allKeys = Object.values(getDirs)
        if(this.val === '.'){
            let allDirs = Object.entries(getDirs).filter(([nd,nk])=>allowed[nd]?.[byKey[k]?.val])

            //this.neighbours = keys.filter((k,i)=>allowed[dirs[i]]?.[byKey[k]?.val])
        }
        
        if(this.val !== '.'){
            let dirs = traceDirs[this.val]
            let keys = dirs.map((d)=>getDirs[d])
            //console.log('val is ',this.val,' dirs is ',dirs,' keys is ',keys, 'nVals is ',keys.map((k)=>byKey[k]?.val))
            this.neighbours = keys.filter((k,i)=>allowed[dirs[i]]?.[byKey[k]?.val])
        } 
    }
}

points = lines.flatMap((row,rowInd)=>row.flatMap((val,colInd)=>val !== '#' ? [new Point(rowInd,colInd,val)] : []))

byKey = Object.fromEntries(points.map((p)=>[p.key,p]))

points.forEach((p)=>p.setNeighbours())
console.log(points)





let grid = Object.fromEntries(input.trim().split(/[\r\n]+/g).map((x)=>x.split('')).flatMap((row,rowInd)=>row.flatMap((val,colInd)=> val !== '#' ?[[`${rowInd}_${colInd}`,{row:rowInd,col:colInd,val:val}]]:[])))

//console.log(grid)
// F connects to the tile below it and the tile to the right.
// 7 connects to the tile below it and the tile to the left.
// L connects to the tile above it and the tile to the right.
// J connects to the tile above it and the tile to the left.


//const noConnect = {D:['F','7'],U:['L','J'],L:['7','J'],R:['F','L']}



const neighbours = (r,c) => [[r-1,c,'U'],[r+1,c,'D'],[r,c-1,'L'],[r,c+1,'R']].flatMap(([nr,nc,nd])=>{
    if(!grid[`${nr}_${nc}`]) return []
    let v = grid[`${nr}_${nc}`].val
    //console.log(nr,nc,nd,'val is ',val)
    return v === '.' || allowed[nd].includes(v) ? [[`${nr}_${nc}`,nd]] : []
})
let changed
do{
    changed = 0
    Object.entries(grid).filter(([k,v])=>v.val ==='.').forEach(([k,v])=>{
        let n = neighbours(v.row,v.col)
        if(n.length === 2){
            let dirs = n.map((x)=>x.at(-1)).join('')
            grid[k]['val'] = pipes[dirs]
            lines[v.row][v.col] = pipes[dirs]
            changed++
        } else if(n.filter(([nk,nd])=>grid[nk]['val'] !== '.').length === 2){
            let dirs = n.filter(([nk,nd])=>grid[nk]['val'] !== '.').map(([nk,nd])=>nd).join('')
            grid[k]['val'] = pipes[dirs]
            lines[v.row][v.col] = pipes[dirs]
            changed++
        }
    })
} while(changed)


let traceVals = {
    '|': 2,
    '-': 3,
    'F':5,
    '7': 7,
    'L': 11,
    'J': 13
}

const printTime = (o) => {
    posFactor = 1+o.row+(1000*o.col)
    return traceVals[o.val]*posFactor
}

console.log(Object.values(grid).filter((o)=>o.val !== '.').map((o)=>printTime(o)).reduce((a,c)=>a+c,0))




// connected to two pipes
// neighbours.length === 2, val === '.'

lines.forEach((r)=>console.log(r.join('')))

let pathLen = Object.keys(grid).length
let pathStart = Object.keys(grid).find((k)=>grid[k].val !== '.')

console.log(pathLen,pathStart)

Object.entries(grid).filter(([k,v])=>v.val === '.').forEach(([k,v])=>console.log(k,...neighbours(v.row,v.col).map(([nk,nd])=>[nk,nd,grid[nk].val])))


Object.entries(grid).flatMap(([k,v])=>{
    if(v.val === '.') return []
    let n = neighbours(v.row,v.col).filter(([nk,nd])=>grid[nk]['val'] !== '.')
    if(!n.length || n.length === 2) return []
    return [[k,v.val,...n.map(([nk,nd])=>[nk,nd,grid[nk].val])]]
}).forEach((x)=>console.log(x))