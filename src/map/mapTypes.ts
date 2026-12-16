import type { building } from "../buildings/buildingTypes"

export type marsTile = "rocky"|"flat"|"crater"
//most things need flat
//repair doesn't care
//farm performs better (20% extra) in crater

export interface tile{
    type: marsTile,
    building:building|null
}

export type mars = tile[][]
//2d array because the map will be x&y,
//or the cartesian plane