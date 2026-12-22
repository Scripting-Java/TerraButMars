
import type { buildingTypes } from "../buildings/buildingTypes";
import type { mars, marsTile, tile } from "../map/mapTypes";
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
    build: (x: number, y: number, building: buildingTypes) => boolean,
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
    const height = mappy.length
    const width = mappy[0].length
    const size = building === "commandCenter" ? 4 : 1

    // Check map boundaries.
    if (x < 0 || y < 0 || x + size > width || y + size > height)
        return false

    // Only one Command Center is allowed.
    if (building === "commandCenter") {
        for (let row = 0; row < height; row++) {
            for (let col = 0; col < width; col++) {
                if (mappy[row][col].building?.type === "commandCenter")
                    return false
            }
        }
    }

    // Check every tile in the building footprint.
    for (let row = y; row < y + size; row++) {
        for (let col = x; col < x + size; col++) {
            if (mappy[row][col].building !== null)
                return false

            // Repair stations can use any terrain.
            if (building !== "repair" && mappy[row][col].type !== "flat")
                return false
        }
    }

    // Check whether any edge of the footprint connects
    // to an Airlock or Command Center.
    function isConnected(tile: tile) {
        return tile.building?.type === "airlock" ||
            tile.building?.type === "commandCenter"
    }

    let connected = false

    for (let row = y; row < y + size; row++) {
        if (x > 0 && isConnected(mappy[row][x - 1]))
            connected = true

        if (x + size < width && isConnected(mappy[row][x + size]))
            connected = true
    }

    for (let col = x; col < x + size; col++) {
        if (y > 0 && isConnected(mappy[y - 1][col]))
            connected = true

        if (y + size < height && isConnected(mappy[y + size][col]))
            connected = true
    }

    return connected
}

function MarsMap({ mappy, build, costs }: map) {
    //error message
    const [message, setMessage] = useState("")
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
                                className="summaryBuildingImage"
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
                    if (!selected) {
                        setMessage("Select a tile first.")
                        return
                    }

                    if (!building) {
                        setMessage("Choose a building first.")
                        return
                    }

                    if (!canBuild(mappy, selected.x, selected.y, building)) {
                        setMessage("Invalid placement. Check terrain, space, and connections.")
                        return
                    }

                    if (build(selected.x, selected.y, building)) {
                        setMessage(`${getBuildingName(building)} placed!`)
                    } else {
                        setMessage("Could not place building. Check resources.")
                    }
                }}>
                    Build
                </button>

                <p>{message}</p>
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
