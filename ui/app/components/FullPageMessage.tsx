import { Heading } from "@dynatrace/strato-components/typography";
import React from "react";



export const FullPageMessage = ({message}) => {


    return (
        <div style={{width: '100%', height: '100%'}}>
            <Heading level={3} style={{textAlign: 'center', marginTop: '50px'}}>{message}</Heading>    
        </div>
    )
}