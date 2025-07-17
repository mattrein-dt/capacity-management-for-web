import React, { useState } from "react";
import { CPU } from "./CPU";


export const TopNEntities = ({trafficChangePercent}) => {
    const [topN, setTopN] = useState(10)

    return (
        <>
            <CPU topN={topN} trafficChangePercent={trafficChangePercent}></CPU>
        </>
    )
}