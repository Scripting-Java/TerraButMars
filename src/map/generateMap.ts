import type { mars, tile } from "./mapTypes";

export function generateMap(){
    let map:mars = []
    for(let y =0;y<20;y++){
        let row:tile[] = []
        for(let x=0;x<20;x++){
            let rand = Math.random()
            let type: tile["type"]

            if(rand<0.2)
                type="crater"
            else if(rand<0.6)
                type="rocky"
            else
                type="flat"
           row.push({type,building:null})
        }
        map.push(row)
    }
    map[10][10].building={type:"commandCenter",prod:{uses:[],produces:[]}}
    return map
}