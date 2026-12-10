const fs = require('fs');
require('../inputs/utils.js');
const [year, day] = [2026, 10]
const input = fs.readFileSync(`../inputs/advent_of_code/${year}/day${day}.txt`, { encoding: "utf8", flag: "a+", });

let grids = input.trim().split(/[\r\n]{2}/g).map((x)=>x.split(/[\r\n]+/g).map((y)=>y.split('')))

class Point{
    constructor(r,c,v,n,d,nd){
        this.key=`${r}_${c}`
        this.row = r
        this.col=c
        this.val=v
        this.neighbours=n
        this.dirs=d
        this.nDirs = nd
    }
}
let total = []
let p2Total = []
grids.forEach((grid,gi)=>{
    //let subTotal = []
    //grid.forEach((r)=>console.log(r.join('')))
    let points = grid.flatMap((row,rowInd)=>row.flatMap((val,colInd)=>{
        if(val === '#') return []
        let neighbours = [[rowInd-1,colInd,'U'],[rowInd+1,colInd,'D'],[rowInd,colInd-1,'L'],[rowInd,colInd+1,'R']].flatMap(([nr,nc,nd])=>grid?.[nr]?.[nc] !== '#' ? [[nr,nc,nd]]:[])
        return [new Point(rowInd,colInd,val,new Set(neighbours.map(([nr,nc,nd])=>`${nr}_${nc}`)),new Set(neighbours.map(([nr,nc,nd])=>nd)),Object.fromEntries(neighbours.map(([nr,nc,nd])=>[nd,`${nr}_${nc}`])))]
    }))

    const bykey = Object.fromEntries(points.map((p)=>[p.key,p]))
//if(gi ===2)console.log(bykey)
    const bfs = (startKey,endKeys) => {
      //  console.log('startkey',startKey,endKeys)
        let queue = new Set([startKey])
        let seen = new Set()
        let steps = 0
        let dist = {}
        dist[startKey]=0
        while(queue.size){
            steps++
            seen = seen.union(queue)
            queue = new Set(queue.values().flatMap((k)=>{
                let next = bykey?.[k]?.['neighbours'].difference(seen)
                next.values().forEach((nk)=>dist[nk]=steps)
                return next
            }))
            //console.log(seen,queue)
        }
        return dist
    }

    const robots = points.filter((p)=>p.val === '@').sort((a,b)=>a.col-b.col).map((p)=>p.key)
    const shelters = points.filter((p)=>p.val === 'S').sort((a,b)=>a.col-b.col).map((p)=>p.key)

    let p2EndKey = JSON.stringify(shelters)
    
    let distances = shelters.reduce((a,c)=>{return {...a,...bfs(c,robots)}},{})
    let maxDist = Math.max(...Object.values(distances))*robots.length
    
    // robots.forEach((r)=>{
    //     let s = bfs(r,shelters)
    //     //console.log(r,s)
    //     subTotal.push(s)
    // })
    //console.log('       ')
    //console.log('p1',subTotal)
    //console.log(gi,points.length)



    const findAll = (r,end,maxDist) => {
        let queue = new Map(Array(maxDist+1).fill(0).map((x,i)=>[i,[]]))
        let memo = {}
        memo[JSON.stringify(r)] = 0
        const getDist = (state) => state.reduce((a,c)=>a+distances[c],0)
        const getMinDist = (state) => Math.max(...state.map((s)=>distances[s]))
        let startDist = getDist(r)
        queue.get(startDist).push([0,r])
        console.log('                   ')
        console.log(end,maxDist,queue.size,'startDist',startDist,[0,r])
        let endState = Infinity
        let rounds = 0
        outer:{
            while(queue.entries().some(([k,v])=>v.length)){
                rounds++
                //let newQueue = new Map(Array(maxDist+1).fill(0).map((x,i)=>[i,[]]))
                //let minDist = Math.min(...queue.keys().filter((k)=>queue.get(k).length))
                let [nk,nv] = queue.entries().find(([k,v])=>v.length)
                if(rounds%10000===0){
                    console.log('   ')
                    console.log(rounds,'nk is ',nk,' nv.len',nv.length)
                }
                

                queue.set(nk,[])
                //for(const[nd,nv] of queue.entries().filter(([k,v])=>v.length && k<=minDist+8)){
                    for(const [steps,state] of nv.filter(([stp,st])=>stp+getMinDist(st)<endState && stp===memo[JSON.stringify(st)])){
                        //console.log('steps,state',steps,state)
                        let newSteps = steps+1
                        for(const newState of state.reduce((a,c)=>a.union(bykey[c]['dirs']),new Set()).values().map((d)=>state.map((k)=>bykey[k]['nDirs']?.[d]||k))){
                            let key = JSON.stringify(newState)
                            if(key === end){
                                if(newSteps<endState){
                                    console.log('new end found',newSteps)
                                    endState=newSteps
                                } 
                            } else {
                        //console.log('newstate is ',key,'sdist is ',sDist,queue.get(sDist),' memo[key]',memo[key])
                                if(!memo[key] || newSteps<memo[key]){
                                    let sDist = getDist(newState)
                                    memo[key]=newSteps
                                    queue.get(sDist).push([newSteps,newState])
                                }
                            }
                            // if(key === end && newSte{
                            //     endState = newSteps
                            //    // break outer
                            // }

                        }
                    }
                //}
                //queue = newQueue
                //console.log(queue)

                //console.log(queue.entries().find(([k,v])=>v.length),queue.entries().map(([k,v])=>[k,v.length]).toArray())
            }
        }

        return endState
    }

    let p2 = findAll(robots,p2EndKey,maxDist)
    console.log(gi,' of ', grids.length,'p2',p2)
    p2Total.push(p2)
    total.push(robots.reduce((a,c)=>a+distances[c],0))
})
console.log(total,total.reduce((a,c)=>a*c,1))

console.log(p2Total,p2Total.reduce((a,c)=>a*c,1))

//15457468950