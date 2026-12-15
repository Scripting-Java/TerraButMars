export type buildingTypes = "farm"|"factory"|"repair"|"volcano"|"airlock"|"commandCenter"

//buildings must have airlocks between them to connect them
//commandCenter will give buff

export type buildingProdType = "food"|"parts"|"rover"|"minerals"|"people"|null

//farm powers factory
//factory powers rovers w/ parts
//rovers can get minerals
//minerals go back into soil to make food
//and command center is just there
//airlock provides people

export interface resource{
    type:buildingProdType,
    amt:number
}

export interface buildingProduction{
    uses: resource[],
    produces: resource[]
}

export interface building{
    type:buildingTypes,
    prod:buildingProduction
}

export interface people{
    //will likely just consume food
    amt:number,
    requirements: resource[]
}