import type { mars, marsTile } from "../map/mapTypes";
import "./map.css"
import { useState } from "react";

interface map{
    mappy:mars
}

const zooms = [10,20,50,100,201]
//num tiles to render at once


//x,y is the current cell, size is the range(width/height of the map to simplify), mappy is map
//simplifies the map with the most common cell
function getSimplifiedMap(mappy:mars,x:number,y:number,size:number){
    const width = mappy.length
    const height = mappy[0].length
    //works bc i always use squares
    //so mappy[n].length = mappy[0].length

    const startX = Math.floor(x*width/size)
    const endX  = Math.floor((x+1)*width/size)
    const startY = Math.floor(y*height/size)
    const endY = Math.floor((y+1)*height/size)
    let flat = 0
    let rocky = 0
    let crater = 0
    let building = null

    //sums all tile types to find most common type
    // building is just there because if a tile has a building
    //then it'll just show the building isntead of the terrian
    //right now that doesn't really matter, but later, it'll
    //give you a rough idea where the building is.
    for(let x = startX; x<endX; x++){
        for(let y = startY;y<endY;y++){
            const tempTile = mappy[x][y]
            if(tempTile.type==="crater")
                crater++
            if(tempTile.type==="flat")
                flat++
            if(tempTile.type==="rocky")
                rocky++
            if(tempTile.building!==null && building === null)
                building=tempTile.building
        }
    }

    //find most common type
    let type:marsTile = "flat"
    if(rocky>flat){
        type="rocky"
        if(crater>rocky)
            type="crater"
    }
    if(crater>flat)
        type="crater"

    return {type,building}
}

function MarsMap({mappy}:map){
    //zoom level index
    const [zoom,setZoom] = useState(0)
    const size = zooms[zoom]
    //12 px standard and then find size of tile
    const tileSize = 201*12/size
    //make the tiles to display
    let tiles = []
    for(let x =0;x<size;x++){
        for(let y = 0; y<size;y++){
            //this is where simplification happens
            const tile = getSimplifiedMap(mappy,x,y,size)
            tiles.push(<div key={`${x},${y}`} className={`tile ${tile.type}`}></div>)
        }
    }
    return(
        <>
        <div className="zooms">
            <button onClick={()=>setZoom(Math.max(0,zoom-1))} disabled={zoom===0}>
                -
            </button>
            <p>{size}x{size}</p>
            <button onClick={()=>setZoom(Math.min(zooms.length-1,zoom+1))} disabled={zoom===zooms.length-1}>
                +
            </button>
        </div>
        <div className="map" style={{gridTemplateColumns: `repeat(${size},${tileSize}px)`,gridTemplateRows: `repeat(${size},${tileSize}px)`}}>{tiles}</div>
        </>
    )
}

export default MarsMap