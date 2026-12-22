import type { buildingTypes } from "../buildings/buildingTypes";
import type { mars, marsTile } from "../map/mapTypes";
import "./map.css"
import { useState } from "react";
import rocky from "../assets/rocky.png"
import crater from "../assets/crater.png"
import flat from "../assets/flat.png"
import repair from "../assets/repair.png"
import airlock from "../assets/airlock.png"
import cc from "../assets/cc.png"
import factory from "../assets/factory.png"
import farm from "../assets/WheatFarm.png"


//images
const terrainImages = { rocky, crater, flat }

const buildingImages = { repair, airlock, commandCenter: cc, factory, farm }

interface map {
    mappy: mars,
    build: (x: number, y: number, building: buildingTypes) => void,
    costs: Record<buildingTypes, { food: number, parts: number, minerals: number }>
}

const zooms = [1, 2, 4, 5, 10, 20]
//num tiles to render at once

//x,y is the current cell, size is the range(width/height of the map to simplify), mappy is map
//simplifies the map with the most common cell
function getSimplifiedMap(mappy: mars, x: number, y: number, size: number) {
    const height = mappy.length
    const width = mappy[0].length
    //works bc i always use squares
    //so mappy[n].length = mappy[0].length

    const startX = Math.floor(x * width / size)
    const endX = Math.floor((x + 1) * width / size)
    const startY = Math.floor(y * height / size)
    const endY = Math.floor((y + 1) * height / size)
    let flat = 0
    let rocky = 0
    let crater = 0
    let building = null

    //sums all tile types to find most common type
    // building is just there because if a tile has a building
    //then it'll just show the building isntead of the terrian
    //right now that doesn't really matter, but later, it'll
    //give you a rough idea where the building is.
    for (let x = startX; x < endX; x++) {
        for (let y = startY; y < endY; y++) {
            const tempTile = mappy[y][x]
            if (tempTile.type === "crater")
                crater++
            if (tempTile.type === "flat")
                flat++
            if (tempTile.type === "rocky")
                rocky++
            if (tempTile.building !== null && building === null) {
                if (tempTile.building.type !== "commandCenter" || (x === 10 && y === 10))
                    building = tempTile.building
            }
        }
    }

    //find most common type
    let type: marsTile = "flat"
    if (rocky > flat) {
        type = "rocky"
        if (crater > rocky)
            type = "crater"
    }
    if (crater > flat)
        type = "crater"

    return { type, building }
}

function canBuild(mappy: mars, x: number, y: number, building: buildingTypes) {
    //tile in question
    let buildTerrain = false
    const tile = mappy[y][x]
    //command center is size 4
    const size = building === "commandCenter" ? 4 : 1
    //check building footprint/size
    if (x + size > mappy[0].length || y + size > mappy.length)
        return false
    //can't build on a building, would be nice though
    for (let row = y; row < y + size; row++) {
        for (let col = x; col < x + size; col++) {
            if (mappy[row][col].building !== null)
                return false
        }
    }
    //repair stations go anywhere
    if (building === "repair")
        buildTerrain = true
    if (tile.type === "flat")
        buildTerrain = true
    //not adding other terrain stuff for now

    //all adjacency conditions
    //diagonals don't work-> a normal door cant move you diagonally
    let connected = false
    if (x + 1 < mappy[0].length && (mappy[y][x + 1].building?.type === "airlock" || mappy[y][x + 1].building?.type === "commandCenter"))
        connected = true
    if (x - 1 >= 0 && (mappy[y][x - 1].building?.type === "airlock" || mappy[y][x - 1].building?.type === "commandCenter"))
        connected = true
    if (y + 1 < mappy.length && (mappy[y + 1][x].building?.type === "airlock" || mappy[y + 1][x].building?.type === "commandCenter"))
        connected = true
    if (y - 1 >= 0 && (mappy[y - 1][x].building?.type === "airlock" || mappy[y - 1][x].building?.type === "commandCenter"))
        connected = true
    return connected && buildTerrain
}

function MarsMap({ mappy, build, costs }: map) {
    //telescope v satellite ->panning v precise
    const [view, setView] = useState<"detailed" | "summary">("detailed")
    //select a tile
    const [selected, select] = useState<{ x: number, y: number } | null>(null)
    //zoom level index
    const [zoom, setZoom] = useState(0)
    const size = zooms[zoom]
    const [building, setBuilding] = useState<buildingTypes | null>(null)

    //make the tiles to display
    let tiles = []
    const selectedX = selected ? Math.floor(selected.x * size / 20) : -1
    const selectedY = selected ? Math.floor(selected.y * size / 20) : -1
    //telescope
    if (view === "detailed") {
        for (let x = 0; x < 20; x++) {
            for (let y = 0; y < 20; y++) {
                const tile = mappy[y][x]
                tiles.push(<div
                    key={`${x},${y}`}
                    className={`tile ${tile.type} ${selected?.x === x && selected?.y === y ? "selected" : ""}`}
                    onClick={() => select({ x, y })}
                    style={{ backgroundImage: `url(${terrainImages[tile.type]})` }}
                >
                    {tile.building && (
                        (tile.building.type !== "commandCenter" || (x === 10 && y === 10))
                    ) && (
                            <img
                                src={buildingImages[tile.building.type]}
                                className={tile.building.type === "commandCenter" ? "commandCenterImage" : "buildingImage"}
                            />
                        )}
                </div>)
            }
        }
    }
    //satellite
    else {
        for (let x = 0; x < size; x++) {
            for (let y = 0; y < size; y++) {
                //this is where simplification happens
                const tile = getSimplifiedMap(mappy, x, y, size)
                tiles.push(
                    <div
                        key={`${x},${y}`}
                        className={`tile ${tile.type} ${selectedX === x && selectedY === y ? "selected" : ""}`}
                        onClick={() => select({
                            x: Math.min(19, Math.floor(x * 20 / size)),
                            y: Math.min(19, Math.floor(y * 20 / size))
                        })}
                        style={{ backgroundImage: `url(${terrainImages[tile.type]})` }}
                    >
                        {tile.building && (
                            <img
                                src={buildingImages[tile.building.type]}
                                className={tile.building.type === "commandCenter" ? "summaryCommandCenterImage" : "buildingImage"}
                                style={tile.building.type === "commandCenter" ? {
                                    width: `${size * 20}%`,
                                    height: `${size * 20}%`
                                } : {}}
                            />
                        )}
                    </div>
                )
            }
        }
    }

    function getBuildingName(type: buildingTypes | null) {
        if (type === "airlock")
            return "Airlock"
        if (type === "commandCenter")
            return "Command Center"
        if (type === "factory")
            return "Factory"
        if (type === "farm")
            return "Farm"
        if (type === "repair")
            return "Rover Repair Station"
    }


    return (
        <>
            <div className="views">
                <button onClick={() => setView("detailed")}>Telescope</button>
                <button onClick={() => setView("summary")}>Satellite</button>
            </div>
            <div className="buildChoices">
                <details>
                    <summary>Choose Building</summary>
                    <button onClick={() => setBuilding("farm")}>Farm</button>
                    <button onClick={() => setBuilding("factory")}>Factory</button>
                    <button onClick={() => setBuilding("repair")}>Rover Repairer</button>
                    <button onClick={() => setBuilding("airlock")}>Airlock</button>
                    <button onClick={() => setBuilding("commandCenter")}>Command Center</button>
                </details>
                <p>You Want To Build: {getBuildingName(building) ?? "Nothing Selected"}</p>
                <button onClick={() => {
                    if (!selected || !building)
                        return
                    if (!canBuild(mappy, selected.x, selected.y, building))
                        return
                    build(selected.x, selected.y, building)
                }}>Build</button>
            </div>
            {building && (
                <div>
                    <p>Cost: </p>
                    <p>Food: {costs[building].food}</p>
                    <p>Parts: {costs[building].parts}</p>
                    <p>Minerals: {costs[building].minerals}</p>
                </div>
            )}
            {selected && (
                <div className="tileInfo">
                    <p>Coordinates: ({selected.x - 10},{selected.y - 10})</p>
                    <p>Terrain: {mappy[selected.y][selected.x].type.substring(0, 1).toUpperCase() + mappy[selected.y][selected.x].type.substring(1, mappy[selected.y][selected.x].type.length)}</p>
                    <p>Building: {mappy[selected.y][selected.x].building ? mappy[selected.y][selected.x].building?.type : "Empty Terrain"}</p>
                    {mappy[selected.y][selected.x].building && (
                        <>
                            <p>Produces: {mappy[selected.y][selected.x].building!.prod?.produces.map((res, i) => (
                                <p key={i}>({res.amt} {res.type})</p>
                            ))}</p>
                            <p>Uses: {mappy[selected.y][selected.x].building!.prod?.uses.map((res, i) => (
                                <p key={i}>({res.amt} {res.type}) </p>
                            ))}</p>
                        </>
                    )}
                </div>
            )}
            {view === "summary" && (
                <div className="zooms">
                    <button onClick={() => setZoom(Math.max(0, zoom - 1))} disabled={zoom === 0}>
                        -
                    </button>
                    <p>{size}x{size}</p>
                    <button onClick={() => setZoom(Math.min(zooms.length - 1, zoom + 1))} disabled={zoom === zooms.length - 1}>
                        +
                    </button>
                </div>
            )}
            {view === "detailed" ? (
                <div className="scroller">
                    <div className="map" style={{ gridTemplateColumns: "repeat(20, 1fr)", gridTemplateRows: "repeat(20, 1fr)" }}>{tiles}</div>
                </div>
            ) : (
                <div className="summary">
                    <div className="map" style={{ gridTemplateColumns: `repeat(${size},1fr)`, gridTemplateRows: `repeat(${size},1fr)` }}>{tiles}</div>
                </div>
            )}
        </>
    )
}

export default MarsMap