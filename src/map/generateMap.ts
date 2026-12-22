
import type { mars, tile } from "./mapTypes";

export function generateMap() {
    let map: mars = []

    for (let y = 0; y < 20; y++) {
        let row: tile[] = []

        for (let x = 0; x < 20; x++) {
            let rand = Math.random()
            let type: tile["type"]

            if (rand < 0.2)
                type = "crater"
            else if (rand < 0.6)
                type = "rocky"
            else
                type = "flat"

            row.push({ type, building: null })
        }

        map.push(row)
    }

    // Make the Command Center's entire footprint flat.
    const commandCenter = {
        type: "commandCenter" as const,
        prod: { uses: [], produces: [] }
    }

    for (let y = 10; y < 14; y++) {
        for (let x = 10; x < 14; x++) {
            map[y][x].type = "flat"
            map[y][x].building = commandCenter
        }
    }

    // Guarantee available starting building locations.
    for (let i = 9; i < 15; i++) {
        if (i !== 10 && i !== 11 && i !== 12 && i !== 13) {
            map[9][i].type = "flat"
            map[14][i].type = "flat"
            map[i][9].type = "flat"
            map[i][14].type = "flat"
        }
    }

    return map
}
