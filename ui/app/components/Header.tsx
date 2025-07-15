import React from "react";
import { Link } from "react-router-dom";
import { AppHeader } from "@dynatrace/strato-components-preview/layouts";
import { SegmentTimelineFilter } from "./SegmentTimeframeSelector";

export const Header = ({timeframe, onTimeframeChange}) => {
  return (
    <AppHeader>
      <AppHeader.NavItems>
        {/* <AppHeader.AppNavLink as={Link} to="/" />
        <AppHeader.NavItem as={Link} to="/data">
          Explore Data
        </AppHeader.NavItem> */}
      </AppHeader.NavItems>
      <AppHeader.Menus><SegmentTimelineFilter timeframe={timeframe} onTimeframeChange={onTimeframeChange}/></AppHeader.Menus>
      
    </AppHeader>
  );
};
